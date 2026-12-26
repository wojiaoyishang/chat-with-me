import {memo, useEffect, useRef, useState} from 'react';
import {ArrowLeft, Check, ChevronRight, CircleAlert, Clock3, LoaderCircle, RefreshCw, Wrench} from 'lucide-react';
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {Button} from '@/components/ui/button';
import {apiEndpoint} from '@/config.js';
import apiClient from '@/lib/apiClient.js';
import {formatLocalTimestamp} from '@/lib/clientText.js';
import {isRunning, kinds, levelLabel, mergeRunPage, stages, statuses, tokenCount} from './compactionRuns.js';

const endpoint = apiEndpoint.CHAT_COMPACTION_RUNS_ENDPOINT;
const pageSize = 30;
const failureNames = {
    stale_context_revision: '压缩时上下文已变更，未应用旧摘要。',
    source_branch_changed: '压缩范围已不在当前消息链中。',
    source_branch_changed_before_commit: '提交前消息分支已变化。',
    source_message_protected: '来源中有不可压缩消息。',
    source_message_protected_before_commit: '提交前消息已设置保护。',
    insufficient_token_gain: '节省的 Token 不足，保留原文。',
    ineffective_summary: '摘要没有缩短上下文，保留原文。',
    empty_source: '没有可压缩的内容。',
    enqueue_failed: '未能加入压缩队列。',
};

function RunStatus({run}) {
    const active = isRunning(run);
    const complete = run.status === 'completed';
    const Icon = active ? LoaderCircle : complete ? Check : CircleAlert;
    const color = active ? 'text-primary' : complete ? 'text-emerald-600' : 'text-amber-600';
    return <span role="status" className={`inline-flex shrink-0 items-center gap-1.5 text-xs ${color}`}>
        <Icon aria-hidden className={`size-3.5 ${active ? 'motion-safe:animate-spin' : ''}`} />
        {(active && stages[run.stage]) || statuses[run.status] || '状态未知'}
    </span>;
}

function RunList({conversationId, onSelect}) {
    const [page, setPage] = useState(0);
    const [revision, setRevision] = useState(0);
    const [result, setResult] = useState({});
    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;
        let timer;
        const read = async () => {
            try {
                const response = await apiClient.get(endpoint, {params: {conversationId, offset: page * pageSize, limit: pageSize}, signal});
                if (signal.aborted) return;
                setResult({page, items: response.items, hasMore: response.hasMore});
                if (response.items.some(isRunning)) timer = setTimeout(read, 2500);
            } catch (cause) {
                if (!signal.aborted) setResult({page, error: cause.message || '获取压缩记录失败。'});
            }
        };
        void read();
        return () => { controller.abort(); clearTimeout(timer); };
    }, [conversationId, page, revision]);
    return <>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-5">
            {result.page !== page ? <p role="status" className="py-5 text-sm text-muted-foreground">正在载入记录…</p>
                : result.error ? <p role="alert" className="py-5 text-sm text-destructive">{result.error}</p>
                : !result.items?.length ? <p className="py-8 text-center text-sm text-muted-foreground">此会话暂无压缩记录。</p>
                : result.items.map(run => <button key={run.runId} type="button" onClick={() => onSelect(run.runId)}
                    className="flex w-full items-center gap-2 border-b py-3 text-left transition-colors last:border-none hover:bg-muted/50 focus-visible:ring-2">
                    <span className="min-w-0 flex-1 space-y-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                            {kinds[run.kind] || '上下文压缩'}<span className="text-xs font-normal text-muted-foreground">{levelLabel(run)}</span>
                        </span>
                        <span className="flex flex-wrap gap-x-3 break-words text-xs text-muted-foreground">
                            <time>{formatLocalTimestamp(run.createdAt)}</time>
                            {run.tokenBefore != null && <span>{tokenCount(run.tokenBefore)} → {tokenCount(run.tokenAfter)} Tokens</span>}
                        </span>
                    </span>
                    <RunStatus run={run} /><ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </button>)}
        </div>
        <div className="flex items-center justify-between gap-2 border-t px-4 py-3">
            <Button size="sm" variant="ghost" onClick={() => setRevision(n => n + 1)}><RefreshCw />刷新</Button>
            <div className="flex items-center gap-2 text-xs">
                <Button size="sm" variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>上一页</Button>
                {page + 1}
                <Button size="sm" variant="outline" disabled={result.page !== page || !result.hasMore} onClick={() => setPage(page + 1)}>下一页</Button>
            </div>
        </div>
    </>;
}

