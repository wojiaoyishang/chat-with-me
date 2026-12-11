import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import MarkdownRenderer from '@/components/markdown/MarkdownRenderer.jsx';
import { getExpandedKey, setExpandedValue } from '@/components/markdown/card-block/expandedStore.js';
import { projectReplacementRefs } from '@/components/markdown/replacementProjection.js';
import { normalizeReplacementEntry } from '@/components/markdown/replacementProtocol.js';
import { Button } from '@/components/ui/button.tsx';
import apiClient from '@/lib/apiClient.js';

const hasDetailContent = (entry) => entry.exists && (entry.type === 'toolCalling' || Boolean(entry.content.trim()));

const ScopedToolDetail = ({
    executionId, conversationId, messageId, card, revision,
    liveReplacements, isStreaming, messageIsLatest, messageContextState, navigationId,
}) => {
    const {toolCallId, replacementId, innerReplacementId} = card;
    const [expanded, setExpanded] = useState(navigationId != null);
    const [detail, setDetail] = useState(null);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    const previousLiveProjection = useRef(null);
    const liveProjection = useMemo(() => {
        const next = projectReplacementRefs([{id: replacementId}], liveReplacements, previousLiveProjection.current);
        previousLiveProjection.current = next;
        return next;
    }, [replacementId, liveReplacements]);
    const {hasLivePreview, liveComplete} = useMemo(() => {
        const liveRoot = normalizeReplacementEntry(liveProjection, replacementId);
        const liveInner = innerReplacementId && normalizeReplacementEntry(liveProjection, innerReplacementId);
        // A marker plus a streamed result is a useful preview, but completeness
        // requires that the nested calling card is reachable from this root.
        const hasLivePreview = hasDetailContent(liveRoot);
        return {
            hasLivePreview,
            liveComplete: hasLivePreview && (!innerReplacementId || replacementId === innerReplacementId
                || liveRoot.type === 'toolCalling' || hasDetailContent(liveInner)),
        };
    }, [liveProjection, replacementId, innerReplacementId]);

    const expandInnerTool = () => {
        const id = innerReplacementId || `${toolCallId}-toolCalling`;
        setExpandedValue(getExpandedKey(messageId, id, 'toolCalling:execution_window'), true, {isUserAction: true});
    };

    useEffect(() => {
        if (navigationId != null) setExpanded(true);
    }, [navigationId]);

    useEffect(() => {
        if (!expanded || liveComplete || !toolCallId || detail?.rowRevision === revision) return undefined;
        const controller = new AbortController();
        apiClient.get(`/chat/executions/${encodeURIComponent(executionId)}/tool-detail`, {
            params: {conversationId, messageId, toolCallId}, signal: controller.signal,
        }).then((result) => {
            if (controller.signal.aborted) return;
            if (result?.executionId !== executionId || result?.messageId !== messageId
                || result?.conversationId !== conversationId || result?.toolCallId !== toolCallId
                || !hasDetailContent(normalizeReplacementEntry(result?.replacements, result?.replacementId))) {
                throw new Error('这条工具调用没有可查看的详情。');
            }
            // A saved custom or repair tool can legitimately have only an outer
            // body. The authoritative detail response need not contain an inner
            // ID to be rendered and considered loaded.
            setDetail({replacementId: result.replacementId, replacements: result.replacements, rowRevision: revision});
            setError('');
        }).catch((requestError) => {
            if (!controller.signal.aborted) setError(requestError?.message || '工具详情加载失败。');
        });
        return () => controller.abort();
    }, [attempt, expanded, liveComplete, toolCallId, detail?.rowRevision, revision, executionId, conversationId, messageId]);

    const useSavedDetail = !liveComplete && expanded && detail;
    const renderId = useSavedDetail ? detail.replacementId : hasLivePreview ? replacementId : null;
    const replacements = useSavedDetail ? detail.replacements : liveProjection;
    const ready = liveComplete || Boolean(useSavedDetail);

    return (
        <div data-execution-tool-detail={toolCallId || undefined}>
            {!liveComplete && (
                <Button type="button" variant="ghost" size="sm" aria-expanded={expanded}
                    className="h-7 gap-1 px-2 text-xs font-normal text-gray-500"
                    disabled={!toolCallId}
                    onClick={() => {
                        if (!expanded) expandInnerTool();
                        setExpanded(!expanded);
                    }}>
                    <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 transition-transform motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`} />
                    {expanded ? '收起详情' : '展开详情'}
                </Button>
            )}
            {renderId && (
                <div data-execution-detail-ready={ready || undefined} data-execution-detail-preview={!ready || undefined}>
                    <MarkdownRenderer contextId={messageId} conversationId={conversationId}
                        content={`{{cardReplace id=${renderId}}}`} replacement={replacements}
                        isStreaming={isStreaming} messageIsLatest={messageIsLatest} messageContextState={messageContextState}
                        renderSurface="execution_window" copyContentComponentName={null} />
                </div>
            )}
            {expanded && !liveComplete && error && (
                <div className="flex flex-wrap items-center gap-2 px-2 text-xs text-amber-700" role="status">
                    <span className="min-w-0 break-words">{error}</span>
                    <Button variant="ghost" size="sm" className="h-6 px-2"
                        onClick={() => { setError(''); setAttempt((value) => value + 1); }}>重试</Button>
                </div>
            )}
            {expanded && !liveComplete && toolCallId && detail?.rowRevision !== revision && !error && (
                <div className="flex items-center gap-2 px-2 py-1 text-xs text-gray-500" role="status">
                    <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                    正在加载工具详情…
                </div>
            )}
        </div>
    );
};

// The same provider call ID can belong to another message or conversation. A
// reused row must not briefly display, reuse, or finish the old scoped read.
const ExecutionTimelineToolDetail = memo((props) => (
    <ScopedToolDetail key={JSON.stringify([props.conversationId, props.executionId, props.messageId, props.card.toolCallId])}
        {...props} />
));
ExecutionTimelineToolDetail.displayName = 'ExecutionTimelineToolDetail';
export default ExecutionTimelineToolDetail;
