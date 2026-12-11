import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import React, { act } from 'react';

test('the execution window pages in place, fetches only expanded tool detail, and aborts reads on task switch', async () => {
    const dom = new JSDOM('<div id="root"></div>', {url: 'http://localhost/chat', pretendToBeVisual: true});
    const {window} = dom;
    for (const key of ['window', 'document', 'HTMLElement', 'Element', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame']) {
        globalThis[key] = ['getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame'].includes(key)
            ? window[key].bind(window) : window[key];
    }
    Object.defineProperty(globalThis, 'navigator', {configurable: true, value: window.navigator});
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.matchMedia = () => ({matches: true});
    const {createRoot} = await import('react-dom/client');
    const viewport = () => document.querySelector('[aria-label="执行时间线"]');
    const visibleRows = () => [...document.querySelectorAll('[data-execution-timeline-id]')];
    const visibleRowIds = () => visibleRows().map((row) => row.dataset.executionTimelineId);
    HTMLElement.prototype.scrollTo = function ({top}) { this.scrollTop = top; };
    Object.defineProperties(HTMLElement.prototype, {
        scrollHeight: {configurable: true, get() { return 400 + visibleRows().length * 80; }},
        clientHeight: {configurable: true, get() { return 240; }},
    });
    HTMLElement.prototype.getBoundingClientRect = function () {
        const scroll = viewport();
        if (this === scroll) return {top: 0, bottom: 240, width: 600, height: 240};
        const row = this.closest('[data-execution-timeline-id]');
        const top = (row ? 80 + 80 * visibleRows().indexOf(row) : 0)
            + (this.hasAttribute('data-card-block-id') ? 10 : 0) - (scroll?.scrollTop || 0);
        return {top, bottom: top + 70, width: 600, height: 70};
    };
    const reads = [];
    globalThis.executionTimelineFixtureRead = (uri, options) => new Promise((resolve, reject) => {
        reads.push({uri, ...options, resolve, reject});
    });

    await build({
        stdin: {contents: `export {default as Host} from './src/features/execution/ExecutionHost.jsx';
            export {openExecution,upsertExecution,useExecutionStore} from './src/features/execution/useExecutionStore.js';`, resolveDir: process.cwd()},
        bundle: true, packages: 'external', jsx: 'automatic', format: 'esm', platform: 'node',
        outfile: 'temp/execution-timeline-window-test.mjs',
        plugins: [{name: 'fixture', setup(builder) {
            builder.onResolve({filter: /react-i18next|WidgetResponseDetails|WorkspaceTransferCard|@\/context\/useEventStore|@\/components\/window$|@\/components\/markdown\/MarkdownRenderer|@\/lib\/apiClient/},
                ({path: modulePath}) => ({path: modulePath, namespace: 'fixture'}));
            builder.onLoad({filter: /.*/, namespace: 'fixture'}, ({path: modulePath}) => ({
                loader: 'jsx', resolveDir: process.cwd(), contents:
                    modulePath === 'react-i18next' ? 'export const useTranslation=()=>({t:(key)=>key});'
                        : modulePath.includes('useEventStore') ? 'export const onEvent=()=>({then:()=>()=>{}}); export const emitEvent=()=>{};'
                            : modulePath.endsWith('/window') ? 'export const FloatingDockWindow=({children,headerActions})=><section>{headerActions}{children}</section>;'
                                : modulePath.includes('apiClient') ? 'export default {get: (...args)=>globalThis.executionTimelineFixtureRead(...args)};'
                                    : modulePath.includes('MarkdownRenderer') ? `export default function Renderer({content,replacement}) {
                                        const id = content.match(/id=([^}]+)/)?.[1];
                                        return <div data-card-block-id={id+'-log'}>{replacement?.[id+'-log']?.frontend}</div>;
                                    }` : 'export default ()=>null;',
            }));
            builder.onResolve({filter: /^@\//}, ({path: modulePath}) => {
                const target = path.resolve('src', modulePath.slice(2));
                return {path: [target, `${target}.tsx`, `${target}.jsx`, `${target}.js`].find(existsSync)};
            });
        }}],
    });
    const {Host, openExecution, upsertExecution, useExecutionStore} = await import('../temp/execution-timeline-window-test.mjs');
    const mainScope = {executionId: 'main', conversationId: 'chat', messageId: 'assistant'};
    const time = (minute) => Date.UTC(2026, 11, 11, 10, 50 + minute);
    const execution = {...mainScope, timelineVersion: 1, timelineRevision: 10, label: '执行中',
        status: 'running', runId: 'run', active: true, updatedAt: 10,
        toolCards: [{toolCallId: 'live', replacementId: 'live', startedAt: time(5), state: 'running'}]};
    const otherExecution = {...execution, executionId: 'other', messageId: 'assistant2', toolCards: []};
    const tool = (id, order) => ({id: `tool-card:${id}`, order, revision: 10, type: 'tool_card',
        card: {toolCallId: id, statusId: `${id}-status`, replacementId: id, startedAt: order, state: 'completed', displayNames: [id]}});
    const activity = (id, order) => ({id: `activity:${id}`, order, revision: 10, type: 'activity',
        activity: {id, label: id, time: order, kind: 'model'}});
    const replacementsFor = (id, text) => ({
        [id]: {frontend: `[executionWindowTool]\n{{cardReplace id=${id}-log}}`},
        [`${id}-log`]: {frontend: text},
    });
    const messages = {assistant: {extraInfo: {replace: {
        ...replacementsFor('live', '实时结果保持可见'), cold: {frontend: '[executionWindowTool]\n'},
    }}}, assistant2: {}};
    const childProps = {conversationId: 'chat', messageOrder: ['assistant', 'assistant2'], messages};
    const root = createRoot(document.getElementById('root'));
    const readResult = async (index, body) => act(async () => reads[index].resolve(body));
    const page = (rows, rest) => ({...mainScope, revision: 10, syncCursor: '10', rows, ...rest});
    const control = (label, within = document) => [...within.querySelectorAll('button')].find((node) => node.textContent.trim() === label);
    const locate = (id) => document.querySelector(`[data-execution-tool-call-id="${id}"]`);
    const settle = () => new Promise((resolve) => setTimeout(resolve, 60));
    try {
        await act(async () => root.render(React.createElement(Host, childProps)));
        await act(async () => openExecution(execution));
        assert.deepEqual(reads[0].params, {conversationId: 'chat', messageId: 'assistant', limit: 24});
        assert.match(locate('live').textContent, /实时结果保持可见/);
        await readResult(0, page([
            tool('cold', time(2)), activity('tied', time(5)), activity('current', time(53)), tool('second', time(54)),
        ],
            {previousCursor: 'older-than-current'}));
        assert.equal(reads.length, 1, 'stored tools do not fetch bodies while collapsed');
        assert.equal(locate('cold').querySelector('[data-execution-detail-ready]'), null, 'bare routing marker does not count as body');
        const chronologicalRows = ['tool-card:cold', 'activity:tied', 'tool-card:live', 'activity:current', 'tool-card:second'];
        assert.deepEqual(visibleRowIds(), chronologicalRows, 'an older live card belongs between persisted rows, before newer model activity');
        const liveNode = locate('live');

        await act(async () => upsertExecution({...execution, updatedAt: 11, timelineRevision: 11,
            active: false, status: 'completed', toolCards: [], toolStatusNodes: {live: {state: 'completed'}}}));
        assert.deepEqual(reads[1].params, {conversationId: 'chat', messageId: 'assistant', limit: 24, after: '10'});
        assert.match(locate('live').textContent, /实时结果保持可见/, 'the live card stays mounted while its final row is syncing');
        await act(async () => reads[1].reject(new Error('同步失败')));
        assert.match(locate('live').textContent, /实时结果保持可见/, 'a transient sync error keeps the live card visible');
        await act(async () => control('重试').click());
        await readResult(2, page([{...tool('live', time(5)), revision: 11}], {revision: 11, syncCursor: '11'}));
        assert.deepEqual(visibleRowIds(), chronologicalRows, 'the canonical row replaces its live card once without moving it');
        assert.equal(locate('live'), liveNode, 'the handoff preserves the mounted tool card');
        assert.match(locate('live').textContent, /实时结果保持可见/);

        await act(settle);
        viewport().scrollTop = 130;
        await act(async () => control('加载更早记录').click());
        assert.deepEqual(reads[3].params, {conversationId: 'chat', messageId: 'assistant', limit: 24, before: 'older-than-current'});
        await readResult(3, page([activity('earlier', time(1))], {syncCursor: 'older-sync-ignored'}));
        assert.deepEqual(visibleRowIds(), ['activity:earlier', ...chronologicalRows]);
        assert.equal(viewport().scrollTop, 210, 'prepending retains the visible row and offset');

        await act(async () => control('展开详情', locate('cold')).click());
        assert.match(reads[4].uri, /\/main\/tool-detail$/);
        assert.deepEqual(reads[4].params, {conversationId: 'chat', messageId: 'assistant', toolCallId: 'cold'});
        await readResult(4, {...mainScope, toolCallId: 'cold', replacementId: 'cold', replacements: replacementsFor('cold', '已保存的完整工具正文')});
        assert.match(locate('cold').textContent, /已保存的完整工具正文/);

        await act(async () => openExecution(execution, {toolCallId: 'old', replacementId: 'old-log'}));
        assert.equal(reads[5].params.aroundToolCallId, 'old');
        await readResult(5, page([tool('old', time(0))], {isLatest: false}));
        assert.deepEqual(visibleRowIds(), ['tool-card:old'], 'jumping to a historical page does not mix in the latest rows');
        assert.match(reads[6].uri, /tool-detail$/);
        assert.equal(reads[6].params.toolCallId, 'old');
        await act(async () => openExecution(otherExecution));
        assert.equal(reads[6].signal.aborted, true);
        assert.equal(locate('old'), null);
        await readResult(6, {...mainScope, toolCallId: 'old', replacementId: 'old', replacements: replacementsFor('old', '旧的请求')});
        assert.doesNotMatch(document.body.textContent, /旧的请求/);
        assert.equal(reads[7].params.messageId, 'assistant2');
    } finally {
        await act(async () => root.unmount());
        useExecutionStore.setState({sessions: {}});
        delete globalThis.executionTimelineFixtureRead;
        dom.window.close();
    }
});
