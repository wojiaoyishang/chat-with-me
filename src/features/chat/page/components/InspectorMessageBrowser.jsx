import {useEffect, useMemo, useRef, useState} from 'react';
import {EyeOff, Loader2, Maximize2, Minimize2, Undo2} from 'lucide-react';
import {Virtuoso} from 'react-virtuoso';
import {toast} from 'sonner';
import {Button} from '@/components/ui/button';
import {Checkbox} from '@/components/ui/checkbox';
import apiClient from '@/lib/apiClient.js';
import {emitEvent} from '@/context/useEventStore.jsx';
import {useConversationMutationGuard} from '../../freeze/ConversationFreezeContext.jsx';
import MessageCompactionDialog from '../../ui/message/components/MessageCompactionDialog.jsx';
import {watchCompactionJob} from '../utils/compactionJob.js';
import MessageSummaryItem from './MessageSummaryItem.jsx';

const EMPTY_ITEMS = [];
const MAX_COMPACTION_SELECTION = 200;

export default function InspectorMessageBrowser({section, activeMessageId, onJump}) {
    const items = Array.isArray(section?.items) ? section.items : EMPTY_ITEMS;
    const conversationId = section?.conversationId;
    const orderFingerprint = section?.orderFingerprint;
    const freeze = useConversationMutationGuard(conversationId);
    const [selected, setSelected] = useState(() => new Set());
    const [pending, setPending] = useState('');
    const [error, setError] = useState('');
    const [compactionOpen, setCompactionOpen] = useState(false);
    const [jobId, setJobId] = useState(null);
    const [compactionSelection, setCompactionSelection] = useState(null);
    const anchor = useRef(null);
    const request = useRef(null);
    const virtuoso = useRef(null);
    const eligible = useMemo(() => new Set(items.filter(item => !item.readonly && item.role !== 'root')
        .map(item => item.messageId)), [items]);
    const compressionBlock = useMemo(() => {
        if (selected.size > MAX_COMPACTION_SELECTION) return `每次最多压缩 ${MAX_COMPACTION_SELECTION} 条消息。`;
        if (items.some(item => selected.has(item.messageId) &&
            (item.contextState?.forgotten || item.contextState?.compactions?.length || item.messageConfig?.compressible === false))) {
            return '请取消选择已忽略、已压缩或设为不可压缩的消息。';
        }
        return '';
    }, [items, selected]);
    const selectionChanged = compactionSelection && (
        compactionSelection.orderFingerprint !== orderFingerprint ||
        compactionSelection.messageIds.some(id => !selected.has(id) || !eligible.has(id))
    );
    const interactionBlocked = Boolean(pending) || freeze.blocked || compactionOpen;
    const activeIndex = items.findIndex(item => item.messageId === activeMessageId);

    useEffect(() => {
        if (activeIndex < 0) return;
        const frame = requestAnimationFrame(() => virtuoso.current?.scrollToIndex?.({index: activeIndex, align: 'center'}));
        return () => cancelAnimationFrame(frame);
    }, [activeIndex]);
    useEffect(() => {
        setSelected(previous => {
            const next = new Set([...previous].filter(id => eligible.has(id)));
            return next.size === previous.size ? previous : next;
        });
        if (!eligible.has(anchor.current)) anchor.current = null;
    }, [eligible]);
    useEffect(() => () => request.current?.abort(), []);

    const select = (index, shiftKey) => {
        const id = items[index].messageId;
        if (!eligible.has(id) || interactionBlocked) return;
        const anchorIndex = items.findIndex(item => item.messageId === anchor.current);
        setSelected(previous => {
            const next = new Set(previous);
            if (shiftKey && anchorIndex >= 0) {
                const start = Math.min(anchorIndex, index);
                const end = Math.max(anchorIndex, index);
                for (const item of items.slice(start, end + 1)) {
                    if (eligible.has(item.messageId)) next.add(item.messageId);
                }
            } else if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
        anchor.current = id;
    };

    const openCompaction = () => {
        setError('');
        setCompactionSelection({messageIds: [...selected], orderFingerprint});
        setCompactionOpen(true);
    };

    const run = async (action, options = {}) => {
        if (!conversationId || !selected.size || request.current || !freeze.canMutate()) return;
        const compress = action === 'compress';
        if (compress && (!compactionSelection || selectionChanged || compressionBlock)) return;
        const selection = compress ? compactionSelection : {messageIds: [...selected], orderFingerprint};
        const controller = new AbortController();
        const active = () => !controller.signal.aborted;
        const publish = (event, payload) => emitEvent({event, payload, conversationId, localOnly: true});
        request.current = controller;
        setPending(action);
        setJobId(null);
        setError('');
        try {
            const endpoint = `/chat/conversations/${encodeURIComponent(conversationId)}/context`;
            let result = await apiClient.post(endpoint, {
                action, messageIds: selection.messageIds,
                ...(selection.orderFingerprint ? {orderFingerprint: selection.orderFingerprint} : {}),
                ...(compress ? options : {}),
            }, {signal: controller.signal});
            if (!active()) return;
            if (compress) {
                setJobId(result?.jobId);
                result = await watchCompactionJob({
                    initialState: result,
                    read: jobId => apiClient.get(endpoint, {params: {jobId}, signal: controller.signal}),
                    signal: controller.signal, active,
                    onState: value => publish('context.compaction_state.changed', {value: {...value, automatic: false}}),
                    invalidResponse: '压缩任务返回的状态无效。', failed: '无法压缩所选消息。',
                });
                if (!active()) return;
            }
            if (!Number.isInteger(result?.contextRevision)) throw new Error('上下文操作返回的状态无效。');
            publish('context.state.changed', result);
            toast.success({
                compress: `已压缩 ${selection.messageIds.length} 条消息`,
                forget: `已忽略 ${selection.messageIds.length} 条消息`,
                restore_compactions: '已取消所选消息的压缩',
                restore: `已取消 ${selection.messageIds.length} 条消息的忽略`,
            }[action]);
            if (compress) setCompactionOpen(false);
            setSelected(new Set());
            anchor.current = null;
        } catch (cause) {
            if (active()) {
                const message = cause?.message || '无法修改消息的上下文状态，请重试。';
                setError(message);
                toast.error(message);
            }
        } finally {
            if (active()) setPending('');
            if (request.current === controller) request.current = null;
        }
    };

    if (!items.length) return <div className="flex min-h-44 items-center justify-center text-sm text-muted-foreground">暂无可展示的消息摘要。</div>;
    return <div className="flex h-full min-h-0 flex-col motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150">
        <div className="shrink-0 space-y-2 border-b px-3 py-3 sm:px-4">
            <div className="flex flex-wrap items-center gap-2">
                <span className="mr-auto text-sm tabular-nums" aria-live="polite">已选 {selected.size} 条</span>
                <Button size="sm" variant="ghost" disabled={interactionBlocked} onClick={() => setSelected(new Set(eligible))}>全选</Button>
                <Button size="sm" variant="ghost" disabled={!selected.size || Boolean(pending) || compactionOpen} onClick={() => {setSelected(new Set()); anchor.current = null;}}>清除选择</Button>
                <Button size="sm" variant="outline" disabled={!selected.size || interactionBlocked} onClick={() => void run('restore')}>
                    {pending === 'restore' ? <Loader2 className="size-4 animate-spin"/> : <Undo2 className="size-4"/>}取消所选忽略
                </Button>
                <Button size="sm" variant="outline" disabled={!selected.size || interactionBlocked} onClick={() => void run('restore_compactions')}>
                    {pending === 'restore_compactions' ? <Loader2 className="size-4 animate-spin"/> : <Maximize2 className="size-4"/>}取消所选压缩
                </Button>
                <Button size="sm" variant="outline" disabled={!selected.size || interactionBlocked || Boolean(compressionBlock)} onClick={openCompaction}>
                    {pending === 'compress' ? <Loader2 className="size-4 animate-spin"/> : <Minimize2 className="size-4"/>}压缩所选
                </Button>
                <Button size="sm" disabled={!selected.size || interactionBlocked} onClick={() => void run('forget')}>
                    {pending === 'forget' ? <Loader2 className="size-4 animate-spin"/> : <EyeOff className="size-4"/>}忽略所选
                </Button>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">勾选消息，按住 Shift 连续选择范围。忽略会将消息原文和附件排除出模型上下文，压缩会用摘要替代原文。</p>
            <p className="text-xs leading-relaxed text-muted-foreground">取消压缩会恢复覆盖所选消息的整份摘要，以及所选消息内已压缩的工具结果。</p>
            {compressionBlock && !compactionOpen && <p className="text-xs text-muted-foreground">{compressionBlock}</p>}
            {error && !compactionOpen && <p role="alert" className="break-words text-xs text-destructive">{error}</p>}
        </div>
        <Virtuoso ref={virtuoso} data={items} className="min-h-0 flex-1 pretty-scrollbar" increaseViewportBy={320}
            computeItemKey={(_index, item) => item.messageId}
            itemContent={(index, item) => <div className="flex min-w-0 items-center gap-2 px-3 py-1 sm:px-4">
                <Checkbox className="cursor-pointer"
                    checked={selected.has(item.messageId)} disabled={!eligible.has(item.messageId) || interactionBlocked}
                    aria-label={`选择消息 ${item.messageId}`} title="选择消息，按住 Shift 选择连续范围"
                    onClick={event => select(index, event.shiftKey)}/>
                <div className="min-w-0 flex-1">
                    <MessageSummaryItem item={item} variant="map" selected={selected.has(item.messageId)}
                        active={item.messageId === activeMessageId} onClick={() => onJump?.(item.messageId)}/>
                </div>
            </div>}/>
        <MessageCompactionDialog open={compactionOpen} onOpenChange={setCompactionOpen}
            conversationId={conversationId} jobId={pending ? jobId : null}
            onSubmit={options => run('compress', options)} messageCount={compactionSelection?.messageIds.length}
            pending={pending === 'compress'} blocked={freeze.blocked || Boolean(selectionChanged || compressionBlock)}
            error={error || (!pending && (selectionChanged ? '消息链已变化，请关闭后重新选择。' : compressionBlock))}/>
    </div>;
}
