import {
    EXECUTION_TIMELINE_PAGE_SIZE,
    executionTimelineAnchor,
    executionTimelineRevision,
    findExecutionTimelineItem,
    mergeExecutionTimeline,
    newExecutionTimeline,
    observeExecutionTimelineTools,
    sameExecutionTimelineScope,
} from './executionTimelineModel.js';

export const newExecutionTimelineSnapshot = () => ({
    timeline: newExecutionTimeline(),
    loading: null,
    windowError: null,
    syncError: null,
});

/** Owns one open execution window. All outstanding reads are cancelled on disposal. */
export function createExecutionTimelineReader({scope, read, publish}) {
    let snapshot = newExecutionTimelineSnapshot();
    let disposed = false;
    let windowRead = null;
    let syncRead = null;
    let queuedSync = false;
    let forceSync = false;
    let observedRevision = 0;
    let failedWindow = null;
    let lastNavigation = null;
    let latestTools = null;
    const update = (patch) => {
        snapshot = {...snapshot, ...patch};
        publish(snapshot);
    };
    const readPage = async (params, controller) => {
        const page = await read({...params, limit: EXECUTION_TIMELINE_PAGE_SIZE}, controller.signal);
        if (!sameExecutionTimelineScope(scope, page) || (!page.reset && !Array.isArray(page.rows))) {
            throw new Error('无法读取这次执行的时间线。');
        }
        return page;
    };
    const resetSyncRead = () => {
        syncRead?.abort();
        syncRead = null;
    };

    const sync = async () => {
        if (disposed || syncRead || !snapshot.timeline.syncCursor || windowRead?.mode === 'latest'
            || !(forceSync || observedRevision > snapshot.timeline.revision)) return;
        const controller = new AbortController();
        syncRead = controller;
        forceSync = false;
        observedRevision = 0;
        if (snapshot.syncError) update({syncError: null});
        try {
            let after = snapshot.timeline.syncCursor;
            while (!controller.signal.aborted) {
                const page = await readPage({after}, controller);
                if (controller.signal.aborted) return;
                if (page.reset) {
                    // The requested revision is gone; restart this task's read, not the chat.
                    if (Array.isArray(page.rows) && page.syncCursor) {
                        windowRead?.controller.abort();
                        windowRead = null;
                        failedWindow = null;
                        update({timeline: mergeExecutionTimeline(newExecutionTimeline(snapshot.timeline.liveCards), page, 'latest'),
                            loading: null, windowError: null});
                    } else {
                        void loadWindow({mode: 'latest', reset: true});
                    }
                    return;
                }
                update({timeline: mergeExecutionTimeline(snapshot.timeline, page, 'after')});
                if (!page.hasMoreChanges) return;
                if (!page.syncCursor || after === page.syncCursor) throw new Error('无法继续同步执行时间线。');
                after = page.syncCursor;
            }
        } catch (error) {
            if (!controller.signal.aborted) update({syncError: error?.message || '执行时间线同步失败。'});
        } finally {
            if (syncRead === controller) {
                syncRead = null;
                scheduleSync();
            }
        }
    };

    const scheduleSync = () => {
        if (disposed || queuedSync) return;
        queuedSync = true;
        queueMicrotask(() => {
            queuedSync = false;
            void sync();
        });
    };

    const loadWindow = async (intent) => {
        if (disposed) return;
        windowRead?.controller.abort();
        if (intent.mode === 'latest') resetSyncRead();
        const controller = new AbortController();
        windowRead = {mode: intent.mode, controller};
        failedWindow = null;
        update({loading: intent.mode, windowError: null, ...(intent.mode === 'latest' && {syncError: null})});
        try {
            const page = await readPage(intent.params || {}, controller);
            if (controller.signal.aborted) return;
            if (page.reset) {
                if (intent.mode === 'latest') throw new Error('无法重新加载执行时间线。');
                void loadWindow({mode: 'latest', reset: true});
                return;
            }
            let next = mergeExecutionTimeline(
                intent.reset ? newExecutionTimeline(snapshot.timeline.liveCards) : snapshot.timeline,
                page,
                intent.mode,
            );
            if (intent.mode === 'latest' && latestTools && !intent.reset) {
                // Returning from an anchor changes visibility even if the live
                // stream hasn't published another tool snapshot yet.
                next = observeExecutionTimelineTools(next, ...latestTools);
            }
            if (intent.mode === 'around' && !findExecutionTimelineItem(intent.execution, next.rows, intent.target)) {
                throw new Error('没有找到所选的执行记录。');
            }
            if (intent.mode === 'older') intent.onBeforeMerge?.();
            update({timeline: next, loading: null});
        } catch (error) {
            if (!controller.signal.aborted) {
                failedWindow = intent;
                update({loading: null, windowError: {mode: intent.mode, message: error?.message || '执行时间线加载失败。'}});
            }
        } finally {
            if (windowRead?.controller === controller) {
                windowRead = null;
                scheduleSync();
            }
        }
    };

    return {
        navigate(target, execution) {
            if (disposed) return;
            if (target && target !== lastNavigation) {
                lastNavigation = target;
                const anchor = executionTimelineAnchor(execution, target);
                if (anchor) {
                    const {rows, liveCards, isLatest} = snapshot.timeline;
                    // An already visible live card can be focused before SQL
                    // indexes it. Only locate a history page for a missing target.
                    const live = anchor.aroundToolCallId && isLatest && liveCards.has(`tool-card:${anchor.aroundToolCallId}`);
                    if (!live && !findExecutionTimelineItem(execution, rows, target)) {
                        void loadWindow({mode: 'around', params: anchor, target, execution});
                        return;
                    }
                    if (windowRead?.mode === 'around') {
                        windowRead.controller.abort();
                        windowRead = null;
                        update({loading: null});
                    }
                    if (failedWindow?.mode === 'around') {
                        failedWindow = null;
                        update({windowError: null});
                    }
                }
            }
            if (!snapshot.timeline.initialized && !windowRead && !failedWindow) void loadWindow({mode: 'latest'});
        },
        loadLatest() {
            if (windowRead?.mode !== 'latest') void loadWindow({mode: 'latest'});
        },
        loadOlder(onBeforeMerge) {
            if (!windowRead && snapshot.timeline.previousCursor) void loadWindow({
                mode: 'older', params: {before: snapshot.timeline.previousCursor}, onBeforeMerge,
            });
        },
        observeRevision(value) {
            observedRevision = Math.max(observedRevision, executionTimelineRevision(value));
            scheduleSync();
        },
        observeTools(cards, statusNodes) {
            if (disposed) return;
            latestTools = [cards, statusNodes];
            const timeline = observeExecutionTimelineTools(snapshot.timeline, cards, statusNodes);
            if (timeline !== snapshot.timeline) update({timeline});
        },
        reconnect() {
            forceSync = true;
            scheduleSync();
        },
        retry() {
            if (failedWindow) void loadWindow(failedWindow);
            else {
                forceSync = true;
                scheduleSync();
            }
        },
        dispose() {
            disposed = true;
            windowRead?.controller.abort();
            resetSyncRead();
        },
    };
}
