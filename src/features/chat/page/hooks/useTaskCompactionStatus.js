import {useEffect, useMemo, useState, useSyncExternalStore} from 'react';
import {onEvent} from '@/context/useEventStore.jsx';
import {getBackendConnection, subscribeBackend} from '@/runtime/backend/connection.js';

const readBackendEpoch = () => getBackendConnection().epoch;
const TURN_EVENTS = ['turn.started', 'turn.completed', 'turn.cancelled', 'turn.failed'];
const INACTIVE_STATUSES = new Set(['cancelling', 'cancelled', 'completed', 'failed', 'blocked', 'recoverable_failed']);

/** Read the current live run, independently of the execution selected in the side panel. */
export default function useTaskCompactionStatus(conversationId) {
    const epoch = useSyncExternalStore(subscribeBackend, readBackendEpoch, readBackendEpoch);
    const scope = useMemo(() => ({conversationId, epoch}), [conversationId, epoch]);
    const [activity, setActivity] = useState(null);

    useEffect(() => {
        if (!scope.conversationId) return undefined;
        const retiredRuns = new Set();
        let connected = true;
        let runId = null;
        let executionId = null;
        let revision = 0;
        let shown = null;
        const update = (id) => {
            if (id === shown) return;
            shown = id;
            setActivity(id ? {scope, id} : null);
        };
        const resetRun = (nextRunId = null) => {
            runId = nextRunId;
            executionId = null;
            revision = 0;
            update(null);
        };
        const retireRun = (id) => {
            retiredRuns.add(id);
            if (retiredRuns.size > 32) retiredRuns.delete(retiredRuns.values().next().value);
            if (runId === id) resetRun();
        };
        const unsubscribe = onEvent({event: ['execution.state.changed', ...TURN_EVENTS],
            conversationId: scope.conversationId, direction: 'incoming', keepAlive: false})
            .then(({event, payload, eventRunId}) => {
                if (!connected || scope.epoch !== readBackendEpoch()) return;
                if (event === 'turn.started') {
                    if (!eventRunId || runId === eventRunId || retiredRuns.has(eventRunId)) return;
                    if (runId) retireRun(runId);
                    resetRun(eventRunId);
                    return;
                }
                if (event !== 'execution.state.changed') {
                    if (eventRunId) retireRun(eventRunId);
                    return;
                }
                const execution = payload?.value ?? payload;
                const snapshotRunId = execution?.runId;
                if (execution?.conversationId !== scope.conversationId || !execution.executionId || !snapshotRunId
                    || (eventRunId && eventRunId !== snapshotRunId) || retiredRuns.has(snapshotRunId)
                    || (runId && runId !== snapshotRunId) || (executionId && executionId !== execution.executionId)) return;
                const updatedAt = Number(execution.updatedAt) || 0;
                if (updatedAt < revision) return;
                if (INACTIVE_STATUSES.has(execution.status)) {
                    retireRun(snapshotRunId);
                    return;
                }
                const active = execution.active === true;
                if (!runId && !active) return;
                runId = snapshotRunId;
                executionId = execution.executionId;
                revision = updatedAt;
                const marker = execution.taskCompaction;
                update(active && execution.executionMode?.active === true && marker?.state === 'running'
                    && typeof marker.id === 'string' && marker.id.length > 0 ? marker.id : null);
            });
        const unsubscribeTransport = onEvent({event: ['transport.connected', 'transport.disconnected'],
            directions: ['incoming', 'local'], keepAlive: false}).then(({event}) => {
                if (scope.epoch !== readBackendEpoch()) return;
                connected = event === 'transport.connected';
                if (!connected) resetRun();
            });
        return () => {
            unsubscribe();
            unsubscribeTransport();
        };
    }, [scope]);

    return activity?.scope === scope ? activity.id : null;
}
