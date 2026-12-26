import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React, {act, useState} from 'react';
import {createRoot} from 'react-dom/client';

const translations = JSON.parse(fs.readFileSync('src/assets/locales/zh.json', 'utf8'));
const realComponents = new Set(['MessageItem.jsx', 'MessageActions.jsx', 'MessageTools.jsx', 'MessagePaginator.jsx', 'MessageSettingsMenu.jsx', 'MessageCompactionDialog.jsx', 'MessageBadges.jsx', 'ToolContextActions.jsx', 'IgnoredContextIndicator.jsx', 'ContextStateIndicator.jsx', 'MessageContextBadges.jsx', 'ConversationFreezeContext.jsx']);
realComponents.add('ContextUsageRing.jsx');
await build({
    stdin: {contents: `export {default} from './src/features/chat/ui/message/components/MessageItem.jsx';
        export {default as ToolContextActions} from './src/features/chat/ui/message/components/ToolContextActions.jsx';
        export {HistoryCompactionDialog} from './src/features/chat/context/ContextUsageRing.jsx';
        export {openHistoryCompaction} from './src/features/chat/context/compactionRuns.js';
        export {useExecutionStore} from './src/features/execution/useExecutionStore.js';`, resolveDir: process.cwd()},
    outfile: 'temp/message-settings-react-test.mjs',
    bundle: true, packages: 'external', platform: 'node', format: 'esm', jsx: 'automatic',
    plugins: [{name: 'message-settings-fixtures', setup(builder) {
        builder.onResolve({filter: /^react(?:-dom)?(?:\/|$)/}, ({path}) => ({path, external: true}));
        builder.onResolve({filter: /^(?:@\/|react-i18next$|sonner$)/}, ({path}) => ({path, namespace: 'fixture'}));
        builder.onResolve({filter: /\.jsx$/}, ({path}) => {
            if (!realComponents.has(path.split(/[\\/]/).at(-1))) return {path, namespace: 'fixture'};
        });
        builder.onResolve({filter: /(?:messageActions|speechContent)\.js$/}, ({path}) => ({path, namespace: 'fixture'}));
        builder.onResolve({filter: /AttachmentShowcase$/}, ({path}) => ({path, namespace: 'fixture'}));
        builder.onLoad({filter: /.*/, namespace: 'fixture'}, ({path}) => {
            let contents;
            if (path === '@/lib/apiClient.js') contents = 'export default {get:(...args)=>globalThis.__messageSettings.api.get(...args),patch:(...args)=>globalThis.__messageSettings.api.patch(...args),post:(...args)=>globalThis.__messageSettings.api.post(...args)}';
            else if (path.endsWith('/compactionRuns.js')) contents = fs.readFileSync('src/features/chat/context/compactionRuns.js', 'utf8');
            else if (path === '@/config.js') contents = 'export const apiEndpoint={CHAT_MESSAGES_ENDPOINT:"/chat/messages",CHAT_MESSAGE_CONFIG_ENDPOINT:"/chat/message-config",CHAT_COMPACTION_RUNS_ENDPOINT:"/chat/compaction-runs"}';
            else if (path === '@/context/useEventStore.jsx') contents = 'export const onEvent=()=>{},emitEvent=envelope=>{globalThis.__messageSettings.events.push(envelope);globalThis.__messageSettings.apply?.(envelope);return{then:()=>Promise.resolve()}}';
            else if (path === 'react-i18next') contents = 'export const useTranslation=()=>({t:(key,args)=>globalThis.__messageSettings.t(key,args)})';
            else if (path === 'sonner') contents = 'export const toast={success:(...args)=>globalThis.__messageSettings.toasts.push(args),error:(...args)=>globalThis.__messageSettings.toasts.push(args)}';
            else if (path === '@/lib/tools.jsx') contents = 'export const useIsMobile=()=>Boolean(globalThis.__messageSettings.mobile)';
            else if (path === '@/lib/virtualUrl.js') contents = 'export const resolveResourceUrl=value=>value';
            else if (path === '@/context/userContext.jsx') contents = 'export const useUserStore=selector=>selector({user:{}})';
            else if (path === '@/components/modal/universalModal.js') contents = 'export const openRemoteUniversalModal=()=>{}';
            else if (path === '@/features/chat/attachmentVision.js') contents = 'export const normalizeAttachmentList=value=>Array.isArray(value)?value:[]';
            else if (path === '@/components/message/messageOriginModel.js') contents = 'export const messageAutomationOrigin=()=>null';
            else if (path.endsWith('messageActions.js')) contents = 'export const handleMessageAction=(...args)=>globalThis.__messageSettings.actions.push(args)';
            else if (path.endsWith('speechContent.js')) contents = 'export const canSpeakMessage=()=>false';
            else if (path.endsWith('/tooltip')) contents = 'import{createContext,useContext,useState,cloneElement}from"react";import{createPortal}from"react-dom";const C=createContext({});export const Tooltip=({children,open,onOpenChange})=>{const[state,setState]=useState(false);return <C.Provider value={{open:open??state,setOpen:onOpenChange||setState}}>{children}</C.Provider>};export const TooltipTrigger=({children})=>{const c=useContext(C);return cloneElement(children,{onMouseEnter:event=>{children.props.onMouseEnter?.(event);c.setOpen(true)},onMouseLeave:event=>{children.props.onMouseLeave?.(event);c.setOpen(false)},onFocus:event=>{children.props.onFocus?.(event);c.setOpen(true)},onBlur:event=>{children.props.onBlur?.(event);c.setOpen(false)}})};export const TooltipContent=({children})=>useContext(C).open?createPortal(<div role="tooltip">{children}</div>,document.body):null';
            else if (path.endsWith('/popover')) contents = 'import{createContext,useContext,useState,cloneElement}from"react";import{createPortal}from"react-dom";const C=createContext({});export const Popover=({children,open,onOpenChange})=>{const[state,setState]=useState(false);return <C.Provider value={{open:open??state,setOpen:onOpenChange||setState}}>{children}</C.Provider>};export const PopoverTrigger=({children,asChild,...props})=>{const c=useContext(C);return cloneElement(children,{...props,onClick:event=>{children.props.onClick?.(event);props.onClick?.(event);if(!event.defaultPrevented)c.setOpen(!c.open)}})};export const PopoverContent=({children})=>useContext(C).open?createPortal(<section role="dialog" data-test-popover="true">{children}</section>,document.body):null';
            else if (path.endsWith('/avatar')) contents = 'export const Avatar=({children})=><span>{children}</span>;export const AvatarFallback=Avatar;export const AvatarImage=()=>null';
            else if (path.endsWith('/button')) contents = 'export const Button=({children,variant,size,...props})=><button {...props}>{children}</button>';
            else if (path.endsWith('/textarea')) contents = 'export const Textarea=({onChange,...props})=><textarea {...props} onInput={onChange}/>';
            else if (path.endsWith('/input')) contents = 'export const Input=({onChange,...props})=><input {...props} onInput={onChange}/>';
            else if (path.endsWith('/select')) contents = `
                export const Select=({value,onValueChange,disabled,children})=><select disabled={disabled} value={value} onChange={event=>onValueChange(event.target.value)}>{children}</select>;
                export const SelectTrigger=()=>null, SelectValue=()=>null, SelectContent=({children})=>children, SelectItem=props=><option {...props}/>;`;
            else if (path.endsWith('/dialog')) contents = 'import{createContext,useContext}from"react";import{createPortal}from"react-dom";const C=createContext({});export const Dialog=({children,open,onOpenChange})=><C.Provider value={{open,onOpenChange}}>{children}</C.Provider>;export const DialogContent=({children,...props})=>useContext(C).open?createPortal(<section role="dialog" {...props}>{children}</section>,document.body):null;export const DialogHeader=({children})=><header>{children}</header>;export const DialogFooter=({children})=><footer>{children}</footer>;export const DialogTitle=({children})=><h2>{children}</h2>;export const DialogDescription=({children})=><p>{children}</p>';
            else if (path.endsWith('/badge')) contents = 'import{cloneElement}from"react";export const Badge=({children,asChild,variant,className,...props})=>{if(!asChild)return <span data-slot="badge" className={className} {...props}>{children}</span>;const merged={...props,"data-slot":"badge",className:[className,children.props.className].filter(Boolean).join(" ")};for(const key of Object.keys(props)){if(/^on[A-Z]/.test(key)&&typeof props[key]==="function"&&typeof children.props[key]==="function")merged[key]=event=>{children.props[key](event);props[key](event)}}return cloneElement(children,merged)}';
            else if (path.endsWith('/dropdown-menu')) contents = 'import{createContext,useContext,cloneElement}from"react";import{createPortal}from"react-dom";const C=createContext({});export const DropdownMenu=({children,...props})=><C.Provider value={props}>{children}</C.Provider>;export const DropdownMenuTrigger=({children})=>{const c=useContext(C);return cloneElement(children,{onClick:event=>{children.props.onClick?.(event);if(!children.props.disabled)c.onOpenChange(!c.open)}})};export const DropdownMenuContent=({children,side,align,sideOffset,collisionPadding,onCloseAutoFocus,...props})=>useContext(C).open?createPortal(<section role="menu" {...props}>{children}</section>,document.body):null;export const DropdownMenuItem=({children,onSelect,...props})=><button role="menuitem" {...props} onClick={event=>onSelect?.(event)}>{children}</button>;export const DropdownMenuLabel=({children})=><header>{children}</header>;export const DropdownMenuSeparator=()=>null';
            else if (path.endsWith('TextOnlyMessageContent.jsx')) contents = 'export default ({msg})=><p>{msg.content}</p>';
            else if (path.endsWith('LeftAvatarName.jsx')) contents = 'export default ({msg,children})=><span data-test-message-identity="true">{msg.name}{children}</span>';
            else if (path.endsWith('TooltipInfo.jsx')) contents = 'export default ({tip})=>tip?<span data-test-message-info="true">消息详情</span>:null';
            else contents = 'export default ()=>null';
            return {loader: 'jsx', contents};
        });
    }}],
});

