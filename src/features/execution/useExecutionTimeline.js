import { useCallback, useEffect, useRef, useState } from 'react';
import { onEvent } from '@/context/useEventStore.jsx';
import apiClient from '@/lib/apiClient.js';
import { executionTimelineScope, hasPagedExecutionTimeline } from './executionTimelineModel.js';
import { createExecutionTimelineReader, newExecutionTimelineSnapshot } from './executionTimelineReader.js';

export default function useExecutionTimeline({execution, open, navigationRequest}) {
    const enabled = Boolean(open && hasPagedExecutionTimeline(execution));
    const {executionId, conversationId, messageId} = executionTimelineScope(execution);
    const readerRef = useRef(null);
    const [snapshot, setSnapshot] = useState(newExecutionTimelineSnapshot);

    useEffect(() => {
        if (!enabled) return undefined;
        const reader = createExecutionTimelineReader({
            scope: {executionId, conversationId, messageId},
            read: (params, signal) => apiClient.get(`/chat/executions/${encodeURIComponent(executionId)}/timeline`, {
                params: {conversationId, messageId, ...params}, signal,
            }),
            publish: setSnapshot,
        });
        readerRef.current = reader;
        setSnapshot(newExecutionTimelineSnapshot());
        const unsubscribe = onEvent({event: 'transport.connected', direction: 'incoming'}).then(() => reader.reconnect());
        return () => {
            readerRef.current = null;
            reader.dispose();
            unsubscribe();
        };
    }, [enabled, executionId, conversationId, messageId]);

    useEffect(() => {
        if (enabled) readerRef.current?.observeTools(execution?.toolCards, execution?.toolStatusNodes);
    }, [enabled, execution?.toolCards, execution?.toolStatusNodes, executionId, conversationId, messageId]);

    useEffect(() => {
        if (!enabled) return;
        readerRef.current?.navigate(navigationRequest, execution);
    }, [enabled, execution, navigationRequest]);

    useEffect(() => {
        if (enabled) readerRef.current?.observeRevision(execution?.timelineRevision);
    }, [enabled, execution?.timelineRevision, executionId, conversationId, messageId]);

    return {
        enabled,
        ...snapshot,
        loadOlder: useCallback((onBeforeMerge) => readerRef.current?.loadOlder(onBeforeMerge), []),
        loadLatest: useCallback(() => readerRef.current?.loadLatest(), []),
        retry: useCallback(() => readerRef.current?.retry(), []),
    };
}
