import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {existsSync} from 'node:fs';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React, {act} from 'react';

test('paged tool details keep a partial preview and recover missing calling cards within the owning message', async () => {
    const dom = new JSDOM('<div id="root"></div>', {url: 'http://localhost/chat'});
    const {window} = dom;
    globalThis.window = window;
    globalThis.document = window.document;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const {createRoot} = await import('react-dom/client');
    const requests = [];
    globalThis.executionToolDetailFixtureRead = (uri, options) => new Promise(resolve => requests.push({uri, ...options, resolve}));
    await build({
        stdin: {contents: "export {default} from './src/features/execution/ExecutionTimelineToolDetail.jsx';", resolveDir: process.cwd()},
        bundle: true, packages: 'external', jsx: 'automatic', format: 'esm', platform: 'node',
        outfile: 'temp/execution-timeline-tool-detail-test.mjs',
        plugins: [{name: 'fixture', setup(builder) {
            builder.onResolve({filter: /@\/components\/markdown\/MarkdownRenderer|@\/components\/ui\/button.tsx|@\/lib\/apiClient/},
                ({path: modulePath}) => ({path: modulePath, namespace: 'fixture'}));
            builder.onLoad({filter: /.*/, namespace: 'fixture'}, ({path: modulePath}) => ({
                loader: 'jsx', resolveDir: process.cwd(), contents: modulePath.includes('apiClient')
                    ? 'export default {get: (...args)=>globalThis.executionToolDetailFixtureRead(...args)};'
                    : modulePath.endsWith('button.tsx') ? 'export const Button=({children,variant,size,...props})=><button {...props}>{children}</button>;'
                        : `export default ({replacement}) => <div>{Object.entries(replacement).map(([id, entry]) =>
                            <span key={id}>{typeof entry === 'string' ? entry : entry.frontend}</span>)}</div>;`,
            }));
            builder.onResolve({filter: /^@\//}, ({path: modulePath}) => {
                const target = path.resolve('src', modulePath.slice(2));
                return {path: [target, `${target}.tsx`, `${target}.jsx`, `${target}.js`].find(existsSync)};
            });
        }}],
    });

    const {default: Detail} = await import('../temp/execution-timeline-tool-detail-test.mjs');
    const scope = {executionId: 'task', conversationId: 'conversation', messageId: 'answer-a'};
    const root = createRoot(document.getElementById('root'));
    const card = {toolCallId: 'call', replacementId: 'call', innerReplacementId: 'call-toolCalling', state: 'completed'};
    const liveReplacements = {'call': {frontend: '[executionWindowTool]\n仍可查看结果摘要'},
        'call-toolCalling': '[toolCalling]\n孤立的调用正文'};
    const render = (props = {}) => act(async () => root.render(React.createElement(Detail, {
        ...scope, card, revision: 1, liveReplacements, ...props,
    })));
    const body = () => document.getElementById('root').textContent;
    const ready = () => document.querySelector('[data-execution-detail-ready]');
    const expand = () => act(async () => document.querySelector('button[aria-expanded="false"]').click());
    const resolve = (index, body) => act(async () => requests[index].resolve(body));
    const complete = {
        call: '[executionWindowTool]\n{{cardReplace id=call-toolCalling}}\n',
        'call-toolCalling': '[toolCalling]\n收到完整调用详情',
    };
    try {
        await render({liveReplacements: complete});
        assert.match(ready().textContent, /完整调用详情/);
        assert.equal(requests.length, 0, 'a complete streamed card renders without a history read');

        await render();
        assert.match(document.querySelector('[data-execution-detail-preview]').textContent, /仍可查看结果摘要/);
        assert.doesNotMatch(body(), /孤立的调用正文/);
        assert.equal(ready(), null);
        assert.equal(requests.length, 0, 'partial details do not fetch until opened');
        await expand();
        assert.deepEqual(requests[0].params, {toolCallId: 'call', conversationId: 'conversation', messageId: 'answer-a'});
        assert.match(body(), /正在加载工具详情.*仍可查看结果摘要|仍可查看结果摘要.*正在加载工具详情/);
        await resolve(0, {...scope, toolCallId: 'call', replacementId: 'call', replacements: complete});
        assert.match(ready().textContent, /完整调用详情/);

        await render({revision: 2});
        assert.equal(requests.length, 2, 'an updated row can refresh its saved detail');
        await render({revision: 2, messageId: 'answer-b', liveReplacements: {}, navigationId: 'go'});
        assert.equal(requests[1].signal.aborted, true, 'changing message aborts the prior read for this reused tool ID');
        assert.equal(requests[2].params.messageId, 'answer-b');
        assert.doesNotMatch(body(), /完整调用详情|仍可查看结果摘要/);
        await resolve(1, {...scope, toolCallId: 'call', replacementId: 'call', replacements: complete});
        assert.doesNotMatch(body(), /完整调用详情/);

        await resolve(2, {...scope, messageId: 'answer-b', toolCallId: 'call', replacementId: 'call',
            replacements: {call: '[executionWindowTool]\n工具只有自定义外层结果'}});
        assert.match(ready().textContent, /自定义外层结果/);
        assert.equal(requests.length, 3, 'an authoritative outer-only detail is valid');
    } finally {
        await act(async () => root.unmount());
        delete globalThis.executionToolDetailFixtureRead;
        dom.window.close();
    }
});