const definition = {key: 'compressible', type: 'boolean', label: '允许压缩', enableLabel: '允许压缩', disableLabel: '设置不可压缩', protectedLabel: '不可压缩', default: true, help: '由后端提供的保留策略说明'};
const catalog = {items: [definition]};
const protectedBadge = {id: 'context.protected', label: '不可压缩', icon: 'shield-check', tone: 'warning', order: 100};
const protectedSelector = '[data-message-badge="context.protected"]';
const serverConfig = (compressible, extra = {}) => ({compressible, canConfigure: true, revision: 1, badges: compressible ? [] : [protectedBadge], ...extra});
const baseMessage = (patch = {}) => ({position: 'right', name: '用户', content: '请始终遵循这条要求', messages: [], prevMessage: 'previous', nextMessage: null, ...patch});
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return {promise, resolve, reject}; };
let moduleId = 0;

async function setup(t, api = {}, initial = {}) {
    const dom = new JSDOM('<div id="root"></div>', {url: 'http://localhost/chat/chat-one', pretendToBeVisual: true});
    const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'Event', 'MouseEvent', 'requestAnimationFrame', 'cancelAnimationFrame'];
    const saved = new Map(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
    for (const key of keys) Object.defineProperty(globalThis, key, {configurable: true, value: dom.window[key]});
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const fixture = {
        gets: [], patches: [], posts: [], events: [], toasts: [], actions: [], mobile: false,
        t: (key, args) => key.split('.').reduce((object, part) => object?.[part], translations) || args?.defaultValue || key,
        api: {
            get: async (...args) => { fixture.gets.push(args); return api.get ? api.get(...args) : catalog; },
            patch: async (...args) => { fixture.patches.push(args); return api.patch ? api.patch(...args) : {messageId: 'message-one', messageConfig: serverConfig(args[1].compressible), restoredArtifactIds: []}; },
            post: async (...args) => { fixture.posts.push(args); return api.post ? api.post(...args) : {contextRevision: 4, messageStates: {'message-one': {forgotten: true}}}; },
        },
    };
    globalThis.__messageSettings = fixture;
    const {default: MessageItem, ToolContextActions, useExecutionStore, HistoryCompactionDialog, openHistoryCompaction} =
        await import(`../temp/message-settings-react-test.mjs?test=${++moduleId}`);
    const container = document.getElementById('root'), root = createRoot(container);
    function Harness({msgId = 'message-one', conversationId = 'chat-one', message = baseMessage(), additional = [], relatedMessages = {}}) {
        const [patches, setPatches] = useState({});
        fixture.apply = envelope => {
            if (envelope.conversationId !== conversationId) return;
            if (envelope.event === 'message.updated') setPatches(previous => ({...previous, [envelope.payload.messageId]: {messageConfig: envelope.payload.messageConfig}}));
            if (envelope.event === 'context.state.changed') setPatches(previous => ({...previous,
                ...Object.fromEntries(Object.entries(envelope.payload.messageStates || {}).map(([id, state]) => [id, {...previous[id], contextState: state}]))}));
        };
        return [
            {msgId, message},
            ...additional,
        ].map(item => React.createElement(MessageItem, {
            key: item.msgId, msgId: item.msgId, conversationId,
            msg: patches[item.msgId] ? {...item.message, ...patches[item.msgId]} : item.message,
            messages: {...relatedMessages, [item.msgId]: item.message}, leavingMessages: new Set(), t: fixture.t,
        }));
    }
    let props = {message: baseMessage(initial)};
    const render = patch => act(async () => { props = {...props, ...patch}; root.render(React.createElement(Harness, props)); await new Promise(resolve => setTimeout(resolve, 10)); });
    const button = label => [...document.querySelectorAll('button')].find(item => item.textContent === label || item.getAttribute('aria-label') === label);
    const click = element => act(async () => { assert.ok(element, `button exists`); element.click(); await new Promise(resolve => setTimeout(resolve, 5)); });
    const open = async (id = 'message-one') => {
        const message = container.querySelector(`[data-message-id="${id}"]`);
        await act(async () => message.dispatchEvent(new dom.window.MouseEvent('mouseover', {bubbles: true, relatedTarget: document.body})));
        await click(message.querySelector('[aria-label="更多"]'));
    };
    t.after(async () => {
        await act(async () => root.unmount());
        dom.window.close();
        for (const [key, descriptor] of saved) descriptor ? Object.defineProperty(globalThis, key, descriptor) : delete globalThis[key];
        delete globalThis.__messageSettings;
        delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    });
    const renderTool = (props = {}) => act(async () => root.render(
        React.createElement(ToolContextActions, {conversationId: 'chat-one', messageId: 'message-one', toolCallId: 'tool-one', ...props})));

    const openHistory = async conversationId => {
        await act(async () => root.render(React.createElement(HistoryCompactionDialog, {conversationId})));
        await act(async () => openHistoryCompaction(conversationId));
    };
    return {container, dom, fixture, render, renderTool, openHistory, button, click, open, useExecutionStore};
}

