export const EXECUTION_TIMELINE_VERSION = 1;
export const EXECUTION_TIMELINE_PAGE_SIZE = 24;

export const executionTimelineRevision = (value) => {
    const revision = Number(value);
    return Number.isFinite(revision) && revision > 0 ? revision : 0;
};

export const executionTimelineScope = (execution) => ({
    executionId: String(execution?.executionId || '').trim(),
    conversationId: String(execution?.conversationId || '').trim(),
    messageId: String(execution?.messageId || execution?.assistantMessageId || '').trim(),
});

export const hasPagedExecutionTimeline = (execution) => (
    execution?.timelineVersion === EXECUTION_TIMELINE_VERSION
    && Object.values(executionTimelineScope(execution)).every(Boolean)
);

export const sameExecutionTimelineScope = (scope, result) => (
    result?.executionId === scope.executionId
    && result?.conversationId === scope.conversationId
    && result?.messageId === scope.messageId
);

const resolveToolId = (execution, target) => target.toolCallId
    || (target.activityId
        ? execution?.activities?.find((activity) => activity.id === target.activityId && activity.kind === 'tool')?.toolCallId
        : target.statusId && Object.values(execution?.toolStatusNodes || {}).find((node) => node.statusId === target.statusId)?.toolCallId);

export const executionTimelineAnchor = (execution, target) => {
    if (!target || target.guidanceEditor) return null;
    const toolCallId = resolveToolId(execution, target);
    if (toolCallId) return {aroundToolCallId: toolCallId};
    if (target.activityId) return {aroundActivityId: target.activityId};
    if (target.statusId) return {aroundStatusId: target.statusId};
    return null;
};

export const findExecutionTimelineItem = (execution, rows, target) => {
    if (!target || target.guidanceEditor) return null;
    const exactActivity = target.activityId && rows.find(({activity}) => activity?.id === target.activityId);
    if (exactActivity && exactActivity.activity.kind !== 'tool' && !target.toolCallId) return exactActivity;
    const toolId = resolveToolId(execution, target) || exactActivity?.activity?.toolCallId || rows.find(({activity}) => activity?.kind === 'tool'
        && target.statusId && activity.statusId === target.statusId)
        ?.activity?.toolCallId;
    const toolCard = rows.find(({card, statusId, activityId}) => card && ((toolId && card.toolCallId === toolId)
        || (target.statusId && (card.statusId === target.statusId || statusId === target.statusId))
        || (target.activityId && activityId === target.activityId)
        || (target.replacementId && [card.replacementId, card.innerReplacementId].includes(target.replacementId))));
    return toolCard || exactActivity || rows.find(({activity}) => activity && (
        (toolId && activity.kind === 'tool' && activity.toolCallId === toolId)
        || (target.statusId && activity.statusId === target.statusId)
    )) || null;
};

export const newExecutionTimeline = () => ({
    rows: [],
    known: new Map(),
    revision: 0,
    previousCursor: null,
    syncCursor: null,
    initialized: false,
    isLatest: true,
    minOrder: Infinity,
    maxOrder: -Infinity,
});

const normalizeRow = (value) => {
    const id = typeof value?.id === 'string' ? value.id : '';
    const order = Number(value?.order);
    if (!id || !Number.isFinite(order)
        || !(value.type === 'tool_card' && value.card || value.type === 'activity' && value.activity)) return null;
    return {...value, id, key: id, order, revision: executionTimelineRevision(value.revision)};
};

// A history page and a replay request may finish in either order. Keep the
// highest version by row ID, including deletions, before choosing visible rows.
export const mergeExecutionTimeline = (state, page, mode) => {
    const revision = executionTimelineRevision(page.revision);
    const known = new Map(state.known);
    const received = (Array.isArray(page.rows) ? page.rows : []).map(normalizeRow).filter(Boolean);
    for (const candidate of received) {
        const old = known.get(candidate.id);
        if (!old || old.revision < candidate.revision) {
            known.set(candidate.id, {revision: candidate.revision, row: candidate});
        }
    }
    for (const id of Array.isArray(page.removedIds) ? page.removedIds : []) {
        if (typeof id === 'string' && (!known.has(id) || known.get(id).revision <= revision)) {
            known.set(id, {revision, row: null});
        }
    }
    const replace = mode === 'latest' || mode === 'around';
    const isLatest = replace ? mode === 'latest' || page.isLatest === true : state.isLatest;
    let minOrder = replace ? Infinity : state.minOrder;
    let maxOrder = replace ? -Infinity : state.maxOrder;
    if (mode !== 'after') {
        for (const row of received) {
            minOrder = Math.min(minOrder, row.order);
            maxOrder = Math.max(maxOrder, row.order);
        }
    }
    const visible = new Set(replace ? [] : state.rows.map((row) => row.id));
    for (const {id} of received) {
        const row = known.get(id)?.row;
        if (row && (mode !== 'after'
            || row.order >= minOrder && (isLatest || row.order <= maxOrder)
            || isLatest && minOrder === Infinity)) {
            visible.add(id);
        }
    }
    const rows = [...visible].map((id) => known.get(id)?.row).filter(Boolean)
        .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
    if (rows.length) {
        minOrder = Math.min(minOrder, rows[0].order);
        maxOrder = Math.max(maxOrder, rows.at(-1).order);
    }
    const updateSyncCursor = mode === 'after' || mode === 'latest' || !state.initialized;
    return {
        rows, known, isLatest, minOrder, maxOrder, initialized: true,
        revision: updateSyncCursor ? Math.max(state.revision, revision) : state.revision,
        syncCursor: updateSyncCursor ? (page.syncCursor || state.syncCursor) : state.syncCursor,
        previousCursor: mode === 'after' ? state.previousCursor : page.previousCursor || null,
    };
};
