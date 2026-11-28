import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getExpandedKey, setExpandedValue } from '@/components/markdown/card-block/expandedStore.js';

const NAVIGATION_DURATION = 220;

export default function useExecutionNavigation({ request, open, execution, timelineItems, ownerMessageId,
    scrollNode, contentNode, autoFollow, setAutoFollow, onHandled }) {
    const [navigation, setNavigation] = useState(null);
    const [highlight, setHighlight] = useState(null);
    const handledRequestRef = useRef(null);
    const executionId = execution.executionId;

    useLayoutEffect(() => {
        if (!open || (!request && autoFollow)) {
            setNavigation(null);
            return;
        }
        if (request) setAutoFollow(false);
        setNavigation((previous) => {
            if (!request) return previous?.executionId === executionId ? previous : null;
            return previous?.request === request && previous.executionId === executionId
                ? previous : { request, executionId };
        });
    }, [request, open, executionId, autoFollow, setAutoFollow]);

    // Keep the selected anchor after acknowledging the store request. Docking can
    // replace the portal, and width transitions/media can move the result later.
    const activeRequest = navigation?.executionId === executionId ? navigation.request : null;
    const toolId = activeRequest && (activeRequest.toolCallId || Object.values(execution.toolStatusNodes || {})
        .find((node) => node.statusId === activeRequest.statusId)?.toolCallId
        || execution.activities?.find((activity) => activity.id === activeRequest.activityId && activity.kind === 'tool')?.toolCallId);
    const item = activeRequest && timelineItems.find((entry) => entry.type === 'tool_card'
        ? toolId && entry.card.toolCallId === toolId
        : activeRequest.activityId ? entry.activity.id === activeRequest.activityId
            : toolId ? entry.activity.kind === 'tool' && entry.activity.toolCallId === toolId
                : entry.activity.statusId === activeRequest.statusId);
    const itemKey = item?.key;
    const cardToolId = item?.type === 'tool_card' ? item.card.toolCallId : null;
    const activityId = item?.type === 'activity' ? item.activity.id : null;
    const innerId = cardToolId ? item.card.innerReplacementId || `${cardToolId}-toolCalling` : null;

    useEffect(() => {
        if (!open || !activeRequest || !scrollNode || !contentNode
            || (!activeRequest.guidanceEditor && !itemKey)) return undefined;
        if (innerId) {
            setExpandedValue(getExpandedKey(ownerMessageId, innerId, 'toolCalling:execution_window'), true, { isUserAction: true });
        }
        const view = scrollNode.ownerDocument.defaultView;
        const reducedMotion = view.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        let frame = null;
        let disposed = false;
        let animationStart = null;
        const startTop = scrollNode.scrollTop;
        let previousGeometry = null;
        let revealedRow = null;
        let previousVisibility = '';

        const acknowledge = () => {
            if (handledRequestRef.current === activeRequest) return;
            handledRequestRef.current = activeRequest;
            onHandled?.(activeRequest.requestId);
        };
        const releaseRow = () => {
            if (revealedRow) revealedRow.style.contentVisibility = previousVisibility;
            revealedRow = null;
        };
        const resolveTarget = () => {
            if (activeRequest.guidanceEditor) return contentNode.querySelector('[data-execution-guidance-editor]');
            const attribute = cardToolId ? 'data-execution-tool-call-id' : 'data-execution-activity-id';
            const row = Array.from(contentNode.querySelectorAll(`[${attribute}]`))
                .find((node) => node.getAttribute(attribute) === (cardToolId || activityId));
            if (!row) return null;
            if (row !== revealedRow) {
                releaseRow();
                revealedRow = row;
                previousVisibility = row.style.contentVisibility;
                // Offscreen tool rows use intrinsic placeholder heights. Materialize
                // the selected result before measuring its nested replacement.
                row.style.contentVisibility = 'visible';
            }
            return activeRequest.replacementId
                ? Array.from(row.querySelectorAll('[data-card-block-id]'))
                    .find((node) => node.getAttribute('data-card-block-id') === activeRequest.replacementId)
                : row;
        };
        const schedule = () => {
            if (!disposed && frame === null) frame = view.requestAnimationFrame(tick);
        };
        const tick = (timestamp) => {
            frame = null;
            if (disposed || !scrollNode.isConnected) return;
            const target = resolveTarget();
            if (!target) return; // Observers retry when the result/editor mounts.
            const bounds = scrollNode.getBoundingClientRect();
            if (bounds.width <= 0 || bounds.height <= 0) return;
            const desiredTop = scrollNode.scrollTop + target.getBoundingClientRect().top
                - bounds.top - scrollNode.clientTop - 12;
            const top = Math.max(0, Math.min(desiredTop, scrollNode.scrollHeight - scrollNode.clientHeight));
            const geometry = [bounds.width, bounds.height, top];
            const changed = !previousGeometry || geometry.some((value, index) => Math.abs(value - previousGeometry[index]) > 0.5);
            previousGeometry = geometry;
            if (animationStart === null) animationStart = timestamp;
            const progress = reducedMotion || handledRequestRef.current === activeRequest
                ? 1 : Math.min(1, (timestamp - animationStart) / NAVIGATION_DURATION);
            const nextTop = startTop + (top - startTop) * (1 - (1 - progress) ** 3);
            // A native smooth scroll retains its old destination during reflow.
            // Animate our own viewport while recalculating the destination each frame.
            if (Math.abs(scrollNode.scrollTop - nextTop) > (progress < 1 ? 0.5 : 0.001)) {
                scrollNode.scrollTo({ top: nextTop, behavior: 'instant' });
            }
            if (progress < 1 || changed) {
                schedule();
                return;
            }
            if (handledRequestRef.current !== activeRequest) {
                if (itemKey) setHighlight({ key: itemKey, request: activeRequest });
                if (activeRequest.guidanceEditor) target.querySelector('textarea')?.focus({ preventScroll: true });
                acknowledge();
            }
        };
        const cancel = () => {
            disposed = true;
            if (frame !== null) view.cancelAnimationFrame(frame);
            frame = null;
            acknowledge();
            setNavigation((current) => current?.request === activeRequest ? null : current);
        };
        const onWheel = (event) => { if (!event.defaultPrevented && event.deltaY) cancel(); };
        const onKeyDown = (event) => {
            if (!event.defaultPrevented && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)
                && !event.target.closest?.('input, textarea, select, [contenteditable="true"], [role="textbox"]')) cancel();
        };
        const onPointerDown = (event) => { if (event.button === 0 && event.target === scrollNode) cancel(); };
        const Resize = view.ResizeObserver || globalThis.ResizeObserver;
        const resizeObserver = Resize ? new Resize(schedule) : null;
        resizeObserver?.observe(scrollNode);
        resizeObserver?.observe(contentNode);
        const Mutation = view.MutationObserver || globalThis.MutationObserver;
        const mutationObserver = Mutation ? new Mutation(schedule) : null;
        mutationObserver?.observe(contentNode, { childList: true, subtree: true, characterData: true });
        contentNode.addEventListener('load', schedule, true);
        contentNode.addEventListener('contentvisibilityautostatechange', schedule, true);
        scrollNode.addEventListener('wheel', onWheel, { passive: true });
        scrollNode.addEventListener('touchmove', cancel, { passive: true });
        scrollNode.addEventListener('keydown', onKeyDown);
        scrollNode.addEventListener('pointerdown', onPointerDown);
        view.addEventListener('resize', schedule);
        schedule();
        return () => {
            disposed = true;
            if (frame !== null) view.cancelAnimationFrame(frame);
            resizeObserver?.disconnect();
            mutationObserver?.disconnect();
            contentNode.removeEventListener('load', schedule, true);
            contentNode.removeEventListener('contentvisibilityautostatechange', schedule, true);
            scrollNode.removeEventListener('wheel', onWheel);
            scrollNode.removeEventListener('touchmove', cancel);
            scrollNode.removeEventListener('keydown', onKeyDown);
            scrollNode.removeEventListener('pointerdown', onPointerDown);
            view.removeEventListener('resize', schedule);
            releaseRow();
        };
    }, [activeRequest, open, scrollNode, contentNode, itemKey, cardToolId, activityId, innerId, ownerMessageId, onHandled]);

    useEffect(() => {
        if (!highlight) return undefined;
        const timer = setTimeout(() => setHighlight(null), 1800);
        return () => clearTimeout(timer);
    }, [highlight]);

    return highlight?.key || null;
}
