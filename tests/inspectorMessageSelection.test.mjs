import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {build, transformSync} from 'esbuild';
import {JSDOM} from 'jsdom';
import React, {act} from 'react';
import {createRoot} from 'react-dom/client';
import {watchCompactionJob} from '../src/features/chat/page/utils/compactionJob.js';
import {levels, openCompactionRuns} from '../src/features/chat/context/compactionRuns.js';

await build({
    stdin: {contents: `export {Checkbox} from './src/components/ui/checkbox.tsx';
        export {default as MessageSummaryItem} from './src/features/chat/page/components/MessageSummaryItem.jsx';`, resolveDir: process.cwd()},
    outfile: 'temp/inspector-selection-components.cjs', bundle: true, packages: 'external',
    platform: 'node', format: 'cjs', jsx: 'automatic', alias: {'@': `${process.cwd()}/src`},
});

const source = fs.readFileSync(new URL('../src/features/chat/page/components/InspectorMessageBrowser.jsx', import.meta.url), 'utf8')
    .replace(/^import .+;\r?\n/gm, '').replace('export default function', 'function');
const dialogSource = fs.readFileSync(new URL('../src/features/chat/ui/message/components/MessageCompactionDialog.jsx', import.meta.url), 'utf8')
    .replace(/^import .+;\r?\n/gm, '').replace('export default function', 'function');
const code = transformSync(`
const React = require('react');
const {useEffect, useId, useMemo, useRef, useState} = React;
const Button = ({children, variant, size, ...props}) => <button {...props}>{children}</button>;
const EyeOff = () => null, Loader2 = () => null, Undo2 = () => null, Maximize2 = () => null, Minimize2 = () => null;
const Dialog = ({open, children}) => open ? <section role="dialog">{children}</section> : null;
const DialogContent = ({children}) => <div>{children}</div>;
const DialogHeader = ({children}) => <header>{children}</header>;
const DialogFooter = ({children}) => <footer>{children}</footer>;
const DialogTitle = ({children}) => <h2>{children}</h2>;
const DialogDescription = ({children}) => <p>{children}</p>;
const Textarea = ({onChange, ...props}) => <textarea {...props} onInput={onChange}/>;
const Input = ({onChange, ...props}) => <input {...props} onInput={onChange}/>;
const Select = ({value, onValueChange, disabled, children}) =>
    <select disabled={disabled} value={value} onChange={event => onValueChange(event.target.value)}>{children}</select>;
const SelectTrigger = () => null, SelectValue = () => null, SelectContent = ({children}) => children;
const SelectItem = props => <option {...props}/>;
const Virtuoso = React.forwardRef(({data, itemContent}, _ref) => <div>{data.map((item, index) => <div key={item.messageId}>{itemContent(index, item)}</div>)}</div>);
const {Checkbox, MessageSummaryItem} = require('../temp/inspector-selection-components.cjs');
const useConversationMutationGuard = () => fixture.freeze;
const apiEndpoint = {CHAT_COMPACTION_RUNS_ENDPOINT: '/chat/compaction-runs'};
const apiClient = {
    post: (...args) => {fixture.calls.push(args); return fixture.post(...args)},
    get: (...args) => {fixture.reads.push(args); return fixture.get(...args)},
};
const emitEvent = value => fixture.events.push(value);
const toast = {success: value => fixture.successes.push(value), error: value => fixture.errors.push(value)};
${dialogSource}
${source}
exports.Component = InspectorMessageBrowser;
`, {loader: 'jsx', format: 'cjs', jsx: 'automatic'}).code;

