import {Check, ChevronRight, CircleAlert, LoaderCircle} from 'lucide-react';
import {openCompactionRuns, tokenCount} from './compactionRuns.js';

const labels = {
    running: '正在整理任务上下文', completed: '已压缩任务上下文', failed: '任务压缩失败',
    skipped: '已跳过任务压缩', discarded: '未应用任务摘要', cancelled: '任务压缩已取消',
};

export default function CompactionInlineStatus({content, conversationId, snapshot}) {
    let data;
    try { data = JSON.parse(content); } catch { return null; }
    if (typeof data?.runId !== 'string' || !data.runId || !Object.hasOwn(labels, data.state)) return null;
    const active = data.state === 'running' && !snapshot;
    const Icon = active ? LoaderCircle : data.state === 'completed' ? Check : CircleAlert;
    const detail = (typeof data.detail === 'string' && data.detail) || [
        data.rounds > 0 ? `${data.rounds} 轮工具调用` : '',
        data.savedTokens > 0 ? `节省 ${tokenCount(data.savedTokens)} Tokens` : '',
    ].filter(Boolean).join(' · ');
    const Element = snapshot ? 'div' : 'button';
    return <Element type={snapshot ? undefined : 'button'} data-tts-ignore="true"
        className="my-2 flex w-full min-w-0 items-center gap-2 rounded-lg border bg-muted/20 px-3 py-2 text-left text-xs text-muted-foreground transition-colors enabled:hover:bg-muted/60"
        onClick={snapshot ? undefined : () => openCompactionRuns({conversationId, runId: data.runId})}>
        <Icon className={`size-4 shrink-0 ${active ? 'motion-safe:animate-spin' : data.state === 'completed' ? 'text-emerald-600' : 'text-amber-600'}`} />
        <span className="min-w-0 flex-1">
            <span className="block text-sm text-foreground">{labels[data.state]}</span>
            {detail && <span className="block break-words">{detail}</span>}
        </span>
        {!snapshot && <span className="inline-flex shrink-0 items-center">查看过程<ChevronRight className="size-3.5"/></span>}
    </Element>;
}
