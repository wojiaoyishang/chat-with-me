import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const output = `temp/chat-self-message-entry-${process.pid}.mjs`;
await build({ stdin: {contents: `export {default} from './src/features/chat/page/components/ChatHeader.jsx';
    export {dispatchEvent} from '@/context/useEventStore.jsx';
    export {switchConnection} from '@/runtime/backend/connection.js';`, resolveDir: process.cwd()}, outfile: output,
    bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', plugins: [{
        name: 'header-ui', setup(builder) {
            builder.onResolve({ filter: /^react(?:\/|$)/ }, ({ path: name }) => ({ path: name, external: true }));
            builder.onResolve({ filter: /^@\// }, ({ path: name }) => ({ path: name, namespace: 'mock' }));
            builder.onResolve({ filter: /ModelItem\.jsx$|ModelPreviewCard\.jsx$|^framer-motion$/ }, ({ path: name }) => ({ path: name, namespace: 'mock' }));
            builder.onLoad({ filter: /.*/, namespace: 'mock' }, ({ path: name }) => ({ loader: 'jsx', contents:
                name.includes('/ui/button') ? 'export const Button=({variant,size,children,...props})=><button {...props}>{children}</button>;'
                    : name.includes('/ui/popover') ? 'export const Popover=({children})=><div>{children}</div>;export const PopoverTrigger=Popover;export const PopoverContent=Popover;'
                    : name.includes('NotificationCenter') ? 'export const NotificationCenterTrigger=()=>null;'
                    : name.includes('TaskCenter') ? 'export const TaskCenterTrigger=()=>null;'
                    : name === 'framer-motion' ? `export const AnimatePresence=({children})=>children;
                        export const useReducedMotion=()=>true;
                        export const motion={div:({initial,animate,exit,transition,...props})=><div {...props}/>};`
                    : name.includes('/context/useEventStore') ? `const listeners=new Set();
                        export const onEvent=(options)=>({then(listener){const item={options,listener};
                            listeners.add(item); return ()=>listeners.delete(item);}});
                        export function dispatchEvent(event,details={}){
                            const {conversationId, direction='incoming'}=details;
                            for(const {options,listener} of listeners){
                                const directions=options.directions||[options.direction||'incoming'];
                                if([options.event].flat().includes(event)&&directions.includes(direction)
                                    &&(!options.conversationId||options.conversationId===conversationId))
                                    listener({event,...details});
                            }
                        }`
                    : name.includes('/backend/connection') ? `let epoch=0;
                        const listeners=new Set();
                        export const getBackendConnection=()=>({epoch});
                        export const subscribeBackend=callback=>{listeners.add(callback);return ()=>listeners.delete(callback);};
                        export const switchConnection=()=>{epoch++; listeners.forEach(callback=>callback());};`
                    : 'export default ()=>null;',
            }));
        },
    }] });
const {default: ChatHeader, dispatchEvent, switchConnection} = await import(pathToFileURL(path.resolve(output)).href);

function headerFixture(t) {
    const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
    for (const key of ['window', 'document', 'HTMLElement', 'Node', 'Event']) globalThis[key] = dom.window[key];
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    let resize;
    globalThis.ResizeObserver = class {
        constructor(callback) { resize = (width) => callback([{ contentRect: { width } }]); }
        observe() { resize(800); }
        disconnect() {}
    };
    const root = createRoot(document.getElementById('root'));
    t.after(async () => { await act(async () => root.unmount()); dom.window.close(); });
    return {render: props => act(async () => root.render(React.createElement(ChatHeader, props))),
        resize: width => act(async () => resize(width))};
}

test('the self-message entry is available in desktop and compact headers and requires a real conversation', async t => {
    const ui = headerFixture(t);
    let opened = 0;
    const props = { models: [], selectedModel: { name: '模型' }, conversationId: 'conversation',
        t: (key, options) => options?.defaultValue || key, isModelPopoverOpen: false,
        onOpenSelfMessages: () => { opened += 1; }, selfMessagesOpen: true };
    await ui.render(props);
    let entry = document.querySelector('[aria-label="自消息"]');
    assert.equal(entry.getAttribute('aria-pressed'), 'true');
    await act(async () => entry.click());
    assert.equal(opened, 1);
    await ui.resize(320);
    entry = document.querySelector('[aria-label="自消息"]');
    assert.match(entry.textContent, /自消息/);
    await act(async () => entry.click());
    assert.equal(opened, 2);
    await ui.render({...props, conversationId: null});
    assert.equal(document.querySelector('[aria-label="自消息"]').disabled, true);
});

const labels = {
    context_compaction_running: '正在整理上下文',
    task_compaction_running: '正在压缩任务上下文',
    task_compaction_running_short: '压缩任务中',
};
const headerProps = {models: [], selectedModel: {name: '模型'}, conversationId: 'main',
    t: (key, options) => labels[key] || options?.defaultValue || key};
