import {memo, useEffect, useRef, useState} from 'react';
import {History, Minimize2, ScanSearch} from 'lucide-react';
import {toast} from 'sonner';
import apiClient from '@/lib/apiClient.js';
import {onEvent, emitEvent} from '@/context/useEventStore.jsx';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {Button} from '@/components/ui/button';
import MessageCompactionDialog from '../ui/message/components/MessageCompactionDialog.jsx';
import {useConversationMutationGuard} from '../freeze/ConversationFreezeContext.jsx';
import {watchCompactionJob} from '../page/utils/compactionJob.js';
import {COMPACTION_START, openHistoryCompaction, openCompactionRuns, tokenCount} from './compactionRuns.js';

const labels = {system: '系统提示', history: '对话内容', tools: '工具调用与结果', summaries: '压缩摘要'};
const events = ['context.usage.changed', 'context.state.changed', 'context.compaction_state.changed',
    'message.order.changed', 'message.updated', 'message.branch.loaded', 'conversation.tree.changed',
    'conversation.messages.reconciled', 'conversation.options.changed', 'turn.started',
    'turn.completed', 'turn.cancelled', 'turn.failed'];

function useContextUsage(conversationId, modelId) {
    const [usage, setUsage] = useState(null);
    const [failed, setFailed] = useState(false);
    const reload = useRef(null);
    useEffect(() => {
        if (!conversationId || !modelId) return;
        let timer, controller, generating = false;
        function cancel() {
            clearTimeout(timer);
            controller?.abort();
        }
        function schedule() {
            cancel();
            if (generating) return;
            timer = setTimeout(async () => {
                controller = new AbortController();
                const {signal} = controller;
                try {
                    const result = await apiClient.get(`/chat/conversations/${encodeURIComponent(conversationId)}/context-usage`,
                        {params: {modelId}, signal});
                    if (signal.aborted || result?.modelId !== modelId) return;
                    setUsage(result);
                    setFailed(false);
                } catch {
                    if (!signal.aborted) setFailed(true);
                }
            }, 350);
        }
        reload.current = schedule;
        schedule();
        const unsubscribe = onEvent({conversationId, event: events, keepAlive: false}).then(({event, payload}) => {
            if (event === 'context.usage.changed') {
                if (payload?.value?.modelId !== modelId) return;
                cancel();
                setUsage(payload.value);
                setFailed(false);
                return;
            }
            if (event === 'turn.started') generating = true;
            else if (event.startsWith('turn.') || event === 'conversation.messages.reconciled') generating = false;
            if (event === 'context.compaction_state.changed' && payload?.value?.status !== 'completed') return;
            schedule();
        });
        return () => { cancel(); unsubscribe(); reload.current = null; };
    }, [conversationId, modelId]);
    return {usage, failed, reload};
}