test('resumed execution makes its original message readonly until the authoritative execution ends', async t => {
    const ui = await setup(t, {}, {position: 'left', readonly: false, allowRegenerate: true, allowFork: true, allowProgenerate: true});
    await ui.render({additional: [{msgId: 'other-message', message: baseMessage({prevMessage: null})}],
        relatedMessages: {previous: {messages: ['message-one', 'branch-two'], nextMessage: 'message-one'}}});
    const owner = () => ui.container.querySelector('[data-message-id="message-one"]');
    const actions = () => owner().querySelectorAll('[data-message-action-area] button');
    assert.ok(actions().length > 0);
    const branchLabel = ui.fixture.t('open_message_branch_selector');
    assert.ok(owner().querySelector(`[aria-label="${branchLabel}"]`));
    const paused = {conversationId: 'chat-one', executionId: 'execution', messageId: 'message-one',
        runId: 'old-run', active: false, status: 'cancelled', updatedAt: 10};
    await act(async () => ui.useExecutionStore.getState().upsertExecution(paused));
    await act(async () => ui.useExecutionStore.getState().upsertExecution({
        ...paused, runId: 'new-run', active: true, status: 'recovering', updatedAt: 20}));
    assert.equal(actions().length, 0, 'recovery locks actions before a new message snapshot arrives');
    assert.equal(owner().querySelector(`[aria-label="${branchLabel}"]`), null, 'branch switching is readonly too');
    assert.ok(ui.container.querySelector('[data-message-id="other-message"] [aria-label="更多"]'),
        'another message remains governed by its own permissions');
    await ui.render({message: baseMessage({position: 'left', readonly: false})});
    assert.equal(actions().length, 0, 'late readonly=false history cannot unlock a running message');
    await act(async () => ui.useExecutionStore.getState().upsertExecution(paused));
    assert.equal(actions().length, 0, 'an older execution snapshot cannot undo the resumed run');
    await act(async () => ui.useExecutionStore.getState().upsertExecution({
        ...paused, runId: 'new-run', active: false, status: 'completed', updatedAt: 30}));
    assert.ok(actions().length > 0, 'terminal execution restores the message capabilities');
    assert.ok(owner().querySelector(`[aria-label="${branchLabel}"]`));
});

