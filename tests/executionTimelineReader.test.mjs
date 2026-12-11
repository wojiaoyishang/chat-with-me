import test from 'node:test';
import assert from 'node:assert/strict';
import { createExecutionTimelineReader } from '../src/features/execution/executionTimelineReader.js';
import { getExecutionGuidance } from '../src/features/execution/executionStatusModel.js';
import { useExecutionStore } from '../src/features/execution/useExecutionStore.js';

const scope = {executionId: 'exec', conversationId: 'chat', messageId: 'msg'};
const cycle = () => new Promise((resolve) => setImmediate(resolve));
const row = (id, order, revision, label = id) => ({
    id: `activity:${id}`, order, revision, type: 'activity', activity: {id, label},
});
const tool = (id, order, revision) => ({
    id: `tool-card:${id}`, order, revision, type: 'tool_card', card: {toolCallId: id},
    statusId: `${id}-status`, activityId: `${id}-activity`,
});
const page = (revision, rows, fields = {}) => ({...scope, revision, syncCursor: `sync-${revision}`, rows, ...fields});

function fixture() {
    const reads = [];
    const published = [];
    const reader = createExecutionTimelineReader({
        scope,
        read: (params, signal) => new Promise((resolve, reject) => reads.push({params, signal, resolve, reject})),
        publish: (snapshot) => published.push(snapshot),
    });
    return {reader, reads, published, current: () => published.at(-1)};
}

test('a delayed older page keeps the current watermark, never restores deleted rows or overwrites newer revisions', async () => {
    const {reader, reads, current} = fixture();
    reader.observeRevision(10);
    reader.navigate(null, scope);
    assert.deepEqual(reads[0].params, {limit: 24});
    reads[0].resolve(page(10, [row('two', 2, 10), row('three', 3, 10)], {previousCursor: 'older-than-two'}));
    await cycle();
    assert.equal(reads.length, 1, 'opening at the live revision needs just the recent page');

    let anchored = false;
    reader.loadOlder(() => { anchored = true; });
    assert.deepEqual(reads[1].params, {before: 'older-than-two', limit: 24});
    reader.observeRevision(11);
    reader.observeRevision(12);
    await cycle();
    assert.deepEqual(reads[2].params, {after: 'sync-10', limit: 24}, 'bursts share the pending change read');
    reads[2].resolve(page(11, [row('three', 3, 11, 'new value')], {removedIds: ['activity:one'], hasMoreChanges: true}));
    await cycle();
    assert.deepEqual(reads[3].params, {after: 'sync-11', limit: 24});
    reads[3].resolve(page(12, [row('four', 4, 12)]));
    await cycle();

    reads[1].resolve(page(8, [row('zero', 0, 6), row('one', 1, 7), row('three', 3, 8, 'old value')]));
    await cycle();
    assert.equal(anchored, true, 'viewport anchor is taken at the commit of the older page');
    assert.deepEqual(current().timeline.rows.map(({activity}) => activity.label), ['zero', 'two', 'new value', 'four']);
    assert.equal(current().timeline.syncCursor, 'sync-12');
    reader.reconnect();
    await cycle();
    assert.deepEqual(reads[4].params, {after: 'sync-12', limit: 24}, 'reconnect catches up even when the revision is unchanged');
    reader.dispose();
    assert.equal(reads[4].signal.aborted, true);
});

test('old anchor reads exactly one slice, stays on that slice during updates, and cancels the old route', async () => {
    const {reader, reads, current, published} = fixture();
    reader.navigate({statusId: 'old-status', requestId: 1}, scope);
    assert.deepEqual(reads[0].params, {aroundStatusId: 'old-status', limit: 24});
    reads[0].resolve(page(45, [row('prior', 4, 9), tool('old', 5, 10)], {isLatest: false, previousCursor: 'older'}));
    await cycle();
    assert.equal(reads.length, 1);
    assert.equal(current().timeline.isLatest, false);
    assert.equal(current().timeline.rows[1].card.toolCallId, 'old');

    reader.observeRevision(46);
    await cycle();
    reads[1].resolve(page(46, [tool('old', 5, 46), row('newest', 90, 46)]));
    await cycle();
    assert.equal(current().timeline.rows.length, 2, 'live updates do not jump the user back to the newest page');
    assert.equal(current().timeline.rows[1].revision, 46);

    reader.navigate({toolCallId: 'missing', requestId: 2}, scope);
    reader.navigate({activityId: 'other', requestId: 3}, scope);
    assert.equal(reads[2].signal.aborted, true);
    assert.deepEqual(reads[3].params, {aroundActivityId: 'other', limit: 24});
    const beforeClose = published.length;
    reader.dispose();
    assert.equal(reads[3].signal.aborted, true);
    reads[2].resolve(page(46, [tool('missing', 8, 10)]));
    reads[3].resolve(page(46, [row('other', 9, 12)]));
    await cycle();
    assert.equal(published.length, beforeClose, 'late route responses cannot resurrect a closed window');
});

