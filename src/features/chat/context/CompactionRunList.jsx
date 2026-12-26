import {useEffect, useState} from 'react';
import {Check, ChevronRight, CircleAlert, LoaderCircle, RefreshCw, TriangleAlert} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {apiEndpoint} from '@/config.js';
import apiClient from '@/lib/apiClient.js';
import {formatLocalTimestamp} from '@/lib/clientText.js';
import {isRunning, kinds, levelLabel, openCompactionRuns, stages, statuses, tokenCount} from './compactionRuns.js';

const failureNames = {
    stale_context_revision: '压缩时上下文已变更，未应用旧摘要。',
    source_branch_changed: '压缩范围已不在当前消息链中。',
    source_branch_changed_before_commit: '提交前消息分支已变化。',
    source_message_protected: '来源中有不可压缩消息。',
    source_message_protected_before_commit: '提交前消息已设置保护。',
    insufficient_token_gain: '节省的 Token 不足，保留原文。',
    ineffective_summary: '摘要没有缩短上下文，保留原文。',
    empty_source: '没有可压缩的内容。',
    source_content_changed: '来源消息已被编辑，未应用旧摘要。',
    source_artifact_changed: '所依赖的摘要已变化，未应用旧摘要。',
    source_artifact_outside_range: '所依赖的摘要不在压缩范围内。',
    execution_resumed: '任务已恢复，旧压缩已取消。',
    lease_expired: '压缩任务已过期，未应用旧摘要。',
    failed: '压缩失败，未记录具体原因。',
    skipped: '已跳过，未记录具体原因。',
    discarded: '摘要未应用，未记录具体原因。',
    cancelled: '压缩已取消。',
    enqueue_failed: '未能加入压缩队列。',
};

export function RunReason({run}) {
    const reason = run?.error || run?.detail || run?.reason || run?.status;
    if (!reason) return null;
    const message = Object.hasOwn(failureNames, reason) ? failureNames[reason] : reason === run.status ? '' : reason;
    if (!message) return null;
    return <span className={`block whitespace-pre-wrap text-xs leading-relaxed [overflow-wrap:anywhere] ${run.status === 'failed' ? 'text-destructive' : 'text-muted-foreground'}`}>
        {message}
    </span>;
}

export function RunStatus({run}) {
    const active = isRunning(run);
    const complete = run.status === 'completed';
    const Icon = active ? LoaderCircle : complete ? Check : CircleAlert;
    const color = active ? 'text-primary' : complete ? 'text-emerald-600' : 'text-amber-600';
    return <span role="status" className={`inline-flex shrink-0 items-center gap-1.5 text-xs ${color}`}>
        <Icon aria-hidden className={`size-3.5 ${active ? 'motion-safe:animate-spin' : ''}`} />
        {(active && stages[run.stage]) || statuses[run.status] || '状态未知'}
    </span>;
}

export function WindowNotice({run}) {
    if (!run?.sourceTruncated && !run?.truncated) return null;
    if (!run.sourceTruncated) return <span className="block text-xs text-muted-foreground">仅裁剪参考上下文，压缩目标完整。</span>;
    return <span className="flex items-start gap-1 text-xs font-medium leading-relaxed text-amber-700 dark:text-amber-400">
        <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0"/>
        压缩目标超出窗口，仅使用目标末尾生成摘要。
    </span>;
}

export default function CompactionRunList({conversationId, onSelect, inline = false}) {
    const pageSize = inline ? 5 : 30;
    const [page, setPage] = useState(0);
    const [revision, setRevision] = useState(0);
    const [result, setResult] = useState({});
    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;
        let timer;
        const read = async () => {
            try {
                const response = await apiClient.get(apiEndpoint.CHAT_COMPACTION_RUNS_ENDPOINT, {params: {conversationId, offset: page * pageSize, limit: pageSize}, signal});
                if (signal.aborted) return;
                if (!Array.isArray(response?.items)) throw new Error('压缩记录格式无效。');
                setResult({page, items: response.items, hasMore: response.hasMore});
                if (response.items.some(isRunning)) timer = setTimeout(read, 2500);
            } catch (cause) {
                if (!signal.aborted) setResult({page, error: cause.message || '获取压缩记录失败。'});
            }
        };
        void read();
        return () => { controller.abort(); clearTimeout(timer); };
    }, [conversationId, page, pageSize, revision]);
    const select = onSelect || (runId => openCompactionRuns({conversationId, runId}));
    return <>
        <div className={inline ? 'px-3' : 'min-h-0 flex-1 overflow-y-auto px-4 sm:px-5'}>
            {result.page !== page ? <p role="status" className="py-5 text-sm text-muted-foreground">正在载入记录…</p>
                : result.error ? <p role="alert" className="py-5 text-sm text-destructive [overflow-wrap:anywhere]">{result.error}</p>
                : !result.items?.length ? <p className="py-6 text-center text-sm text-muted-foreground">此会话暂无压缩记录。</p>
                : result.items.map(run => (
                    <button key={run.runId} type="button" onClick={() => select(run.runId)}
                        className="flex w-full cursor-pointer items-center gap-2 border-b py-3 text-left transition-colors last:border-none hover:bg-muted/50 focus-visible:ring-2">
                        <span className="min-w-0 flex-1 space-y-1 [overflow-wrap:anywhere]">
                            <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                                <span className="inline-flex flex-wrap items-baseline gap-x-2 text-sm font-medium">
                                    {kinds[run.kind] || '上下文压缩'}<span className="text-xs font-normal text-muted-foreground">{levelLabel(run)}</span>
                                </span>
                                <RunStatus run={run}/>
                            </span>
                            <span className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                                <time>{formatLocalTimestamp(run.createdAt)}</time>
                                {run.tokenBefore != null && <span>{tokenCount(run.tokenBefore)} → {tokenCount(run.tokenAfter)} Tokens</span>}
                            </span>
                            <WindowNotice run={run}/>
                            {run.status === 'completed' && run.summaryPreview && <span className="line-clamp-2 whitespace-pre-wrap text-sm leading-relaxed">{run.summaryPreview}</span>}
                            <RunReason run={run}/>
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </button>
                ))}
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-1 border-t p-2 sm:px-4">
            <Button size="sm" variant="ghost" onClick={() => setRevision(n => n + 1)} aria-label="刷新压缩记录">
                <RefreshCw /><span className="hidden sm:inline">刷新</span>
            </Button>
            <div className="flex items-center gap-2 text-xs">
                <Button size="sm" variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>上一页</Button>
                {page + 1}
                <Button size="sm" variant="outline" disabled={result.page !== page || !result.hasMore} onClick={() => setPage(page + 1)}>下一页</Button>
            </div>
        </div>
    </>;
}
