export const EXECUTION_TIMELINE_VERSION = 1;
export const EXECUTION_TIMELINE_PAGE_SIZE = 24;

export const compareExecutionTimelineRows = (left, right) =>
    left.order - right.order || left.id.localeCompare(right.id);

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

export const newExecutionTimeline = (liveCards = new Map()) => ({
    rows: [],
    known: new Map(),
    liveCards,
    revision: 0,
    previousCursor: null,
    syncCursor: null,
    initialized: false,
    isLatest: true,
    minOrder: Infinity,
    maxOrder: -Infinity,
});

const isInlineOrHidden = (surface) => ['inline', 'hidden'].includes(String(surface || '').toLowerCase());
const liveKey = (toolCallId) => `tool-card:${toolCallId}`;
const isRetractedCard = (known) => known && (known.row?.type !== 'tool_card' || isInlineOrHidden(known.row.card.surface));
const finishTime = (card) => executionTimelineRevision(card?.finishedAt);

const withToolStatus = (card, status) => {
    if (!status?.state || finishTime(status) < finishTime(card)) return card;
    const finishedAt = status.finishedAt ?? card.finishedAt;
    return card.state === status.state && card.finishedAt === finishedAt ? card : {...card, state: status.state, finishedAt};
};

/** Compact execution snapshots omit finished cards. An omission isn't a retraction. */
export function observeExecutionTimelineTools(state, cards, statusNodes) {
    let liveCards = state.liveCards;
    const setCard = (id, card) => {
        if (liveCards.get(id) === card) return;
        if (liveCards === state.liveCards) liveCards = new Map(liveCards);
        if (card) liveCards.set(id, card);
        else liveCards.delete(id);
    };
    let visibleIds;
    for (const card of Array.isArray(cards) ? cards : []) {
        if (!card?.toolCallId) continue;
        const id = liveKey(card.toolCallId);
        const known = state.known.get(id);
        if (isInlineOrHidden(card.surface) || isRetractedCard(known)) {
            setCard(id, undefined);
            continue;
        }
        if (known && (visibleIds ||= new Set(state.rows.map((row) => row.id))).has(id)) continue;
        const previous = liveCards.get(id);
        const confirmed = known?.row?.card;
        // A cached row can be outside the mounted slice. Restore an active
        // announcement there, but don't revive an archived tool that finished.
        if (finishTime(confirmed) && !previous) continue;
        const latestFinish = finishTime(confirmed) > finishTime(previous) ? confirmed : previous;
        setCard(id, finishTime(latestFinish) > finishTime(card) ? withToolStatus(card, latestFinish) : card);
    }
    for (const [id, card] of liveCards) {
        const node = statusNodes?.[card.toolCallId];
        if (isInlineOrHidden(node?.executionMeta?.surface)) {
            setCard(id, undefined);
        } else {
            setCard(id, withToolStatus(card, node));
        }
    }
    return liveCards === state.liveCards ? state : {...state, liveCards};
}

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
        // A newer revision may describe an earlier operation. With no unloaded
        // prefix, it is visible regardless of when the operation started.
        if (row && (mode !== 'after'
            || isLatest && (!state.previousCursor || state.liveCards.has(id))
            || row.order >= minOrder && (isLatest || row.order <= maxOrder)
            || isLatest && minOrder === Infinity)) {
            visible.add(id);
        }
    }
    const rows = [...visible].map((id) => known.get(id)?.row).filter(Boolean)
        .sort(compareExecutionTimelineRows);
    if (rows.length) {
        // A live tool can precede the first loaded page. Showing that one tool
        // should not claim the intervening historical range as loaded.
        if (minOrder === Infinity) minOrder = rows[0].order;
        maxOrder = Math.max(maxOrder, rows.at(-1).order);
    }
    const updateSyncCursor = mode === 'after' || mode === 'latest' || !state.initialized;
    let liveCards = state.liveCards;
    for (const id of state.liveCards.keys()) {
        // A canonical row must be mounted to replace the live host. Inline
        // reroutes and tombstones still win outside the current slice.
        if (!visible.has(id) && !isRetractedCard(known.get(id))) continue;
        if (liveCards === state.liveCards) liveCards = new Map(liveCards);
        liveCards.delete(id);
    }
    return {
        rows, known, liveCards, isLatest, minOrder, maxOrder, initialized: true,
        revision: updateSyncCursor ? Math.max(state.revision, revision) : state.revision,
        syncCursor: updateSyncCursor ? (page.syncCursor || state.syncCursor) : state.syncCursor,
        previousCursor: mode === 'after' ? state.previousCursor : page.previousCursor || null,
    };
};