test('an expired change cursor replaces only this execution read with a new recent page', async () => {
    const {reader, reads, current} = fixture();
    reader.navigate(null, scope);
    reads[0].resolve(page(3, [row('earlier', 3, 3)]));
    await cycle();
    reader.reconnect();
    await cycle();
    reads[1].resolve(page(49, [row('new', 40, 49)], {isLatest: true, reset: true}));
    await cycle();
    assert.equal(reads.length, 2, 'if the newest page is included, do not fetch it again');
    assert.equal(current().timeline.syncCursor, 'sync-49');
    assert.deepEqual(current().timeline.rows.map(({activity}) => activity.id), ['new']);
    reader.dispose();
});

test('a fully loaded timeline includes a newly written tool with an earlier start time', async () => {
    const {reader, reads, current} = fixture();
    reader.navigate(null, scope);
    reads[0].resolve(page(10, [row('model', 100, 10)]));
    await cycle();

    reader.observeRevision(20);
    await cycle();
    reads[1].resolve(page(20, [tool('late', 90, 20)]));
    await cycle();
    assert.deepEqual(current().timeline.rows.map(({id}) => id), ['tool-card:late', 'activity:model']);
    assert.equal(current().timeline.previousCursor, null);
    assert.equal(current().timeline.syncCursor, 'sync-20');
    reader.dispose();
});

test('opening a tool that is already live does not locate it through the unfinished historical index', async () => {
    const {reader, reads, current} = fixture();
    reader.observeTools([{toolCallId: 'live', surface: 'execution_window', state: 'running'}]);
    reader.navigate({toolCallId: 'live', requestId: 1}, scope);
    assert.deepEqual(reads[0].params, {limit: 24});
    reads[0].resolve(page(10, [row('model', 100, 10)]));
    await cycle();
    assert.equal(reads.length, 1);
    assert.equal(current().timeline.liveCards.has('tool-card:live'), true);
    assert.equal(current().windowError, null);
    reader.dispose();
});

test('a live tool remains available after a compact terminal snapshot and a failed replay', async () => {
    const {reader, reads, current} = fixture();
    reader.navigate(null, scope);
    reader.observeTools([
        {toolCallId: 'live', surface: 'execution_window', state: 'running'},
        {toolCallId: 'retracted', surface: 'execution_window', state: 'running'},
        {toolCallId: 'inline', surface: 'execution_window', state: 'running'},
    ]);
    reads[0].resolve(page(10, [row('model', 100, 10)], {previousCursor: 'older'}));
    await cycle();
    reader.observeTools([], {
        live: {state: 'completed'},
        inline: {state: 'running', executionMeta: {surface: 'inline'}},
    });
    reader.observeRevision(20);
    await cycle();
    reads[1].reject(new Error('暂时无法同步'));
    await cycle();
    assert.equal(current().syncError, '暂时无法同步');
    assert.equal(current().timeline.liveCards.get('tool-card:live').state, 'completed');
    assert.equal(current().timeline.liveCards.has('tool-card:inline'), false);

    reader.retry();
    await cycle();
    reads[2].resolve(page(20, [
        tool('live', 90, 20), tool('unloaded', 95, 20),
    ], {removedIds: ['tool-card:retracted']}));
    await cycle();
    reader.observeTools([{toolCallId: 'retracted', surface: 'execution_window', state: 'running'}]);
    assert.deepEqual(current().timeline.rows.map(({id}) => id), ['tool-card:live', 'activity:model']);
    assert.equal(current().timeline.liveCards.size, 0);
    assert.equal(current().timeline.minOrder, 100, 'a late live tool does not load the intervening historical range');
    assert.equal(current().timeline.previousCursor, 'older');
    reader.dispose();
});