const EventRow = memo(function EventRow({entry}) {
    const {kind, text, name} = entry;
    if (kind === 'stage') return <div className="text-xs text-muted-foreground">{stages[entry.stage] || statuses[entry.stage] || entry.stage}</div>;
    if (kind === 'usage') return <p className="text-xs text-muted-foreground">
        模型用量 · 输入 {tokenCount(entry.inputTokens)} / 输出 {tokenCount(entry.outputTokens)} Tokens
    </p>;
    if (kind === 'tool_result') return <div className={`text-xs ${entry.success ? 'text-emerald-600' : 'text-destructive'}`}>
        {name} · {entry.success ? '已提交' : entry.error || '提交失败'}
    </div>;
    if (kind === 'tool_delta') {
        let args = text;
        try { args = JSON.stringify(JSON.parse(text), null, 2); } catch { /* Streaming arguments are not yet a complete object. */ }
        return <details className="rounded-lg border bg-muted/30 p-3 text-xs" open>
            <summary className="cursor-pointer"><Wrench className="mx-1 inline size-3.5" />{name || '提交摘要'}</summary>
            <pre className="mt-2 whitespace-pre-wrap leading-relaxed">{args}</pre>
        </details>;
    }
    if (kind === 'text_delta') return <p className="whitespace-pre-wrap text-sm leading-relaxed">{text}</p>;
    if (kind === 'finished' && entry.summary) return <details className="rounded-lg border p-3 text-sm" open>
        <summary className="cursor-pointer text-xs font-medium">压缩摘要</summary>
        <p className="mt-2 whitespace-pre-wrap leading-relaxed">{entry.summary}</p>
    </details>;
    return null;
});

