import { memo, useEffect, useRef, useState } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import MarkdownRenderer from '@/components/markdown/MarkdownRenderer.jsx';
import { getExpandedKey, setExpandedValue } from '@/components/markdown/card-block/expandedStore.js';
import { projectReplacementRefs } from '@/components/markdown/replacementProjection.js';
import { Button } from '@/components/ui/button.tsx';
import apiClient from '@/lib/apiClient.js';

const hasReplacement = (replacements, id) => {
    if (!id || !replacements || !Object.hasOwn(replacements, id)) return false;
    const value = replacements[id];
    const content = typeof value === 'string' ? value : value?.content ?? value?.frontend ?? value?.value;
    const text = typeof content === 'string' ? content.trim() : '';
    return Boolean(text && !/^\[executionWindowTool\]$/i.test(text));
};

const ExecutionTimelineToolDetail = memo(({
    executionId, conversationId, messageId, card, revision,
    liveReplacements, isStreaming, messageIsLatest, messageContextState, navigationId,
}) => {
    const {toolCallId, replacementId, innerReplacementId} = card;
    const [expanded, setExpanded] = useState(navigationId != null);
    const [detail, setDetail] = useState(null);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    const previousProjection = useRef(null);
    const renderLive = hasReplacement(liveReplacements, replacementId);

    const expandInnerTool = () => {
        const id = innerReplacementId || `${toolCallId}-toolCalling`;
        setExpandedValue(getExpandedKey(messageId, id, 'toolCalling:execution_window'), true, {isUserAction: true});
    };

    useEffect(() => {
        if (navigationId != null) setExpanded(true);
    }, [navigationId]);

    useEffect(() => {
        if (!expanded || renderLive || !toolCallId || detail?.rowRevision === revision) return undefined;
        const controller = new AbortController();
        apiClient.get(`/chat/executions/${encodeURIComponent(executionId)}/tool-detail`, {
            params: {conversationId, messageId, toolCallId}, signal: controller.signal,
        }).then((result) => {
            if (controller.signal.aborted) return;
            if (result?.executionId !== executionId || result?.messageId !== messageId
                || result?.toolCallId !== toolCallId || !hasReplacement(result.replacements, result.replacementId)) {
                throw new Error('这条工具调用没有可查看的详情。');
            }
            setDetail({replacementId: result.replacementId, replacements: result.replacements, rowRevision: revision});
            setError('');
        }).catch((requestError) => {
            if (!controller.signal.aborted) setError(requestError?.message || '工具详情加载失败。');
        });
        return () => controller.abort();
    }, [attempt, expanded, renderLive, toolCallId, detail?.rowRevision, revision, executionId, conversationId, messageId]);

    const renderId = renderLive ? replacementId : detail?.replacementId;
    const source = renderLive ? liveReplacements : detail?.replacements;
    const replacements = renderId && projectReplacementRefs([{id: renderId}], source, previousProjection.current);
    previousProjection.current = replacements;

    return (
        <div data-execution-tool-detail={toolCallId || undefined}>
            {!renderLive && (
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
            {(expanded || renderLive) && renderId && (
                <div data-execution-detail-ready="true">
                    <MarkdownRenderer contextId={messageId} conversationId={conversationId}
                        content={`{{cardReplace id=${renderId}}}`} replacement={replacements}
                        isStreaming={isStreaming} messageIsLatest={messageIsLatest} messageContextState={messageContextState}
                        renderSurface="execution_window" copyContentComponentName={null} />
                </div>
            )}
            {expanded && !renderLive && error && (
                <div className="flex flex-wrap items-center gap-2 px-2 text-xs text-amber-700" role="status">
                    <span className="min-w-0 break-words">{error}</span>
                    <Button variant="ghost" size="sm" className="h-6 px-2"
                        onClick={() => { setError(''); setAttempt((value) => value + 1); }}>重试</Button>
                </div>
            )}
            {expanded && !renderLive && !renderId && !error && (
                <div className="flex items-center gap-2 px-2 py-1 text-xs text-gray-500" role="status">
                    <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                    正在加载工具详情…
                </div>
            )}
        </div>
    );
});

ExecutionTimelineToolDetail.displayName = 'ExecutionTimelineToolDetail';
export default ExecutionTimelineToolDetail;