test('server catalog controls message menu and protecting a message immediately patches it locally', async t => {
    const ui = await setup(t);
    await ui.render();
    assert.equal(ui.fixture.gets.length, 0, 'the catalog is lazy and never fetched once per message');
    await ui.open();
    assert.equal(ui.fixture.gets[0][0], '/chat/message-config');
    await ui.click(ui.button('设置不可压缩'));
    assert.deepEqual(ui.fixture.patches[0], ['/chat/messages/message-one/config', {conversationId: 'chat-one', compressible: false}]);
    assert.equal(ui.fixture.events[0].event, 'message.updated');
    assert.equal(ui.fixture.events[0].conversationId, 'chat-one');
    assert.equal(ui.fixture.events[0].localOnly, true);
    const protectionIcon = ui.container.querySelector(protectedSelector);
    assert.equal(protectionIcon.textContent.trim(), '不可压缩', 'the badge shows the complete protection label');
    assert.equal(protectionIcon.tagName, 'SPAN', 'the label is a status badge rather than an action button');
    assert.ok(protectionIcon.closest('[data-message-action-area]'), 'protection belongs to the message toolbar');
    assert.match(ui.fixture.toasts[0][1].description, /下一轮请求生效/);
    await ui.open();
    assert.equal(ui.fixture.gets.length, 1);
    await ui.click(ui.button('允许压缩'));
    assert.equal(ui.fixture.patches[1][1].compressible, true);
    assert.equal(ui.container.querySelector(protectedSelector), null);
});

test('the more menu offers compression and forgetting alongside message configuration', async t => {
    const ui = await setup(t, {post: async (_path, payload) => ({contextRevision: 4,
        messageStates: {'message-one': {forgotten: payload.action === 'forget'}}})});
    await ui.render({message: baseMessage({position: 'left', name: '模型'})});
    await ui.open();
    assert.ok(ui.button('压缩此消息'));
    assert.ok(ui.button('设置不可压缩'));
    await ui.click(ui.button('从上下文忘记'));
    assert.deepEqual(ui.fixture.posts[0].slice(0, 2), ['/chat/messages/message-one/context', {conversationId: 'chat-one', action: 'forget'}]);
    assert.equal(ui.fixture.events[0].event, 'context.state.changed');
    assert.equal(ui.fixture.events[0].localOnly, true);
    await ui.open();
    assert.equal(ui.button('压缩此消息').disabled, true);
    assert.ok(ui.container.querySelector('[data-context-state="ignored"]').closest('[data-test-message-identity]'), 'ignored status belongs beside the model indicators');
    await ui.click(ui.button('取消忽略'));
    assert.deepEqual(ui.fixture.posts[1][1], {conversationId: 'chat-one', action: 'restore'});
    assert.equal(ui.container.querySelector('[data-context-state="ignored"]'), null);
    await ui.open();
    assert.ok(ui.button('从上下文忘记'));
});

test('ignored user messages show one status beside their action buttons, including readonly messages', async t => {
    const ui = await setup(t);
    for (const readonly of [false, true]) {
        await ui.render({message: baseMessage({readonly, contextState: {forgotten: true}})});
        const indicators = ui.container.querySelectorAll('[data-context-state="ignored"]');
        assert.equal(indicators.length, 1);
        assert.ok(indicators[0].closest('[data-message-action-area]'));
        assert.match(indicators[0].parentElement.className, /items-center/);
    }
});

test('ignored user indicators follow the toolbar visibility and share its vertical alignment', async t => {
    const ui = await setup(t, {}, {contextState: {forgotten: true}});
    await ui.render();
    const message = ui.container.querySelector('[data-message-id]');
    const indicator = message.querySelector('[data-context-state="ignored"]');
    const tools = indicator.closest('[data-message-tools]');
    assert.ok(tools);
    assert.match(tools.className, /items-center/);
    assert.match(tools.className, /opacity-0.*invisible.*pointer-events-none/);
    await act(async () => message.dispatchEvent(new ui.dom.window.MouseEvent('mouseover', {bubbles: true, relatedTarget: document.body})));
    assert.match(tools.className, /opacity-100.*visible.*pointer-events-auto/);
    await act(async () => message.dispatchEvent(new ui.dom.window.MouseEvent('mouseout', {bubbles: true, relatedTarget: document.body})));
    assert.match(tools.className, /opacity-0.*invisible/);
});

test('tool ignores and compaction each retain an explicit restore action', async t => {
    const ui = await setup(t);
    await ui.renderTool({status: {status: 'forgotten'}});
    assert.ok(ui.button('恢复'));
    await ui.renderTool({status: {status: 'compacted'}});
    assert.ok(ui.button('恢复'));
});