async function setup(t) {
    const dom = new JSDOM('<div id="root"></div>', {url: 'http://localhost', pretendToBeVisual: true});
    const keys = ['window', 'document', 'navigator', 'HTMLElement', 'HTMLInputElement', 'Event', 'Node', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
    const saved = new Map(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
    for (const key of keys) Object.defineProperty(globalThis, key, {configurable: true, value: key === 'IS_REACT_ACT_ENVIRONMENT'
        ? true : key.endsWith('AnimationFrame') || key === 'getComputedStyle' ? dom.window[key].bind(dom.window) : dom.window[key]});
    const fixture = {calls: [], reads: [], events: [], errors: [], successes: [], freeze: {blocked: false, canMutate: () => !fixture.freeze.blocked},
        post: async () => ({contextRevision: 3, messageStates: {}})};
    const context = {require: createRequire(import.meta.url), exports: {}, fixture,
        requestAnimationFrame: globalThis.requestAnimationFrame, cancelAnimationFrame: globalThis.cancelAnimationFrame,
        AbortController, watchCompactionJob, levels, openCompactionRuns};
    vm.runInNewContext(code, context);
    const Component = context.exports.Component;
    const root = createRoot(document.getElementById('root'));
    let props = {section: {conversationId: 'owned', orderFingerprint: 'chain', items: ['a', 'b', 'c', 'd'].map(messageId => ({
        messageId, role: 'user', preview: `正文 ${messageId}`, readonly: messageId === 'b',
    }))}, onJump: id => fixture.jumped = id};
    const render = async patch => {
        props = {...props, ...patch};
        await act(async () => root.render(React.createElement(Component, {...props, key: props.section.conversationId})));
    };
    const click = async (element, options = {}) => {
        assert.ok(element);
        await act(async () => element.dispatchEvent(new dom.window.MouseEvent('click', {bubbles: true, ...options})));
    };
    const checkbox = id => document.querySelector(`[role="checkbox"][aria-label="选择消息 ${id}"]`);
    const button = label => [...document.querySelectorAll('button')].find(element => element.textContent === label);
    t.after(async () => {
        await act(async () => root.unmount());
        dom.window.close();
        for (const [key, descriptor] of saved) descriptor ? Object.defineProperty(globalThis, key, descriptor) : delete globalThis[key];
    });
    await render();
    return {fixture, render, click, checkbox, button, get props() {return props;}};
}

test('Shift selects an inclusive range while skipping unfinished messages and submits stable IDs', async t => {
    const ui = await setup(t);
    await ui.click(ui.checkbox('a'));
    await ui.click(ui.checkbox('d'), {shiftKey: true});
    assert.equal(ui.checkbox('a').getAttribute('data-state'), 'checked');
    assert.equal(ui.checkbox('b').disabled, true);
    assert.equal(ui.checkbox('b').getAttribute('data-state'), 'unchecked');
    assert.equal(ui.checkbox('c').getAttribute('data-state'), 'checked');
    assert.equal(ui.checkbox('d').getAttribute('data-state'), 'checked');
    assert.equal(ui.checkbox('a').getAttribute('data-slot'), 'checkbox');
    await ui.click(ui.button('忽略所选'));
    const [endpoint, payload] = ui.fixture.calls[0];
    assert.equal(endpoint, '/chat/conversations/owned/context');
    assert.deepEqual(JSON.parse(JSON.stringify(payload)), {action: 'forget', messageIds: ['a', 'c', 'd'], orderFingerprint: 'chain'});
    assert.equal(ui.fixture.events[0].conversationId, 'owned');
    assert.equal(ui.fixture.events[0].event, 'context.state.changed');
    assert.equal(ui.fixture.events[0].localOnly, true);
    assert.equal(ui.checkbox('a').getAttribute('data-state'), 'unchecked');
    assert.match(document.body.textContent, /忽略会将消息原文和附件排除出模型上下文/);
    assert.match(document.body.textContent, /压缩会用摘要替代原文/);
});

test('batch restoration uses restore action and jump remains available on the summary', async t => {
    const ui = await setup(t);
    await ui.click(ui.checkbox('c'));
    await ui.click(ui.button('取消所选忽略'));
    assert.equal(ui.fixture.calls[0][1].action, 'restore');
    await ui.click([...document.querySelectorAll('button')].find(element => element.textContent.includes('正文 a')));
    assert.equal(ui.fixture.jumped, 'a');
});

test('failed updates keep the selection and expose the server error without reporting success', async t => {
    const ui = await setup(t);
    ui.fixture.post = async () => {throw new Error('消息链已变化，请重新选择');};
    await ui.click(ui.checkbox('a'));
    await ui.click(ui.button('忽略所选'));
    assert.equal(ui.checkbox('a').getAttribute('data-state'), 'checked');
    assert.match(document.querySelector('[role="alert"]').textContent, /消息链已变化/);
    assert.equal(ui.fixture.events.length, 0);
    assert.equal(ui.fixture.successes.length, 0);
});

test('branch changes prune missing selections and a new conversation aborts the pending update', async t => {
    const ui = await setup(t);
    await ui.click(ui.checkbox('a'));
    await ui.click(ui.checkbox('d'));
    await ui.render({section: {...ui.props.section, items: ui.props.section.items.slice(0, 3)}});
    assert.match(document.body.textContent, /已选 1 条/);
    let resolve;
    ui.fixture.post = () => new Promise(done => resolve = done);
    await ui.click(ui.button('忽略所选'));
    const signal = ui.fixture.calls[0][2].signal;
    assert.equal(ui.button('忽略所选').disabled, true);
    await ui.render({section: {...ui.props.section, conversationId: 'new'}});
    assert.equal(signal.aborted, true);
    await act(async () => resolve({contextRevision: 4}));
    assert.equal(ui.fixture.events.length, 0);
    assert.match(document.body.textContent, /已选 0 条/);
});

test('frozen conversations disable selection and mutation controls', async t => {
    const ui = await setup(t);
    ui.fixture.freeze.blocked = true;
    await ui.render();
    assert.equal(ui.checkbox('a').disabled, true);
    assert.equal(ui.button('全选').disabled, true);
    assert.equal(ui.button('忽略所选').disabled, true);
    assert.equal(ui.fixture.calls.length, 0);
});

test('selected compactions have a dedicated action and each state has an identifiable icon', async t => {
    const ui = await setup(t);
    await ui.render({section: {...ui.props.section, items: ui.props.section.items.map(item => ({...item,
        contextState: item.messageId === 'a' ? {forgotten: true, compactions: [{artifactId: 'summary'}]} : {},
    }))}});
    assert.ok(document.querySelector('svg[aria-label="已忽略"]'));
    assert.ok(document.querySelector('svg[aria-label="已压缩"]'));
    await ui.click(ui.checkbox('a'));
    await ui.click(ui.button('取消所选压缩'));
    assert.deepEqual(JSON.parse(JSON.stringify(ui.fixture.calls[0][1])), {
        action: 'restore_compactions', messageIds: ['a'], orderFingerprint: 'chain',
    });
    assert.equal(ui.fixture.successes[0], '已取消所选消息的压缩');
});

test('compression submits only chosen messages and their instruction; reports completion after worker poll', {timeout: 8000}, async t => {
    const ui = await setup(t);
    await ui.click(ui.checkbox('a'));
    await ui.click(ui.checkbox('d'));
    await ui.click(ui.button('压缩所选'));
    assert.match(document.querySelector('[role="dialog"] h2').textContent, /压缩所选的 2 条消息/);
    assert.equal(ui.fixture.calls.length, 0);
    const level = document.querySelector('select');
    assert.equal(level.value, 'inherit');
    await act(async () => {
        level.value = 'deep';
        level.dispatchEvent(new Event('change', {bubbles: true}));
    });
    const editor = document.querySelector('textarea');
    await act(async () => {
        editor.value = ' 保留决定和时间 ';
        editor.dispatchEvent(new Event('input', {bubbles: true}));
    });
    ui.fixture.post = async () => ({jobId: 'compress-1', status: 'compressing'});
    let notifyPoll;
    const polled = new Promise(resolve => {notifyPoll = resolve;});
    ui.fixture.get = async () => {
        notifyPoll();
        return {jobId: 'compress-1', status: 'completed', result: {contextRevision: 5, messageStates: {
            a: {compactions: [{artifactId: 'one'}]}, d: {compactions: [{artifactId: 'two'}]},
        }}};
    };
    await ui.click(ui.button('开始压缩'));
    assert.equal(ui.button('正在压缩…').disabled, true);
    const [endpoint, payload] = ui.fixture.calls[0];
    assert.equal(endpoint, '/chat/conversations/owned/context');
    assert.deepEqual(JSON.parse(JSON.stringify(payload)), {
        action: 'compress', messageIds: ['a', 'd'], orderFingerprint: 'chain', instruction: '保留决定和时间', level: 'deep',
    });
    assert.equal(ui.fixture.events[0].payload.value.status, 'compressing');
    await ui.click(ui.button('后台运行'));
    assert.equal(document.querySelector('[role="dialog"]'), null);
    assert.equal(ui.fixture.calls[0][2].signal.aborted, false, 'minimizing keeps the accepted job active');
    await act(async () => {await polled;});
    assert.equal(ui.fixture.reads[0][0], endpoint);
    assert.equal(ui.fixture.reads[0][1].params.jobId, 'compress-1');
    assert.deepEqual(ui.fixture.events.map(event => event.event), [
        'context.compaction_state.changed', 'context.compaction_state.changed', 'context.state.changed',
    ]);
    assert.equal(ui.fixture.events[2].payload.contextRevision, 5);
    assert.equal(ui.fixture.successes[0], '已压缩 2 条消息');
    assert.equal(document.querySelector('[role="dialog"]'), null);
    assert.equal(ui.checkbox('d').getAttribute('data-state'), 'unchecked');
});

test('advanced input window validates recent tokens, ignores hidden values and resets on reopening', async t => {
    const ui = await setup(t);
    ui.fixture.post = async () => ({jobId: 'job', status: 'completed', result: {contextRevision: 5, messageStates: {}}});
    await ui.click(ui.checkbox('a'));
    await ui.click(ui.button('压缩所选'));
    const mode = () => document.querySelector('details select');
    const select = async value => act(async () => {
        mode().value = value;
        mode().dispatchEvent(new Event('change', {bubbles: true}));
    });
    const change = async value => act(async () => {
        const input = document.querySelector('details input');
        input.value = value;
        input.dispatchEvent(new Event('input', {bubbles: true}));
    });
    await select('recent');
    await change('4000001');
    assert.equal(ui.button('开始压缩').disabled, true);
    await change('8192');
    await ui.click(ui.button('开始压缩'));
    assert.equal(ui.fixture.calls[0][1].recentTokens, 8192);
    assert.equal(ui.fixture.calls[0][1].windowMode, 'recent');
    await ui.click(ui.checkbox('a'));
    await ui.click(ui.button('压缩所选'));
    assert.equal(mode().value, 'inherit');
    await select('recent');
    assert.equal(document.querySelector('details input').value, '');
    await change('-1');
    await select('force');
    assert.equal(document.querySelector('details input'), null);
    await ui.click(ui.button('开始压缩'));
    assert.equal(ui.fixture.calls[1][1].windowMode, 'force');
    assert.equal('recentTokens' in ui.fixture.calls[1][1], false);
});

test('batch compression lazily validates the selected summary model parameters, including zero', async t => {
    const ui = await setup(t);
    ui.fixture.get = async () => ({
        modelName: 'Summary', thinking: [{id: 'none', name: '关闭'}, {id: 'high', name: '高'}],
        defaultThinking: 'high', defaultRecall: true, parameters: {
            temperature: {title: '温度', type: 'number', minimum: 0, maximum: 2, multipleOf: 0.01},
            top_p: {title: 'Top P', type: 'number', minimum: 0, maximum: 1},
            max_tokens: {title: '最大输出 Token', type: 'integer', minimum: 1},
        },
    });
    ui.fixture.post = async () => ({jobId: 'job', status: 'completed', result: {contextRevision: 5, messageStates: {}}});
    await ui.click(ui.checkbox('a'));
    await ui.click(ui.checkbox('d'));
    await ui.click(ui.button('压缩所选'));
    assert.equal(ui.fixture.reads.length, 0);
    const details = document.querySelector('details');
    const expand = () => act(async () => {
        details.open = true;
        details.dispatchEvent(new Event('toggle'));
    });
    await expand();
    assert.equal(ui.fixture.reads[0][0], '/chat/compaction-runs/options');
    assert.equal(ui.fixture.reads[0][1].params.conversationId, 'owned');
    assert.match(details.textContent, /压缩模型 · Summary.*思考强度.*跟随会话 · 高.*跟随会话 · 允许.*context_recall/s);
    const [, thinking, recall] = details.querySelectorAll('select');
    const change = (control, value) => act(async () => {
        const field = typeof control === 'string' ? details.querySelector('input[name="' + control + '"]') : control;
        field.value = value;
        field.dispatchEvent(new Event(field.tagName === 'INPUT' ? 'input' : 'change', {bubbles: true}));
    });
    await change(thinking, 'none');
    await change(recall, 'deny');
    for (const [field, value] of [['temperature', '2.1'], ['temperature', '0.005'], ['max_tokens', '3.5'], ['max_tokens', '0']]) {
        await change(field, value);
        assert.equal(ui.button('开始压缩').disabled, true);
        await change(field, '');
        assert.equal(ui.button('开始压缩').disabled, false);
    }
    await change('temperature', '0');
    await change('max_tokens', '4096');
    details.open = false;
    await expand();
    assert.equal(ui.fixture.reads.length, 1);
    await ui.click(ui.button('开始压缩'));
    assert.deepEqual(JSON.parse(JSON.stringify(ui.fixture.calls[0][1])), {
        action: 'compress', messageIds: ['a', 'd'], orderFingerprint: 'chain', instruction: '',
        thinking: 'none', allowRecall: false, parameters: {temperature: 0, max_tokens: 4096},
    });
});

test('compression refuses a stale selection and disallows protected messages', async t => {
    const ui = await setup(t);
    await ui.click(ui.checkbox('a'));
    await ui.click(ui.checkbox('d'));
    await ui.click(ui.button('压缩所选'));
    await ui.render({section: {...ui.props.section, orderFingerprint: 'new-chain'}});
    assert.equal(ui.button('开始压缩').disabled, true);
    assert.match(document.querySelector('[role="dialog"] [role="alert"]').textContent, /消息链已变化/);
    await ui.click(ui.button('取消'));

    await ui.render({section: {...ui.props.section, items: ui.props.section.items.map(item =>
        item.messageId === 'a' ? {...item, messageConfig: {compressible: false, revision: 3}} : item)}});
    assert.ok(document.querySelector('svg[aria-label="不可压缩"]'));
    assert.equal(ui.button('压缩所选').disabled, true);
    assert.equal(ui.button('忽略所选').disabled, false);
    assert.equal(ui.fixture.calls.length, 0);
    await ui.click(ui.checkbox('a'));
    assert.equal(ui.button('压缩所选').disabled, false);
    await ui.click(ui.button('压缩所选'));
    await ui.render({section: {...ui.props.section, conversationId: 'another-chat'}});
    assert.equal(document.querySelector('[role="dialog"]'), null);
    assert.match(document.body.textContent, /已选 0 条/);
    assert.equal(ui.button('压缩所选').disabled, true);
    assert.equal(ui.fixture.calls.length, 0);
});
