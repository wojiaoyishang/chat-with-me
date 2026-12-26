import assert from 'node:assert/strict';
import test from 'node:test';
import {build} from 'esbuild';
import {pathToFileURL} from 'node:url';
import React, {act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';

test('usage ring prefers live counts, catches up after completion and cancels stale model reads', async t => {
    const mocks = {
        '@/lib/apiClient.js': 'export default {get: (...args) => globalThis.readUsage(...args)}',
        '@/context/useEventStore.jsx': 'export const emitEvent=()=>{}, onEvent=()=>({then(f){globalThis.onUsage=f;return ()=>{delete globalThis.onUsage}}})',
        '@/components/ui/popover': 'export const Popover=({children})=><div>{children}</div>, PopoverTrigger=Popover, PopoverContent=Popover',
        '@/components/ui/button': 'export const Button=({children,onClick})=><button onClick={onClick}>{children}</button>',
        '../ui/message/components/MessageCompactionDialog.jsx': 'export default ()=>null',
    };
    const output = `temp/context-usage-${process.pid}.mjs`;
    await build({entryPoints:['src/features/chat/context/ContextUsageRing.jsx'], outfile:output,
        bundle:true, platform:'node', format:'esm', packages:'external', jsx:'automatic', plugins:[{
            name:'ui', setup(builder) {
                builder.onResolve({filter:/^react\//}, ({path})=>({path,external:true}));
                builder.onResolve({filter:/.*/}, ({path}) => mocks[path] ? {path,namespace:'mock'} : undefined);
                builder.onLoad({filter:/.*/,namespace:'mock'}, ({path})=>({contents:mocks[path],loader:'jsx'}));
            },
        }]});
    const {default: Ring} = await import(pathToFileURL(output).href);
    const dom = new JSDOM('<div id="root"></div>');
    globalThis.document = dom.window.document;
    globalThis.window = dom.window;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const root = createRoot(document.querySelector('#root'));
    t.after(async () => {await act(()=>root.unmount()); dom.window.close(); delete globalThis.readUsage;});
    const reads = [];
    globalThis.readUsage = (url, {params,signal}) => new Promise(resolve=>reads.push({url, params, signal, resolve}));
    const render = modelId => act(()=>root.render(React.createElement(Ring, {conversationId:'chat', modelId, key:modelId, windowTokens:10000})));
    const wait = () => act(async()=>{await new Promise(resolve=>setTimeout(resolve,410));});
    const title = () => document.querySelector('button').title;
    const live = modelId => act(()=>globalThis.onUsage({event:'context.usage.changed', payload:{value:{modelId, tokens:8200}}}));
    await render('m1');
    await wait();
    assert.equal(reads[0].url, '/chat/conversations/chat/context-usage');
    await live('m1');
    assert.equal(title(), '上下文已用约 82%');
    assert.equal(reads[0].signal.aborted, true);
    await act(async()=>reads[0].resolve({modelId:'m1',tokens:100}));
    assert.equal(title(), '上下文已用约 82%');
    await act(()=>globalThis.onUsage({event:'turn.completed'}));
    await wait();
    assert.equal(reads.length,2);
    await render('m2');
    assert.equal(reads[1].signal.aborted,true);
    await live('m1');
    await wait();
    assert.equal(reads[2].params.modelId,'m2');
    await act(async()=>reads[2].resolve({modelId:'m2',tokens:2500, triggerRatio:.75}));
    assert.equal(title(), '上下文已用约 25%');
    assert.match(document.body.textContent, /自动压缩阈值 75%/);
    const actions=[];
    window.addEventListener('cwm:start-compaction', event=>actions.push(event.detail));
    window.addEventListener('cwm:open-compaction-runs', event=>actions.push(event.detail));
    await act(()=>[...document.querySelectorAll('button')].slice(1).forEach(button=>button.click()));
    assert.deepEqual(actions.map(item=>item.conversationId), ['chat','chat']);
});