test('compression polls only its accepted job and applies its result without reloading chat history', async t => {
    const ui = await setup(t, {
        post: async () => ({messageId: 'message-one', jobId: 'manual-job', status: 'compressing'}),
        get: async path => path === '/chat/message-config' ? catalog : ({jobId: 'manual-job', status: 'completed',
            result: {contextRevision: 8, messageStates: {'message-one': {compactions: [{artifactId: 'summary'}]}}}}),
    });
    await ui.render();
    await ui.open();
    await ui.click(ui.button('压缩此消息'));
    assert.equal(ui.fixture.posts.length, 0, 'the prompt dialog precedes submission');
    const level = document.querySelector('select');
    assert.equal(level.value, 'inherit');
    assert.deepEqual([...level.options].map(item => item.value), ['inherit', 'auto', 'light', 'standard', 'deep']);
    await act(async () => {
        level.value = 'standard';
        level.dispatchEvent(new ui.dom.window.Event('change', {bubbles: true}));
    });
    const input = document.querySelector('textarea');
    await act(async () => {
        Object.getOwnPropertyDescriptor(ui.dom.window.HTMLTextAreaElement.prototype, 'value').set.call(input, '保留日期和约定');
        input.dispatchEvent(new ui.dom.window.Event('input', {bubbles: true}));
    });
    await ui.click(ui.button('开始压缩'));
    assert.equal(ui.fixture.posts[0][1].instruction, '保留日期和约定');
    assert.equal(ui.fixture.posts[0][1].level, 'standard');
    assert.ok(ui.button('正在压缩…').disabled);
    const opened = [];
    window.addEventListener('cwm:open-compaction-runs', event => opened.push(event.detail));
    await ui.click(ui.button('查看进度'));
    assert.equal(document.querySelector('[role="dialog"]'), null);
    assert.deepEqual(opened, [{conversationId: 'chat-one', runId: 'manual-job'}]);
    assert.equal(ui.fixture.posts[0][2].signal.aborted, false, 'viewing progress keeps the accepted job active');
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 1570)); });
    assert.equal(ui.fixture.gets.length, 2);
    assert.deepEqual(ui.fixture.gets[1][1].params, {conversationId: 'chat-one', jobId: 'manual-job'});
    assert.deepEqual(ui.fixture.events.map(event => event.event), [
        'context.compaction_state.changed', 'context.compaction_state.changed', 'context.state.changed']);
    assert.equal(ui.fixture.events.at(-1).payload.contextRevision, 8);
    assert.equal(ui.fixture.toasts.at(-1)[0], '上下文已压缩');
});

test('manual compression requires text and submits a summary without AI instructions', async t => {
    const ui = await setup(t, {
        get: async path => path === '/chat/message-config' ? catalog : {
            modelName: '摘要', thinking: [{id: 'high', name: '高'}], parameters: {max_tokens: {type: 'integer', minimum: 1}},
        },
        post: async () => ({jobId: 'job', status: 'completed', result: {contextRevision: 8}}),
    });
    await ui.render();
    await ui.open();
    await ui.click(ui.button('压缩此消息'));
    await ui.click(document.querySelector('details summary'));
    const field = document.querySelector('[name="max_tokens"]');
    await act(async () => {
        field.value = '-50';
        field.dispatchEvent(new Event('input', {bubbles: true}));
    });
    assert.ok(ui.button('开始压缩').disabled);
    await ui.click(ui.button('手动填写'));
    assert.equal(document.querySelector('select'), null, 'handwritten summaries do not use model settings');
    assert.ok(ui.button('保存摘要').disabled);
    const input = document.querySelector('textarea');
    await act(async () => {
        Object.getOwnPropertyDescriptor(ui.dom.window.HTMLTextAreaElement.prototype, 'value').set.call(input, '保留这句话');
        input.dispatchEvent(new ui.dom.window.Event('input', {bubbles: true}));
    });
    await ui.click(ui.button('保存摘要'));
    assert.deepEqual(ui.fixture.posts[0][1], {conversationId: 'chat-one', action: 'compress', summary: '保留这句话'});
});

test('tool compression also accepts a prompt and cancelling the dialog sends no request', async t => {
    const ui = await setup(t, {post: async () => ({jobId: 'tool-job', status: 'completed', result: {contextRevision: 8}})});
    await ui.renderTool();
    await ui.click(ui.button('压缩'));
    assert.match(document.querySelector('[role="dialog"]').textContent, /压缩工具结果/);
    const level = document.querySelector('select');
    await act(async () => {
        level.value = 'light';
        level.dispatchEvent(new ui.dom.window.Event('change', {bubbles: true}));
    });
    await ui.click(ui.button('取消'));
    assert.equal(document.querySelector('[role="dialog"]'), null);
    assert.equal(ui.fixture.posts.length, 0);
    await ui.click(ui.button('压缩'));
    assert.equal(document.querySelector('select').value, 'inherit', 'a cancelled choice is not carried over');
    await ui.click(ui.button('开始压缩'));
    assert.deepEqual(ui.fixture.posts[0][1], {conversationId: 'chat-one', action: 'compress', toolCallId: 'tool-one', instruction: ''});
});

test('tool compaction can override a conversation level with automatic selection', async t => {
    const ui = await setup(t, {post: async () => ({jobId: 'tool-job', status: 'completed', result: {contextRevision: 8}})});
    await ui.renderTool();
    await ui.click(ui.button('压缩'));
    const level = document.querySelector('select');
    await act(async () => {
        level.value = 'auto';
        level.dispatchEvent(new ui.dom.window.Event('change', {bubbles: true}));
    });
    await ui.click(ui.button('开始压缩'));
    assert.deepEqual(ui.fixture.posts[0][1], {
        conversationId: 'chat-one', action: 'compress', toolCallId: 'tool-one', instruction: '', level: 'auto',
    });
});

