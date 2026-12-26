import {Check, CircleAlert, LoaderCircle} from 'lucide-react';
import {AnimatePresence, motion as Motion, useReducedMotion} from 'framer-motion';
import useTaskCompactionStatus from '../hooks/useTaskCompactionStatus.js';
import {openCompactionRuns, statuses, tokenCount} from '../../context/compactionRuns.js';

function ActivityPill({running, label, compactLabel, isMobile, reduced, onClick, warning}) {
    const Icon = running ? LoaderCircle : warning ? CircleAlert : Check;
    const body = <>
        <Icon aria-hidden="true" className={`size-3.5 shrink-0 ${running ? 'motion-safe:animate-spin' : warning ? 'text-amber-600' : ''}`} />
        <span className={isMobile ? 'sr-only' : 'truncate'}>{label}</span>
        {isMobile && compactLabel && <span aria-hidden="true" className="truncate">{compactLabel}</span>}
    </>;
    return <Motion.div
        initial={{opacity: 0, y: -3}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -3}}
        transition={{duration: reduced ? 0 : .18}}
        className="flex min-w-0 items-center gap-1.5 rounded-full bg-gray-50/95 px-2.5 py-1 text-[11px] font-medium text-gray-500 shadow-sm ring-1 ring-gray-200/70 dark:bg-zinc-900/95 dark:text-gray-300 dark:ring-zinc-700">
        {onClick ? <button type="button" onClick={onClick} title={`${label} · 查看压缩过程`}
            className="pointer-events-auto -my-1 flex min-w-0 cursor-pointer items-center gap-1.5 rounded-full py-1 hover:text-foreground">
            {body}
        </button> : body}
    </Motion.div>;
}

/** Floating activity does not move the composer, body, or message toolbar. */
export default function ChatActivityStatus({conversationId, compaction = {}, forwardingPending = 0, isMobile, t}) {
    const reduced = useReducedMotion();
    const taskRunId = useTaskCompactionStatus(conversationId);
    const compactionRunning = ['planning', 'queued', 'running', 'compressing', 'committing'].includes(compaction.status);
    const completed = compaction.status === 'completed';
    const saved = compaction.tokenBefore - compaction.tokenAfter;
    const activities = [];
    if (compactionRunning || statuses[compaction.status]) activities.push({id: 'compaction', running: compactionRunning,
        label: compactionRunning ? t('context_compaction_running')
            : completed ? t('context_compaction_completed') + (saved > 0 ? ` · 节省 ${tokenCount(saved)} Tokens` : '')
            : `上下文压缩 · ${statuses[compaction.status]}`,
        warning: !compactionRunning && !completed,
        compactLabel: compactionRunning ? '压缩中' : statuses[compaction.status],
        onClick: () => openCompactionRuns({conversationId, runId: compaction.jobId})});
    if (forwardingPending > 0) activities.push({id: 'forwarding', running: true,
        label: `正在转发正文 · ${forwardingPending} 条待发送`});
    return <div className={`pointer-events-none absolute left-1/2 z-10 flex -translate-x-1/2 flex-wrap items-center justify-center gap-1 ${isMobile
        ? 'top-full w-max max-w-[calc(100%-1rem)]' : 'top-1/2 max-w-[42vw] -translate-y-1/2'}`} role="status" aria-live="polite">
        {taskRunId && <ActivityPill running label={t('task_compaction_running')}
            onClick={() => openCompactionRuns({conversationId, runId: taskRunId})}
            compactLabel={t('task_compaction_running_short')} isMobile={isMobile} reduced={reduced}/>}
        <AnimatePresence initial={false}>
            {activities.map(({id, ...activity}) => <ActivityPill key={id} {...activity}
                isMobile={isMobile && !!activity.compactLabel} reduced={reduced}/>)}
        </AnimatePresence>
    </div>;
}
