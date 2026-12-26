import test from 'node:test';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import React, {act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {mergeRunPage} from '../src/features/chat/context/compactionRuns.js';
import {watchComposerViewport} from '../src/features/chat/ui/chatbox/utils/composerViewport.js';

test('compression cursors tolerate replayed events, join streamed arguments and reject a stalled cursor', () => {
    const first = mergeRunPage({after: 0, entries: []}, {events: [
        {kind: 'text_delta', seq: 1, text: 'text'},
        {kind: 'tool_delta', seq: 2, text: '{"summary":', name: 'submit'},
    ]});
    const next = mergeRunPage(first, {events: [
        {kind: 'tool_delta', seq: 2, text: '{"summary":'},
        {kind: 'tool_delta', seq: 3, text: '"result"}'},
        {kind: 'tool_result', seq: 4, name: 'submit', success: true},
    ]});
    assert.equal(first.entries[1].text, '{"summary":');
    assert.equal(next.entries.length, 3);
    assert.equal(next.entries[1].name, 'submit');
    assert.equal(next.entries[1].text, '{"summary":"result"}');
    assert.equal(next.after, 4);
    assert.throws(() => mergeRunPage(next, {hasMore: true, events: [], nextAfter: 4}));
});

async function setup(t) {
    const output = `temp/compaction-runs-${process.pid}.mjs`;
    const mocks = {
        '@/config.js': "export const apiEndpoint={CHAT_COMPACTION_RUNS_ENDPOINT:'/runs'}",
        '@/lib/apiClient.js': 'export default {get:(...args)=>globalThis.getPage(...args)}',
        '@/lib/clientText.js': 'export const formatLocalTimestamp = String',
        '@/components/ui/dialog': `export const Dialog=({children})=><div>{children}</div>,
            DialogContent=Dialog,DialogHeader=Dialog,DialogTitle=Dialog,DialogDescription=Dialog,DialogClose=Dialog`,
        '@/components/ui/badge': 'export const Badge=({children})=><span>{children}</span>',
        '@/components/ui/button': 'export const Button=({variant,size,...props})=><button {...props}/>',
        '@/runtime/backend/connection.js': `let epoch=1, listener;
            export const getBackendConnection=()=>({epoch});
            export const subscribeBackend=cb=>{listener=cb;return ()=>{listener=null}};
            export const changeBackend=()=>{++epoch; listener()};`,
    };
    await build({stdin: {contents: `export {default as Host} from './src/features/chat/context/CompactionRunHost.jsx';
        export {default as Inspector} from './src/features/chat/page/components/RuntimeInspectorDialog.jsx';
        export {default as Inline} from './src/features/chat/context/CompactionInlineStatus.jsx';
        export {changeBackend} from '@/runtime/backend/connection.js';`, resolveDir: process.cwd()}, outfile: output,
        bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', plugins: [{
            name: 'api', setup(builder) {
                builder.onResolve({filter: /^react\//}, ({path}) => ({path, external: true}));
                builder.onResolve({filter: /^\.\/Inspector\w+\.jsx$/}, ({path}) => ({path, namespace: 'otherTab'}));
                builder.onLoad({filter: /.*/, namespace: 'otherTab'}, () => ({loader: 'jsx', contents: 'export default ()=>null'}));
                builder.onResolve({filter: /^@\//}, ({path}) => ({path, namespace: 'mock'}));
                builder.onLoad({filter: /.*/, namespace: 'mock'}, ({path}) => ({loader: 'jsx', contents: mocks[path]}));
            },
        }]});
    const components = await import(pathToFileURL(output).href);
    const dom = new JSDOM('<div id="root"></div>');
    globalThis.window = dom.window;
    globalThis.document = dom.window.document;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const root = createRoot(document.querySelector('#root'));
    t.after(async () => { await act(() => root.unmount()); dom.window.close(); delete globalThis.getPage; });
    return {...components, root};
}

test('inspector loads only the current page, shows successes and failures, and links to the selected run', async t => {
    const {Inspector, Host, root} = await setup(t);
    const reads = [];
    const failed = {runId: 'failed', status: 'failed', kind: 'task', conversationId: 'one', error: '模型请求超时 <img src=x>',
        windowMode: 'force', windowTokens: 800, originalTokens: 878, windowInputTokens: 878, removedTokens: 0, truncated: false};
    const createdAt = '2026-12-26T01:02:03Z';
    let resolveOlderPage;
    globalThis.getPage = async (url, {params, signal}) => {
        reads.push({url, params, signal});
        if (url === '/runs/failed') return {run: failed, events: [{seq: 1, kind: 'text_delta', text: '超时前的内容'}]};
        if (params.offset) return new Promise(resolve => {resolveOlderPage = resolve;});
        if (params.conversationId === 'two') return {items: [], hasMore: false};
        return {items: [
            {runId: 'ok', kind: 'batch', status: 'completed', createdAt, summaryPreview: '第一段摘要 <script>test</script>', truncated: true, sourceTruncated: true},
            failed,
            {runId: 'skip', status: 'skipped', reason: 'insufficient_token_gain', truncated: true, sourceTruncated: false},
            {runId: 'discard', status: 'discarded', detail: '原消息已修改'},
            {runId: 'end', status: 'cancelled'},
        ], hasMore: true};
    };
    const render = (activeTab, conversationId = 'one') => act(async () => root.render(React.createElement(React.Fragment, null,
        React.createElement(Inspector, {open: true, activeTab, conversationId, document: {tabs: [
            {id: 'brief', label: '简要模式'}, {id: 'context', label: '上下文', section: {type: 'context-browser'}},
        ]}}), React.createElement(Host))));
    await render('brief');
    assert.equal(reads.length, 0);
    await render('context');
    assert.equal(reads.length, 1);
    assert.deepEqual(reads[0].params, {conversationId: 'one', offset: 0, limit: 5});
    const section = document.querySelector('[aria-label="压缩任务记录"]');
    assert.equal(section.querySelector('time').textContent, createdAt);
    assert.match(section.textContent, /已完成.*第一段摘要.*压缩失败.*模型请求超时.*已跳过.*节省的 Token 不足.*未应用.*原消息已修改.*已取消/s);
    assert.equal(section.querySelector('img, script'), null);
    assert.match(section.textContent, /仅使用目标末尾生成摘要.*仅裁剪参考上下文，压缩目标完整/s);
    const click = text => act(async () => [...section.querySelectorAll('button')].find(b => b.textContent.includes(text)).click());
    await click('压缩失败');
    assert.equal(reads[1].url, '/runs/failed');
    assert.match(document.body.textContent, /压缩过程.*模型请求超时.*超时前的内容/s);
    assert.match(document.body.textContent, /强制发送完整上下文.*窗口上限 800.*原始输入 878.*实际输入 878.*裁剪 0 Tokens/s);
    await click('下一页');
    assert.deepEqual(reads[2].params, {conversationId: 'one', offset: 5, limit: 5});
    await render('context', 'two');
    assert.equal(reads[2].signal.aborted, true);
    assert.deepEqual(reads[3].params, {conversationId: 'two', offset: 0, limit: 5});
    await act(async () => resolveOlderPage({items: [failed]}));
    assert.match(document.querySelector('[aria-label="压缩任务记录"]').textContent, /暂无压缩记录/);
    await render('brief', 'two');
    assert.equal(reads[3].signal.aborted, true);
});

test('inline task resumes after network loss, renders inert output and closes on backend change', {timeout: 8000}, async t => {
    const {Host, Inline, changeBackend, root} = await setup(t);
    const reads = [];
    let resume;
    const reconnected = new Promise(resolve => {resume = resolve;});
    const windowFields = {windowMode: 'recent', windowTokens: 700, originalTokens: 900, windowInputTokens: 650,
        truncated: true, removedTokens: 250, sourceTruncated: true};
    const run = {runId: 'run-1', conversationId: 'chat-1', kind: 'task', status: 'completed', level: 'auto', selectedLevel: 'deep', ...windowFields};
    globalThis.getPage = async (url, {params, signal}) => {
        reads.push({url, params, signal});
        if (url === '/runs') return {items: [run], hasMore: false};
        if (!params.after) return {run: {...run, status: 'running'}, hasMore: true, nextAfter: 3, events: [
            {seq: 1, kind: 'stage', stage: 'generating', ...windowFields},
            {seq: 2, kind: 'text_delta', text: '<img src=x>'},
            {seq: 3, kind: 'tool_delta', name: 'submit_summary', text: '{"summary":'},
        ]};
        if (reads.length === 2) throw new Error('connection lost');
        resume();
        return {run, events: [
            {seq: 4, kind: 'tool_delta', text: '"ok"}'},
            {seq: 5, kind: 'tool_result', name: 'submit_summary', success: true},
            {seq: 6, kind: 'finished', summary: '压缩后的内容'},
        ]};
    };
    await act(async () => root.render(React.createElement(React.Fragment, null,
        React.createElement(Host), React.createElement(Inline, {
            conversationId: 'chat-1', content: JSON.stringify({runId: 'run-1', state: 'running'}),
        }))));
    assert.equal(reads.length, 0);
    await act(async () => document.querySelector('button').click());
    await act(async () => {await reconnected;});
    assert.deepEqual(reads.map(item => [item.url, item.params.after]), [
        ['/runs/run-1', 0], ['/runs/run-1', 3], ['/runs/run-1', 3],
    ]);
    assert.equal(document.querySelector('img'), null);
    assert.match(document.body.textContent, /自动 → 深度/);
    assert.match(document.body.textContent, /优先保留最近上下文.*窗口上限 700.*原始输入 900.*实际输入 650.*裁剪 250 Tokens/s);
    assert.equal(document.body.textContent.match(/仅使用目标末尾生成摘要/g).length, 1);
    assert.match(document.body.textContent, /<img src=x>.*submit_summary/s);
    assert.match(document.body.textContent, /已提交.*压缩后的内容/s);
    assert.equal(JSON.parse(document.querySelector('pre').textContent).summary, 'ok');
    await act(async () => [...document.querySelectorAll('button')].find(b => b.textContent === '全部压缩记录').click());
    assert.equal(reads[2].signal.aborted, true);
    assert.equal(reads[3].params.conversationId, 'chat-1');
    await act(async () => changeBackend());
    assert.equal(reads[3].signal.aborted, true);
    assert.doesNotMatch(document.body.textContent, /压缩记录/);
});

test('mobile edit follows the keyboard even when only visualViewport changes; blur restores full chat height', t => {
    const dom = new JSDOM('<main data-chat-page-root><header></header><div data-chat-composer><textarea></textarea></div></main>');
    globalThis.window = dom.window;
    globalThis.document = dom.window.document;
    let frame;
    globalThis.requestAnimationFrame = cb => { frame = cb; return 1; };
    globalThis.cancelAnimationFrame = () => { frame = null; };
    const viewport = Object.assign(new window.EventTarget(), {height: 750, offsetTop: 0});
    window.visualViewport = viewport;
    const chat = document.querySelector('main');
    const input = document.querySelector('textarea');
    const controls = document.querySelector('[data-chat-composer]');
    chat.getBoundingClientRect = () => ({top: 40});
    document.querySelector('header').getBoundingClientRect = () => ({height: 56});
    controls.getBoundingClientRect = () => ({height: 400});
    input.getBoundingClientRect = () => ({height: 300});
    let limit;
    const stop = watchComposerViewport(input, height => {limit = height;});
    t.after(() => { stop(); dom.window.close(); });
    input.focus();
    frame();
    viewport.height = 280;
    viewport.offsetTop = 20;
    viewport.dispatchEvent(new window.Event('resize'));
    frame();
    assert.equal(chat.style.maxHeight, '260px');
    assert.equal(limit, 104);
    input.blur();
    frame();
    assert.equal(chat.style.maxHeight, '');
    assert.equal(limit, Infinity);
});