test('tool compaction retries model options, overrides inherited thinking and allows recall for one job', async t => {
    const ui = await setup(t, {
        get: async () => {
            if (ui.fixture.gets.length === 1) throw new Error('选项读取失败');
            return {modelName: '摘要模型', thinking: [{id: 'medium', name: '中'}], defaultThinking: 'medium', defaultRecall: false, parameters: {}};
        },
        post: async () => ({jobId: 'tool-job', status: 'completed', result: {contextRevision: 8}}),
    });
    await ui.renderTool();
    await ui.click(ui.button('压缩'));
    await ui.click(document.querySelector('details summary'));
    assert.match(document.body.textContent, /选项读取失败/);
    assert.equal(ui.button('开始压缩').disabled, false);
    await ui.click(ui.button('重新加载'));
    const [, thinking, recall] = document.querySelectorAll('details select');
    await act(async () => {
        thinking.value = 'default';
        thinking.dispatchEvent(new Event('change', {bubbles: true}));
        recall.value = 'allow';
        recall.dispatchEvent(new Event('change', {bubbles: true}));
    });
    await ui.click(ui.button('开始压缩'));
    assert.deepEqual(ui.fixture.posts[0][1], {
        conversationId: 'chat-one', action: 'compress', toolCallId: 'tool-one', instruction: '', thinking: 'default', allowRecall: true,
    });
    assert.ok(ui.fixture.gets[1][1].signal.aborted);
});

test('history compaction passes the conversation ID to advanced options and inherits untouched choices', async t => {
    const ui = await setup(t, {
        get: async () => ({modelName: '摘要模型', thinking: [], parameters: {top_p: {type: 'number', maximum: 1}}}),
        post: async () => ({jobId: 'history-job', status: 'completed', result: {contextRevision: 8}}),
    });
    await ui.openHistory('chat-two');
    assert.equal(ui.fixture.gets.length, 0);
    assert.equal(ui.button('手动填写'), undefined);
    await ui.click(document.querySelector('details summary'));
    assert.equal(ui.fixture.gets[0][0], '/chat/compaction-runs/options');
    assert.deepEqual(ui.fixture.gets[0][1].params, {conversationId: 'chat-two'});
    assert.doesNotMatch(document.body.textContent, /思考强度/);
    await act(async () => {
        const field = document.querySelector('[name="top_p"]');
        field.value = '0.8';
        field.dispatchEvent(new Event('input', {bubbles: true}));
    });
    await ui.click(ui.button('开始压缩'));
    assert.equal(ui.fixture.posts[0][0], '/chat/conversations/chat-two/context');
    assert.deepEqual(ui.fixture.posts[0][1], {action: 'compact_history', instruction: '', parameters: {top_p: 0.8}});
});

test('duplicate forget clicks send one request and failures leave the original context intact', async t => {
    const pending = deferred();
    const ui = await setup(t, {post: () => pending.promise});
    await ui.render();
    await ui.open();
    const option = ui.button('从上下文忘记');
    await act(async () => { option.click(); option.click(); });
    assert.equal(ui.fixture.posts.length, 1);
    await act(async () => pending.reject(new Error('权限不足')));
    assert.equal(ui.fixture.events.length, 0);
    assert.match(document.querySelector('[role="alert"]').textContent, /权限不足/);
    assert.equal(ui.fixture.toasts.at(-1)[0], '权限不足');
});

test('the tool card context actions address the outer tool ID and switch forgotten results to restore', async t => {
    const ui = await setup(t);
    await ui.renderTool();
    await ui.click(ui.button('忘记'));
    assert.deepEqual(ui.fixture.posts[0].slice(0, 2), ['/chat/messages/message-one/context',
        {conversationId: 'chat-one', action: 'forget', toolCallId: 'tool-one'}]);
    await ui.renderTool({status: {status: 'forgotten'}});
    assert.equal(ui.button('忘记'), undefined);
    await ui.click(ui.button('恢复'));
    assert.equal(ui.fixture.posts[1][1].action, 'restore');
});

test('all messages share one concurrent catalog request and use labels from the backend', async t => {
    const pending = deferred();
    const ui = await setup(t, {get: () => pending.promise});
    await ui.render({additional: [{msgId: 'message-two', message: baseMessage()}]});
    await ui.open();
    await ui.open('message-two');
    assert.equal(ui.fixture.gets.length, 1);
    await act(async () => pending.resolve({items: [{...definition, disableLabel: '后端指定的保护选项'}]}));
    assert.ok(ui.button('后端指定的保护选项'));
    assert.equal(ui.button('设置不可压缩'), undefined);
});

test('save disables duplicate selections and reports restoration of already compacted context', async t => {
    const pending = deferred();
    const ui = await setup(t, {patch: () => pending.promise});
    await ui.render();
    await ui.open();
    const option = ui.button('设置不可压缩');
    await act(async () => { option.click(); option.click(); });
    assert.equal(ui.fixture.patches.length, 1);
    assert.equal(option.disabled, true);
    await act(async () => pending.resolve({messageId: 'message-one', messageConfig: serverConfig(false, {revision: 4}), restoredArtifactIds: ['summary-one'], messageStates: {}}));
    assert.match(ui.fixture.toasts[0][1].description, /已恢复.*摘要原文.*下一轮/);
});

test('failed catalog and save requests are recoverable without changing original message settings', async t => {
    let loads = 0, saves = 0;
    const ui = await setup(t, {
        get: async () => { if (++loads === 1) throw new Error('网络中断'); return catalog; },
        patch: async () => { if (++saves === 1) throw new Error('消息不存在或无权访问'); return {messageId: 'message-one', messageConfig: serverConfig(false), restoredArtifactIds: []}; },
    });
    await ui.render();
    await ui.open();
    assert.match(document.querySelector('[role="alert"]').textContent, /无法加载消息配置.*网络中断/);
    await ui.click(ui.button('重试'));
    assert.equal(loads, 2);
    await ui.click(ui.button('设置不可压缩'));
    assert.match(document.querySelector('[role="alert"]').textContent, /无权访问/);
    assert.equal(ui.container.querySelector(protectedSelector), null);
    assert.deepEqual(ui.fixture.events, []);
    await ui.click(ui.button('设置不可压缩'));
    assert.equal(saves, 2);
    assert.ok(ui.container.querySelector(protectedSelector));
});

