import {memo, useEffect, useMemo, useRef, useState} from 'react';
import {ArrowLeft, Check, ChevronDown, CircleAlert, Clock3, Copy, LoaderCircle, Wrench} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {toast} from 'sonner';
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {Button} from '@/components/ui/button';
import {apiEndpoint} from '@/config.js';
import apiClient from '@/lib/apiClient.js';
import {formatLocalTimestamp} from '@/lib/clientText.js';
import {copyTextToClipboard} from '@/lib/tools.jsx';
import {compactionTraceRows, isRunning, kinds, levelLabel, mergeRunPage, stages, statuses, tokenCount} from './compactionRuns.js';
import useFollowOutputScroll from '../../../components/markdown/card-block/blocks/useFollowOutputScroll.js';
import CompactionRunList, {RunReason, RunStatus, WindowNotice} from './CompactionRunList.jsx';

const endpoint = apiEndpoint.CHAT_COMPACTION_RUNS_ENDPOINT;

function WindowMetrics({data}) {
    if (!['force', 'recent'].includes(data?.windowMode)) return null;
    const mode = data.windowMode === 'force' ? '强制发送完整上下文' : '优先保留最近上下文';
    return <div className="mt-1.5 space-y-1 rounded-lg bg-muted/40 px-3 py-2 text-xs">
        <div className="font-medium text-foreground">摘要模型窗口 · {mode}（Token 估算）</div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 tabular-nums text-muted-foreground">
            {data.windowTokens > 0 && <span>窗口上限 {tokenCount(data.windowTokens)} Tokens</span>}
            {data.originalTokens != null && <span>原始输入 {tokenCount(data.originalTokens)} Tokens</span>}
            {data.windowInputTokens != null && <span>实际输入 {tokenCount(data.windowInputTokens)} Tokens</span>}
            {data.removedTokens != null && <span>裁剪 {tokenCount(data.removedTokens)} Tokens</span>}
        </div>
        <WindowNotice run={data}/>
    </div>;
}

const isWindowStage = entry => entry.kind === 'stage' && entry.stage === 'generating' && entry.windowMode;

// Trace content is untrusted data. Use the same Markdown dialect as the chat
// without its cards, media fetches, custom URI handlers or executable controls.
const plugins = [remarkGfm];
const readOnlyElements = {
    a: ({children}) => <span>{children}</span>,
    img: ({alt}) => <span className="text-muted-foreground">[图片{alt ? `：${alt}` : ''}]</span>,
    input: ({checked}) => <span>{checked ? '☑' : '☐'}</span>,
    blockquote: ({children}) => <blockquote className="cwm-md-quote">{children}</blockquote>,
    table: ({children}) => <div className="cwm-md-table-scroll pretty-scrollbar max-w-full overflow-x-auto"><table className="cwm-md-table">{children}</table></div>,
};

const Prose = memo(function Prose({text}) {
    if (!text) return null;
    return <div className="min-w-0 space-y-2 text-sm leading-relaxed [overflow-wrap:anywhere] [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5 [&_pre]:whitespace-pre-wrap [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_code]:text-xs">
        <ReactMarkdown remarkPlugins={plugins} components={readOnlyElements}>{text}</ReactMarkdown>
    </div>;
});

function CopyButton({label, text}) {
    const copy = async () => {
        try {
            await copyTextToClipboard(text);
            toast.success('已复制');
        } catch {
            toast.error('复制失败，请手动选择文本复制。');
        }
    };
    return <Button type="button" size="icon-sm" variant="ghost" className="size-7 shrink-0"
        onClick={copy} aria-label={`复制${label}`} title={`复制${label}`}>
        <Copy className="size-3.5"/>
    </Button>;
}

function Disclosure({initiallyOpen, title, children, copy}) {
    const [manual, setManual] = useState(null);
    const open = manual ?? initiallyOpen;
    return <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
            <button type="button" aria-expanded={open} onClick={() => setManual(!open)}
                className="flex min-h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 text-left hover:text-foreground">
                {title}
                <ChevronDown aria-hidden className={`ml-auto size-3.5 shrink-0 motion-safe:transition-transform ${open ? 'rotate-180' : ''}`}/>
            </button>
            {copy}
        </div>
        {open && <div className="min-w-0 space-y-2 pt-1 motion-safe:animate-in motion-safe:fade-in-0">{children}</div>}
    </div>;
}

function ToolText({text, label, active, failed}) {
    const {scrollContainerRef, handleScroll, handleTouchMove, handleWheel} =
        useFollowOutputScroll({contentKey: text, enabled: Boolean(active)});
    const tone = failed ? 'border-red-300/50 bg-red-500/5 text-destructive'
        : active != null ? 'border-sky-300/50 bg-sky-500/5' : 'border-border bg-muted/30';
    return <div className={`overflow-hidden rounded-lg border text-xs ${tone}`}>
        <div className="flex items-center justify-between gap-2 border-b pl-3 pr-1">
            <span>{label}</span><CopyButton label={label} text={text}/>
        </div>
        <pre ref={scrollContainerRef} onWheel={handleWheel} onTouchMove={handleTouchMove} onScroll={handleScroll}
            className="pretty-scrollbar m-0 max-h-60 overflow-auto whitespace-pre-wrap px-3 py-2 font-mono text-xs leading-5 [overflow-wrap:anywhere]">{text}</pre>
    </div>;
}