export default memo(function ContextUsageRing({conversationId, modelId, windowTokens, onInspect}) {
    const [open, setOpen] = useState(false);
    const {usage, failed, reload} = useContextUsage(conversationId, modelId);
    const tokens = conversationId ? usage?.tokens : 0;
    const percent = Number.isFinite(tokens) ? Math.round(100 * tokens / windowTokens) : null;
    const title = percent === null ? (failed ? '上下文用量暂不可用' : '正在估算上下文') : `上下文已用约 ${percent}%`;
    const tone = percent >= 95 ? 'text-destructive' : percent >= 75 ? 'text-amber-500' : 'text-blue-500';
    const action = callback => () => {setOpen(false); callback();};
    return <Popover open={open} onOpenChange={value => {setOpen(value); if (value && failed) reload.current?.();}}>
        <PopoverTrigger asChild>
            <button type="button" className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-muted focus-visible:ring-2"
                title={title} aria-label={title}>
                <svg viewBox="0 0 20 20" aria-hidden="true" className="size-[18px] -rotate-90" fill="none" strokeWidth="3">
                    <circle cx="10" cy="10" r="8" stroke="currentColor" className="text-muted-foreground/25"/>
                    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeLinecap="round" pathLength="100"
                        strokeDasharray={`${Math.min(percent ?? 0, 100)} 100`} opacity={percent > 0 ? 1 : 0}
                        className={`${tone} motion-safe:transition-[stroke-dasharray] motion-safe:duration-300`}/>
                </svg>
            </button>
        </PopoverTrigger>
        <PopoverContent side="top" align="center" collisionPadding={12} className="max-w-[calc(100vw-24px)] space-y-3 rounded-xl text-sm">
            <div>
                <div className="font-medium">{title}</div>
                <div className="mt-1 text-xs tabular-nums text-muted-foreground">{tokenCount(tokens)} / {tokenCount(windowTokens)} Tokens</div>
            </div>
            {usage && <dl className="space-y-1">{Object.entries(labels).map(([name, label]) =>
                <div key={name} className="flex justify-between"><dt>{label}</dt>
                    <dd className="tabular-nums">{tokenCount(usage.breakdown?.[name])}</dd></div>)}</dl>}
            <p className="text-xs leading-relaxed text-muted-foreground">
                {failed ? '刷新失败，请稍后重试。' : '按有效上下文估算，不含输入草稿及图片开销。'}
                {usage?.triggerRatio && ` 自动压缩阈值 ${Math.round(100 * usage.triggerRatio)}%。`}
            </p>
            {conversationId && <div className="grid border-t pt-2">
                <Button variant="ghost" className="justify-start" onClick={action(() => openHistoryCompaction(conversationId))}><Minimize2/>立即压缩</Button>
                <Button variant="ghost" className="justify-start" onClick={action(() => openCompactionRuns({conversationId}))}><History/>压缩记录</Button>
                {onInspect && <Button variant="ghost" className="justify-start" onClick={action(onInspect)}><ScanSearch/>打开检查器</Button>}
            </div>}
        </PopoverContent>
    </Popover>;
});

export function HistoryCompactionDialog({conversationId}) {
    const [open, setOpen] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const controller = useRef(null);
    const freeze = useConversationMutationGuard(conversationId);
    useEffect(() => {
        function show({detail}) {
            if (detail?.conversationId !== conversationId) return;
            setError('');
            setOpen(true);
        }
        window.addEventListener(COMPACTION_START, show);
        return () => {
            window.removeEventListener(COMPACTION_START, show);
            controller.current?.abort();
        };
    }, [conversationId]);
    async function start(options) {
        if (controller.current || !freeze.canMutate()) return;
        const request = controller.current = new AbortController();
        const {signal} = request;
        const active = () => !signal.aborted;
        const publish = (event, payload) => emitEvent({event, payload, conversationId, localOnly: true});
        const endpoint = `/chat/conversations/${encodeURIComponent(conversationId)}/context`;
        setError('');
        setPending(true);
        try {
            const initialState = await apiClient.post(endpoint, {action: 'compact_history', ...options}, {signal});
            if (!active()) return;
            if (initialState?.jobId) {
                setOpen(false);
                openCompactionRuns({conversationId, runId: initialState.jobId});
            }
            const result = await watchCompactionJob({initialState, active, signal,
                read: jobId => apiClient.get(endpoint, {params: {jobId}, signal}),
                onState: value => publish('context.compaction_state.changed', {value: {...value, automatic: false}}),
                invalidResponse: '压缩任务返回的状态无效。', failed: '无法压缩历史消息。'});
            if (active() && result) publish('context.state.changed', result);
        } catch (cause) {
            if (!active()) return;
            const message = cause?.message || '无法压缩历史消息。';
            setError(message);
            toast.error(message);
        } finally {
            controller.current = null;
            if (active()) setPending(false);
        }
    }
    return open && <MessageCompactionDialog history conversationId={conversationId} open={open} onOpenChange={setOpen} blocked={freeze.blocked}
        pending={pending} error={error} onSubmit={start}/>;
}