function RunDetails({runId, conversationId, onHistory}) {
    const cursor = useRef({entries: [], after: 0});
    const [{run, entries}, setRecord] = useState(cursor.current);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);
    const body = useRef(null);
    const follow = useRef(true);
    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;
        let timer, failures = 0;
        const read = async () => {
            try {
                const page = await apiClient.get(`${endpoint}/${encodeURIComponent(runId)}`, {
                    params: {after: cursor.current.after, limit: 100}, signal,
                });
                if (signal.aborted) return;
                if (page?.run?.runId !== runId || (conversationId && conversationId !== page.run.conversationId)) {
                    throw new Error('压缩记录与当前会话不匹配。');
                }
                cursor.current = mergeRunPage(cursor.current, page);
                setRecord(cursor.current);
                failures = 0;
                setError('');
                if (page.hasMore || isRunning(page.run)) timer = setTimeout(read, page.hasMore ? 0 : 700);
            } catch (cause) {
                if (signal.aborted) return;
                // The task can be visible just before its first durable event.
                if (++failures <= 4) {
                    timer = setTimeout(read, 500 * 2 ** (failures - 1));
                    if (failures > 1) setError('暂时无法读取压缩记录，正在重试…');
                } else {
                    setError(cause.message || '读取压缩记录失败。');
                }
            }
        };
        void read();
        return () => { controller.abort(); clearTimeout(timer); };
    }, [conversationId, runId, retry]);
    useEffect(() => {
        if (isRunning(run) && follow.current && body.current) body.current.scrollTop = body.current.scrollHeight;
    }, [entries, run]);
    const source = run?.conversationId || conversationId;
    const reason = run?.error || run?.detail || failureNames[run?.reason] || run?.reason;
    const sourceIds = run?.messageIds || (run?.messageId ? [run.messageId] : []);
    const artifactIds = run?.artifactIds || (run?.artifactId ? [run.artifactId] : []);
    return <>
        {run && <div className="space-y-2 border-b bg-muted/20 px-4 py-3 text-xs sm:px-5">
            <div className="flex items-center justify-between gap-2">
                <strong className="text-sm">{kinds[run.kind] || '上下文压缩'} · {levelLabel(run)}</strong>
                <RunStatus run={run} />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Clock3 className="size-3.5"/>{formatLocalTimestamp(run.createdAt)}</span>
                {run.modelId && <span className="max-w-full truncate">{run.modelName || run.modelId}</span>}
                {run.messageCount > 0 && <span>{run.messageCount} 条消息</span>}
                {run.rounds > 0 && <span>{run.rounds} 轮工具调用</span>}
                {run.segment > 0 && run.total > 1 && <span>第 {run.segment} / {run.total} 段</span>}
                {run.runtimeTokens > 0 && run.contextBudgetTokens > 0 && <span>上下文 {tokenCount(run.runtimeTokens)} / {tokenCount(run.contextBudgetTokens)} Tokens</span>}
                {run.tokenBefore != null && <span>{tokenCount(run.tokenBefore)} → {tokenCount(run.tokenAfter)} Tokens</span>}
                {run.savedTokens > 0 && <span>节省 {tokenCount(run.savedTokens)} Tokens</span>}
            </div>
            {reason && <p className="[overflow-wrap:anywhere] text-muted-foreground">{reason}</p>}
        </div>}
        <div ref={body} className="pretty-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 [overflow-wrap:anywhere] sm:p-5"
            onScroll={event => {
                const {scrollTop, scrollHeight, clientHeight} = event.currentTarget;
                follow.current = scrollHeight - scrollTop - clientHeight < 30;
            }}>
            {(sourceIds.length > 0 || artifactIds.length > 0 || run?.toolCallId) && <details className="text-xs text-muted-foreground">
                <summary className="cursor-pointer">关联消息与摘要</summary>
                <div className="mt-2 max-h-36 space-y-1 overflow-auto whitespace-pre-wrap rounded-lg bg-muted/30 p-2 font-mono">
                    {sourceIds.length > 0 && <div>消息 · {sourceIds.join('\n消息 · ')}</div>}
                    {run.toolCallId && <div>工具调用 · {run.toolCallId}</div>}
                    {artifactIds.length > 0 && <div>摘要 · {artifactIds.join('\n摘要 · ')}</div>}
                </div>
            </details>}
            {entries.map(entry => <EventRow key={entry.seq} entry={entry} />)}
            {!error && (!run || isRunning(run)) && <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <LoaderCircle className="size-3.5 motion-safe:animate-spin"/>{run ? '等待后续进度…' : '正在载入压缩过程…'}
            </span>}
            {error && <div role="alert" className="text-sm text-destructive">{error}
                <Button variant="ghost" size="sm" onClick={() => {setError(''); setRetry(r => r + 1);}}>重新连接</Button>
            </div>}
        </div>
        {source && <div className="border-t px-4 py-3">
            <Button variant="ghost" size="sm" onClick={() => onHistory(source)}><ArrowLeft />全部压缩记录</Button>
        </div>}
    </>;
}

export default function CompactionRunsDialog({conversationId, runId, onClose}) {
    const [scope, setScope] = useState(conversationId);
    const [selected, setSelected] = useState(runId);
    return <Dialog open onOpenChange={open => {if (!open) onClose();}}>
        <DialogContent className="flex h-[min(78dvh,44rem)] min-w-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
            <DialogHeader className="border-b py-4 pl-5 pr-10 text-left">
                <DialogTitle>{selected ? '压缩过程' : '压缩记录'}</DialogTitle>
                <DialogDescription className="text-xs">{selected ? '关闭窗口不影响正在进行的压缩。' : '当前会话的消息、工具结果和任务压缩记录。'}</DialogDescription>
            </DialogHeader>
            {selected ? <RunDetails key={selected} runId={selected} conversationId={scope}
                onHistory={id => {setScope(id); setSelected(null);}} /> : <RunList conversationId={scope} onSelect={setSelected} />}
        </DialogContent>
    </Dialog>;
}