function ToolEvent({entry, outcome, metadata, active}) {
    const response = entry.kind === 'tool_result' ? entry : outcome;
    const name = entry.name || response?.name;
    const recall = name === 'context_recall';
    const failed = response?.success === false;
    const waiting = active && !response;
    const label = waiting ? '调用中' : !response ? '未记录结果' : failed ? '调用失败' : recall ? '已召回' : '已提交';
    const args = useMemo(() => {
        if (entry.kind !== 'tool_delta' || !entry.text) return '';
        try { return JSON.stringify(JSON.parse(entry.text), null, 2); } catch { return entry.text; }
    }, [entry]);
    const icon = waiting ? <LoaderCircle className="size-4 shrink-0 motion-safe:animate-spin"/>
        : failed ? <CircleAlert className="size-4 shrink-0 text-destructive"/>
        : response ? <Check className="size-4 shrink-0 text-emerald-600"/> : <Wrench className="size-4 shrink-0"/>;
    return <Disclosure initiallyOpen={!response || failed || !response.result} title={<>
        {icon}<span className="min-w-0 [overflow-wrap:anywhere]">{name || '提交摘要'}</span>
        <span className={`shrink-0 text-xs ${failed ? 'text-destructive' : ''}`}>{label}</span>
    </>}>
        {args && <ToolText label="调用参数" text={args} active={waiting}/>}
        {metadata && <EventRow entry={metadata}/>}
        {response?.result && <ToolText label="调用结果" text={response.result}/>}
        {response?.error && <ToolText label="错误信息" text={response.error} failed/>}
    </Disclosure>;
}

const EventRow = memo(function EventRow({entry, active, metadata, outcome}) {
    const {kind, text} = entry;
    if (kind === 'stage') return <div className="text-xs text-muted-foreground">
        {entry.stage === 'generating' && entry.round > 0 && <span className="font-medium text-foreground">第 {entry.round} 轮 · </span>}
        {stages[entry.stage] || statuses[entry.stage] || entry.stage}
        {entry.segment > 0 && <span> · 第 {entry.segment}/{entry.total} 段</span>}
        {entry.thinking && <span> · 思考：{entry.thinking}</span>}
        {entry.recallAvailable === true && <span> · 可召回上下文</span>}
        {entry.recallAvailable === false && <p className="mt-1 text-amber-700 dark:text-amber-300">
            本次无法召回历史，已使用现有上下文。请检查临时召回开关和 context_recall 权限。
        </p>}
        {isWindowStage(entry) && <WindowMetrics data={entry}/>}
    </div>;
    if (kind === 'usage') return <p className="text-xs text-muted-foreground">
        模型用量 · 输入 {tokenCount(entry.inputTokens)} / 输出 {tokenCount(entry.outputTokens)} Tokens
    </p>;
    if (kind === 'tool_result' || kind === 'tool_delta') {
        return <ToolEvent entry={entry} metadata={metadata} outcome={outcome} active={active}/>;
    }
    if (kind === 'thinking_delta' && text) return <Disclosure initiallyOpen={active} title={active
        ? <><LoaderCircle className="size-4 motion-safe:animate-spin"/>正在分析</> : <><Check className="size-4"/>分析记录</>}>
        <div className="border-l-2 pl-3 text-muted-foreground"><Prose text={text}/></div>
    </Disclosure>;
    if (kind === 'text_delta' && text) return <div className="min-w-0">
        <Prose text={text}/>
        <div className="flex justify-end text-muted-foreground"><CopyButton label="正文" text={text}/></div>
    </div>;
    if (kind === 'finished' && entry.summary) return <div className="rounded-lg border px-3 py-2">
        <Disclosure initiallyOpen title={<strong className="font-medium text-foreground">压缩摘要</strong>}
            copy={<CopyButton label="压缩摘要" text={entry.summary}/>}>
            <Prose text={entry.summary}/>
        </Disclosure>
    </div>;
    return null;
});

function RunDetails({runId, conversationId, onHistory}) {
    const cursor = useRef({entries: [], after: 0});
    const [{run, entries}, setRecord] = useState(cursor.current);
    const rows = useMemo(() => compactionTraceRows(entries), [entries]);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);
    const body = useRef(null);
    const follow = useRef(true);
    const wasRunning = useRef(false);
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
        const running = isRunning(run);
        if ((running || wasRunning.current) && follow.current && body.current) body.current.scrollTop = body.current.scrollHeight;
        wasRunning.current = running;
    }, [entries, run]);
    const source = run?.conversationId || conversationId;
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
        </div>}
        <div ref={body} className="pretty-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 [overflow-wrap:anywhere] sm:p-5"
            onScroll={event => {
                const {scrollTop, scrollHeight, clientHeight} = event.currentTarget;
                follow.current = scrollHeight - scrollTop - clientHeight < 30;
            }}>
            <RunReason run={run} />
            {!entries.some(isWindowStage) && <WindowMetrics data={run}/>}
            {(sourceIds.length > 0 || artifactIds.length > 0 || run?.toolCallId) && <details className="text-xs text-muted-foreground">
                <summary className="cursor-pointer">关联消息与摘要</summary>
                <div className="mt-2 max-h-36 space-y-1 overflow-auto whitespace-pre-wrap rounded-lg bg-muted/30 p-2 font-mono">
                    {sourceIds.length > 0 && <div>消息 · {sourceIds.join('\n消息 · ')}</div>}
                    {run.toolCallId && <div>工具调用 · {run.toolCallId}</div>}
                    {artifactIds.length > 0 && <div>摘要 · {artifactIds.join('\n摘要 · ')}</div>}
                </div>
            </details>}
            {rows.map((row, index) => <EventRow key={row.entry.seq} {...row} active={isRunning(run) && index === rows.length - 1} />)}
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
                onHistory={id => {setScope(id); setSelected(null);}} /> : <CompactionRunList conversationId={scope} onSelect={setSelected} />}
        </DialogContent>
    </Dialog>;
}