test('returning to latest restores only eligible live tools cached outside the new page', async () => {
    const {reader, reads, current} = fixture();
    const active = {toolCallId: 'active', state: 'running', surface: 'execution_window'};
    const announcements = [active, ...['ended', 'removed', 'inline'].map((toolCallId) => ({...active, toolCallId}))];
    reader.navigate({toolCallId: 'active', requestId: 1}, scope);
    reads[0].resolve(page(10, [
        {...tool('active', 90, 9), card: active},
        {...tool('ended', 91, 9), card: {...active, toolCallId: 'ended', state: 'completed', finishedAt: 100}},
        {...row('tool-inline', 92, 9), id: 'tool-card:inline',
            activity: {id: 'tool-inline', kind: 'tool', toolCallId: 'inline', executionMeta: {surface: 'inline'}}},
        tool('removed', 93, 9),
    ], {isLatest: false}));
    await cycle();
    reader.observeRevision(11);
    await cycle();
    reads[1].resolve(page(11, [], {removedIds: ['tool-card:removed']}));
    await cycle();
    reader.observeTools(announcements);
    assert.equal(current().timeline.liveCards.size, 0, 'the anchor already has the eligible canonical tool');

    reader.loadLatest();
    reads[2].resolve(page(11, [row('recent', 200, 11)], {previousCursor: 'older-than-recent'}));
    await cycle();
    const timeline = () => current().timeline;
    assert.equal(timeline().isLatest, true);
    assert.deepEqual(timeline().rows.map(({id}) => id), ['activity:recent']);
    assert.deepEqual([...timeline().liveCards.keys()], ['tool-card:active']);
    assert.equal(timeline().known.get('tool-card:active').row.card, active);
    assert.equal(timeline().minOrder, 200);
    assert.equal(timeline().previousCursor, 'older-than-recent');

    reader.observeTools([], {active: {state: 'completed', finishedAt: 210}});
    reader.observeTools(announcements, {active: {state: 'running'}});
    assert.equal(timeline().liveCards.get('tool-card:active').state, 'completed');
    assert.equal(timeline().liveCards.get('tool-card:active').finishedAt, 210);

    reader.observeRevision(12);
    await cycle();
    reads[3].resolve(page(12, [
        {...tool('active', 90, 12), card: {...active, state: 'completed', finishedAt: 210}},
    ]));
    await cycle();
    assert.deepEqual(timeline().rows.map(({id}) => id), ['tool-card:active', 'activity:recent']);
    assert.equal(timeline().liveCards.size, 0, 'the matching durable row takes over without duplicating the card');
    assert.equal(timeline().minOrder, 200);
    assert.equal(timeline().previousCursor, 'older-than-recent');
    reader.dispose();
});

test('a slim timeline signal cannot downgrade terminal state or silently replace the authoritative guidance queue', () => {
    const {upsertExecution} = useExecutionStore.getState();
    const read = () => useExecutionStore.getState().sessions.chat.executions.exec;
    try {
        const pendingGuidance = [{id: 'next'}];
        upsertExecution({...scope, timelineVersion: 1, timelineRevision: 4, updatedAt: 10, runId: 'run',
            active: true, status: 'running', plan: [{id: 'p'}], pendingGuidance});
        upsertExecution({...scope, updatedAt: 11, runId: 'run', active: false, status: 'completed'});
        upsertExecution({...scope, timelineVersion: 1, timelineRevision: 5, updatedAt: 9, runId: 'run', active: true});
        assert.equal(read().timelineRevision, 5);
        assert.equal(read().active, false);
        assert.equal(read().status, 'completed');
        assert.deepEqual(read().pendingGuidance, pendingGuidance);
        assert.deepEqual(read().plan, [{id: 'p'}]);
        upsertExecution({...scope, timelineVersion: 1, timelineRevision: 6, updatedAt: 12, runId: 'run',
            active: false, status: 'completed', pendingGuidance: []});
        assert.deepEqual(read().pendingGuidance, []);
    } finally {
        useExecutionStore.setState({sessions: {}});
    }
});

test('a compact live state preserves accepted inline guidance from history until that same ID changes', () => {
    const old = {id: 'archived', anchorStatusId: 'node', kind: 'guidance', source: 'user_guidance', state: 'consumed'};
    const inline = {...scope, timelineVersion: 1, statusId: 'node', activities: [old]};
    const live = {...scope, timelineVersion: 1, activities: [{...old, id: 'recent', anchorStatusId: 'other'}]};
    assert.deepEqual(getExecutionGuidance(inline, live).activities, [old]);
    assert.deepEqual(getExecutionGuidance(inline, {...live, activities: [{...old, state: 'withdrawn'}]}).activities, []);
});