const marker = {id: 'compaction-1', state: 'running', startedAt: 100};
const snapshot = {conversationId: 'main', executionId: 'execution-1', runId: 'run-1', status: 'running',
    updatedAt: 100, active: true, executionMode: {active: true}, taskCompaction: marker};
const broadcastExecution = (overrides = {}, envelope = {}) => act(async () => dispatchEvent('execution.state.changed',
    {conversationId: 'main', payload: {value: {...snapshot, ...overrides}}, ...envelope}));
const broadcastTurn = (event, eventRunId, conversationId = 'main') => act(async () =>
    dispatchEvent(event, {eventRunId, conversationId}));
const liveRegion = () => document.querySelector('[role="status"][aria-live="polite"]');
const taskHint = () => [...liveRegion().querySelectorAll('span')].find(node => node.textContent === labels.task_compaction_running);

test('ordinary and task compression chips open the matching progress record', async t => {
    const ui = headerFixture(t);
    const targets = [];
    window.addEventListener('cwm:open-compaction-runs', e => targets.push(e.detail));
    await ui.render({...headerProps, contextCompactionState: {status: 'compressing', jobId: 'job-1'}});
    await broadcastExecution();
    liveRegion().querySelector('[title^="正在整理上下文"]').click();
    taskHint().closest('button').click();
    assert.deepEqual(targets, [{conversationId: 'main', runId: 'job-1'}, {conversationId: 'main', runId: marker.id}]);
});

test('task compaction appears once, clears on the matching update, and leaves other activity visible', async t => {
    const ui = headerFixture(t);
    await ui.render({...headerProps, isMobile: true, contextCompactionState: {status: 'compressing'}, forwardingPending: 2});
    await ui.resize(320);
    assert.equal(taskHint(), undefined);
    await broadcastExecution({active: false});
    await broadcastExecution({executionMode: {active: false}});
    assert.equal(taskHint(), undefined, 'an ordinary or inactive execution cannot show the task chip');
    await broadcastExecution();
    await broadcastExecution();
    assert.equal(liveRegion().textContent.match(/正在压缩任务上下文/g)?.length, 1);
    const shortLabel = [...liveRegion().querySelectorAll('span')].find(node => node.textContent === labels.task_compaction_running_short);
    assert.ok(shortLabel && !shortLabel.classList.contains('sr-only'), 'the compact label is visible on mobile');
    assert.match(liveRegion().textContent, /正在整理上下文.*正在转发正文 · 2 条待发送/);
    await broadcastExecution({updatedAt: 101, taskCompaction: null});
    await broadcastExecution();
    assert.equal(taskHint(), undefined, 'a late start cannot undo the clear');
    assert.match(liveRegion().textContent, /正在整理上下文.*正在转发正文 · 2 条待发送/);
});

test('task compaction rejects other scopes and retired runs, and resets on navigation or connection changes', async t => {
    const ui = headerFixture(t);
    await ui.render(headerProps);
    await broadcastTurn('turn.started', 'run-1');
    await broadcastExecution({conversationId: 'other'});
    await broadcastExecution({runId: 'run-2'});
    await broadcastExecution({}, {eventRunId: 'run-2'});
    assert.equal(taskHint(), undefined);
    await broadcastExecution();
    assert.ok(taskHint());
    await broadcastTurn('turn.completed', 'run-2');
    assert.ok(taskHint(), 'an unrelated completion cannot clear the running chip');
    await broadcastTurn('turn.cancelled', 'run-1');
    await broadcastExecution({updatedAt: 101});
    assert.equal(taskHint(), undefined, 'a terminal run cannot show a late chip');
    await broadcastTurn('turn.started', 'run-3');
    await broadcastExecution({runId: 'run-3', executionId: 'execution-3'});
    assert.ok(taskHint());
    await ui.render({...headerProps, conversationId: 'other'});
    assert.equal(taskHint(), undefined);
    await ui.render(headerProps);
    assert.equal(taskHint(), undefined);
    await broadcastExecution({runId: 'run-3', executionId: 'execution-3'});
    assert.ok(taskHint());
    await act(async () => switchConnection());
    assert.equal(taskHint(), undefined, 'the same conversation ID on a new backend starts clean');
    await broadcastExecution({runId: 'run-4'});
    assert.ok(taskHint());
    await act(async () => dispatchEvent('transport.disconnected', {direction: 'local'}));
    await broadcastExecution({runId: 'run-4'});
    assert.equal(taskHint(), undefined, 'queued data after a disconnect does not show a stale chip');
    await act(async () => dispatchEvent('transport.connected'));
    await broadcastExecution({runId: 'run-4'});
    assert.ok(taskHint(), 'the freshly synced snapshot restores an in-progress chip');
});
