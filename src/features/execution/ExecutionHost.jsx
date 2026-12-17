import {memo, useCallback, useEffect, useMemo, useRef, useState} from 'react';

import {onEvent} from '@/context/useEventStore.jsx';
import ExecutionWindow from './ExecutionWindow.jsx';
import {closeExecution, consumeExecutionNavigation, upsertExecution, useExecutionStore} from './useExecutionStore.js';

const ExecutionHost = memo(({conversationId, selectedModel, messageOrder = [], messages = {}}) => {
    const normalized = String(conversationId || '').trim();
    const session = useExecutionStore((state) => normalized ? state.sessions[normalized] || null : null);
    const execution = session?.activeExecutionId ? session.executions[session.activeExecutionId] || null : null;
    const ownerMessageId = String(execution?.messageId || execution?.assistantMessageId || '').trim();
    const [dockTarget, setDockTarget] = useState(null);
    const [dockMount, setDockMount] = useState(null);
    const previousConversationIdRef = useRef('');
    const visibleMessageIds = useMemo(() => (
        Array.isArray(messageOrder)
            ? messageOrder.filter((messageId) => messageId && messageId !== '<PREV_MORE>').map(String)
            : []
    ), [messageOrder]);
    const visibleMessageIdSet = useMemo(() => new Set(visibleMessageIds), [visibleMessageIds]);
    const handleNavigation = useCallback((requestId) => consumeExecutionNavigation(normalized, requestId), [normalized]);
    const handleOpenChange = useCallback((open) => { if (!open) closeExecution(normalized); }, [normalized]);


    useEffect(() => {
        if (!normalized || typeof document === 'undefined') {
            setDockTarget(null);
            setDockMount(null);
            return undefined;
        }
        const resolve = () => {
            const targets = Array.from(document.querySelectorAll('[data-chat-layout-root="true"]'));
            const mounts = Array.from(document.querySelectorAll('[data-execution-dock-root="true"]'));
            setDockTarget(targets.find((node) => String(node.dataset?.cwmConversationId || '') === normalized) || null);
            setDockMount(mounts.find((node) => String(node.dataset?.cwmConversationId || '') === normalized) || null);
        };
        resolve();
        const frame = requestAnimationFrame(resolve);
        return () => cancelAnimationFrame(frame);
    }, [normalized]);

    useEffect(() => {
        if (!normalized || !session?.isOpen || !ownerMessageId || visibleMessageIds.length === 0) return;
        if (!visibleMessageIdSet.has(ownerMessageId)) {
            closeExecution(normalized);
        }
    }, [
        normalized,
        session?.isOpen,
        ownerMessageId,
        visibleMessageIds.length,
        visibleMessageIdSet,
    ]);

    useEffect(() => {
        const previousConversationId = previousConversationIdRef.current;
        if (previousConversationId && previousConversationId !== normalized) {
            closeExecution(previousConversationId);
        }
        previousConversationIdRef.current = normalized;
    }, [normalized]);

    useEffect(() => {
        if (!normalized) return undefined;
        const unsubscribe = onEvent({
            event: 'execution.state.changed',
            conversationId: normalized,
            direction: 'incoming',
            includeGlobal: true,
        }).then(({payload}) => {
            const state = payload?.value && typeof payload.value === 'object' ? payload.value : payload;
            if (state?.executionId) upsertExecution(state);
        });
        return () => unsubscribe();
    }, [normalized]);

    if (!execution || !session?.isOpen) return null;
    return (
        <ExecutionWindow
            key={JSON.stringify([normalized, execution.executionId, ownerMessageId])}
            execution={execution}
            selectedModel={selectedModel}
            open
            dockTarget={dockTarget}
            dockMount={dockMount}
            ownerMessage={messages[ownerMessageId] || null}
            navigationRequest={session.navigationRequest}
            onNavigationHandled={handleNavigation}
            onOpenChange={handleOpenChange}
        />
    );
});
ExecutionHost.displayName = 'ExecutionHost';
export default ExecutionHost;