test('the message action area remains visible while the settings menu is in its portal', async t => {
    const ui = await setup(t);
    await ui.render();
    await ui.open();
    const message = ui.container.querySelector('[data-message-id]');
    const portal = document.querySelector('[data-message-settings]');
    assert.equal(message.contains(portal), false, 'the menu really renders outside its message');
    await act(async () => message.dispatchEvent(new ui.dom.window.MouseEvent('mouseout', {bubbles: true, relatedTarget: portal})));
    const tools = message.querySelector('[class*="overscroll-x-contain"]');
    assert.match(tools.className, /pointer-events-auto/);
    assert.doesNotMatch(tools.className, /pointer-events-none/);
    await ui.click(ui.button('设置不可压缩'));
    assert.ok(message.querySelector(protectedSelector));
});

test('readonly and unconfigurable messages expose no menu, but protected readonly messages retain a static toolbar badge', async t => {
    const ui = await setup(t, {}, {readonly: true, messageConfig: serverConfig(false)});
    await ui.render();
    assert.equal(ui.button('更多'), undefined);
    const protectedIcon = ui.container.querySelector(protectedSelector);
    assert.ok(protectedIcon.closest('[data-message-action-area]'));
    assert.equal(protectedIcon.textContent.trim(), '不可压缩');
    assert.equal(protectedIcon.tagName, 'SPAN');
    assert.equal(ui.fixture.gets.length, 0);
    await ui.render({message: baseMessage({messageConfig: {compressible: true, canConfigure: false}})});
    assert.equal(ui.button('更多'), undefined);
    await ui.render({msgId: '<ROOT>', message: baseMessage()});
    assert.equal(ui.button('更多'), undefined);
});

test('protection is a static labelled badge that follows toolbar visibility without interaction hints', async t => {
    const ui = await setup(t, {}, {messageConfig: serverConfig(false)});
    await ui.render();
    const message = ui.container.querySelector('[data-message-id]');
    const icon = message.querySelector(protectedSelector);
    const toolbar = icon.closest('[class*="overscroll-x-contain"]');
    assert.ok(icon.closest('[data-message-action-area]'));
    assert.ok(icon.querySelector('svg'));
    assert.equal(icon.getAttribute('data-slot'), 'badge', 'the protection indicator uses the shared Badge component');
    assert.equal(icon.textContent.trim(), '不可压缩');
    assert.equal(icon.tagName, 'SPAN');
    assert.equal(icon.hasAttribute('title'), false, 'the status badge has no native tooltip');
    assert.equal(icon.getAttribute('role'), null);
    assert.match(toolbar.className, /opacity-0.*invisible.*pointer-events-none/, 'the icon hides together with the idle toolbar');
    await act(async () => message.dispatchEvent(new ui.dom.window.MouseEvent('mouseover', {bubbles: true, relatedTarget: document.body})));
    assert.match(toolbar.className, /opacity-100.*visible.*pointer-events-auto/);
    await act(async () => icon.dispatchEvent(new ui.dom.window.MouseEvent('mouseover', {bubbles: true, relatedTarget: document.body})));
    assert.equal(document.querySelector('[role="tooltip"], [data-test-popover]'), null, 'hovering the badge does not show a tooltip or popover');
    await act(async () => icon.dispatchEvent(new ui.dom.window.MouseEvent('mouseout', {bubbles: true, relatedTarget: message})));
    await ui.click(icon);
    assert.equal(document.querySelector('[data-test-popover], [role="tooltip"]'), null, 'clicking the badge does not open a description');
    assert.equal(icon.textContent.trim(), '不可压缩');
    await act(async () => message.dispatchEvent(new ui.dom.window.MouseEvent('mouseout', {bubbles: true, relatedTarget: document.body})));
    assert.match(toolbar.className, /opacity-0.*pointer-events-none/, 'leaving the message hides the badge with its toolbar');
    assert.deepEqual(ui.fixture.patches, [], 'the protection indicator is informational rather than an edit action');
});

test('late save responses after switching conversation or message do not update the new chat', async t => {
    const pending = deferred();
    const ui = await setup(t, {patch: () => pending.promise});
    await ui.render();
    await ui.open();
    await ui.click(ui.button('设置不可压缩'));
    await ui.render({conversationId: 'chat-two', msgId: 'message-two', message: baseMessage({content: '新的聊天'})});
    await act(async () => pending.resolve({messageId: 'message-one', messageConfig: serverConfig(false)}));
    assert.deepEqual(ui.fixture.events, []);
    assert.deepEqual(ui.fixture.toasts, []);
    assert.equal(ui.container.querySelector(protectedSelector), null);
    assert.match(ui.container.textContent, /新的聊天/);
});

test('message hints group details and badges before user/system buttons and after assistant buttons', async t => {
    const ui = await setup(t);
    for (const [role, position, before] of [
        ['user', 'left', true], ['system', 'left', true], ['assistant', 'right', false],
        [undefined, 'right', true], [undefined, 'mid', true], [undefined, 'left', false],
    ]) {
        await ui.render({message: baseMessage({role, position, tip: '后台提示信息', messageConfig: serverConfig(false)})});
        const hints = ui.container.querySelector('[data-message-hints]');
        const actions = ui.container.querySelector('[data-message-buttons]');
        assert.ok(hints.querySelector('[data-test-message-info]'), 'message details are grouped with backend badges');
        assert.ok(hints.querySelector(protectedSelector));
        assert.equal(hints.parentElement.firstElementChild === hints, before, `${role || position} hint placement`);
        assert.equal(hints.parentElement.firstElementChild === actions, !before);
    }
});

test('a narrow mobile toolbar keeps edit, copy and more on one line and exposes full badges and overflow actions', async t => {
    const ui = await setup(t);
    ui.fixture.mobile = true;
    Object.defineProperty(window, 'innerWidth', {value: 320, configurable: true});
    await ui.render({message: baseMessage({
        tip: '消息详情', allowFork: true, allowProgenerate: true, allowRegenerate: true,
        contextState: {forgotten: true},
        messageConfig: serverConfig(false, {badges: [protectedBadge,
            {id: 'long-label', label: '一条保留完整文字的较长消息标记'}]}),
    }), relatedMessages: {previous: {messages: ['message-one', 'branch-two'], nextMessage: 'message-one'}}});
    const scroll = ui.container.querySelector('[data-message-tools]');
    const buttons = scroll.querySelector('[data-message-buttons]');
    const hints = scroll.querySelector('[data-message-hints]');
    assert.deepEqual([...buttons.querySelectorAll('button')].map(button => button.getAttribute('aria-label')),
        ['edit_message', 'copy_message', 'more'].map(key => ui.fixture.t(key)));
    assert.doesNotMatch(scroll.className, /overflow-x-auto/);
    for (const group of [buttons.parentElement, buttons, hints]) {
        assert.equal(group.classList.contains('flex-wrap'), false);
        assert.equal(group.classList.contains('flex-nowrap'), true);
        assert.equal(group.classList.contains('shrink-0'), true);
    }
    const badges = hints.querySelector('[data-message-badges="compact"]');
    await ui.click(badges);
    assert.match(document.querySelector('[data-test-popover]').textContent, /一条保留完整文字的较长消息标记/);
    await ui.click(badges);
    assert.ok(ui.container.querySelector('[aria-label="打开消息分支选择器"]'));
    await ui.open();
    for (const key of ['delete_message', 'progenerate_message', 'regenerate_message', 'fork_message']) {
        assert.ok(ui.button(ui.fixture.t(key)), key);
    }
    await ui.click(ui.button(ui.fixture.t('fork_message')));
    assert.equal(ui.fixture.actions[0][0], 'fork');
    assert.deepEqual(ui.fixture.actions[0][2], {msgId: 'message-one', conversationId: 'chat-one'});
});

test('mobile assistant controls do not split badges and action buttons into two rows', async t => {
    const ui = await setup(t);
    ui.fixture.mobile = true;
    await ui.render({message: baseMessage({position: 'left', role: 'assistant',
        tip: '消息详情', allowRegenerate: true, messageConfig: serverConfig(false, {badges: [protectedBadge]})})});
    const scroll = ui.container.querySelector('[data-message-tools]');
    const buttons = scroll.querySelector('[data-message-buttons]');
    assert.doesNotMatch(scroll.className, /overflow-x-auto/);
    for (const part of [buttons.parentElement, buttons, scroll.querySelector('[data-message-hints]')]) {
        assert.ok(part.classList.contains('flex-nowrap'));
    }
});

test('backend arrays define multiple badges and their full labels independently from compression state', async t => {
    const ui = await setup(t);
    const badges = [
        {id: 'custom.second', label: '第二个后端标记', icon: 'bookmark', tone: 'info', order: 20},
        {id: 'custom.first', label: '很长但需要完整显示的后端状态名称'.repeat(4), icon: 'check', tone: 'success', order: 10},
    ];
    await ui.render({message: baseMessage({readonly: true, messageConfig: serverConfig(true, {badges})})});
    const rendered = [...ui.container.querySelectorAll('[data-message-badge]')];
    assert.deepEqual(rendered.map(item => item.getAttribute('data-message-badge')), ['custom.first', 'custom.second']);
    assert.equal(rendered[0].textContent, badges[1].label, 'long badge labels are preserved in full');
    assert.match(rendered[0].querySelector('span').className, /whitespace-nowrap/);
    assert.match(ui.container.querySelector('[data-message-badges]').className, /flex-nowrap/);
    assert.equal(ui.button('更多'), undefined, 'readonly badge visibility never enables editing');
    assert.equal(ui.fixture.gets.length, 0, 'badge rendering needs no per-message catalog request');
    await ui.render({message: baseMessage({position: 'left', readonly: true, messageConfig: serverConfig(true, {badges})})});
    assert.match(ui.container.querySelector('[data-message-badge] span').className, /whitespace-normal/);
    assert.match(ui.container.querySelector('[data-message-badges]').className, /flex-wrap/);
    await ui.render({message: baseMessage({readonly: true, messageConfig: serverConfig(false, {badges: []})})});
    assert.equal(ui.container.querySelector('[data-message-badge]'), null, 'an empty backend list clears badges even if compressible is false');
});

test('unknown badge icons and tones fall back safely and backend labels are plain text', async t => {
    const ui = await setup(t);
    const label = '<img src=x onerror="alert(1)">';
    await ui.render({message: baseMessage({messageConfig: serverConfig(true, {badges: [
        {id: 'new.server.badge', label, icon: '__proto__', tone: 'constructor'},
    ]})})});
    const badge = ui.container.querySelector('[data-message-badge="new.server.badge"]');
    assert.equal(badge.textContent, label);
    assert.equal(badge.querySelector('img'), null);
    assert.equal(badge.getAttribute('data-badge-icon'), 'info');
    assert.equal(badge.getAttribute('data-badge-tone'), 'neutral');
    assert.equal(ui.fixture.events.length, 0);
    assert.equal(ui.fixture.patches.length, 0);
});
