import test from 'node:test';
import assert from 'node:assert/strict';
import { buildComfyWorkflowExport, canExportComfyWorkflow } from '../src/features/comfyui/workflowExport.js';
import { suggestVariadicRule, variadicSources } from '../src/features/comfyui/variadicDraft.js';
import { mount, upload, click, button, ref, React, ComfyVariadicEditor } from './helpers/settingsRuntimeHarness.mjs';

const prompt = {
    136: { class_type: 'ReferenceVideo', inputs: { 'ref_images.ref_image_1': ['170', 1], width: 512 } },
    170: { class_type: 'CustomLoader', inputs: { image: 'ref.png', upstream: ['175', 0] } },
    175: { class_type: 'OtherLoader', inputs: { filename: 'other.png' } },
};
const graph = { prompt, nodes: [{ id: '170', title: '<样板> & 加载器' }, { id: '136', title: '生成视频' }],
    edges: [{ source: '170', target: '136', targetHandle: 'ref_images.ref_image_1' }] };
const rule = { ...suggestVariadicRule(graph, '136', 'image'), maxItems: null, replaceExisting: true };

test('the existing sample suggests the observed slot and expression; disconnected templates are selectable', () => {
    assert.deepEqual(variadicSources(graph, '136').map(({ id, fields }) => [id, fields]),
        [['170', ['image']], ['175', ['filename']]]);
    assert.equal(rule.sourceNodeId, '170');
    assert.equal(rule.sourceOutput, 1);
    assert.equal(rule.targetGroup, 'ref_images');
    assert.equal(rule.portPattern, 'ref_image_{i+1}');
});

test('SVG and API work from an API-only graph; canvas and CWM bundle keep different metadata', () => {
    const apiOnly = { ...graph, uiWorkflow: { nodes: [{ id: '170', pos: [10, 20] }] } };
    assert.equal(canExportComfyWorkflow(apiOnly, 'canvas'), false);
    assert.deepEqual(JSON.parse(buildComfyWorkflowExport(apiOnly, 'api').text), prompt);
    const svg = buildComfyWorkflowExport(apiOnly, 'svg', 'flow/测试');
    assert.equal(svg.filename, 'flow_测试.svg');
    assert.match(svg.text, /<path d=/);
    assert.match(svg.text, /&lt;样板&gt; &amp; 加载器/);
    assert.doesNotMatch(svg.text, /<样板>|ref\.png/);
    const uiWorkflow = { nodes: [{ id: 170, type: 'CustomLoader', pos: [10, 20] }], links: [],
        _cwm: { positions: { 'sub:170': [30, 40] } } };
    const portable = { ...graph, uiWorkflow, variadicBindings: [rule] };
    const canvas = JSON.parse(buildComfyWorkflowExport(portable, 'canvas').text);
    assert.equal('_cwm' in canvas, false);
    assert.deepEqual(canvas.nodes, uiWorkflow.nodes);
    const bundle = JSON.parse(buildComfyWorkflowExport(portable, 'bundle').text);
    assert.equal(bundle.format, 'cwm.comfyui.workflow.v1');
    assert.deepEqual(bundle.uiWorkflow, uiWorkflow);
    assert.deepEqual(bundle.variadicBindings, [rule]);
});

test('one picker can send the API and matching canvas as separate JSON values', async () => {
    const ui = await mount([
        { type: 'file-input', name: 'files', text: '选择工作流文件', multiple: true, maxFiles: 2, readAs: 'json' },
        { type: 'actions', actions: [{ id: 'inspect', label: '解析', method: 'POST', endpoint: '/inspect', body: { files: ref('form.files') } }] },
    ], {});
    try {
        const field = document.querySelector('input[type=file]');
        const canvas = { nodes: [{ type: 'CustomLoader', id: 170 }], links: [] };
        const file = (name, contents) => ({ name, text: async () => JSON.stringify(contents) });
        assert.equal(document.querySelectorAll('input[type=file]').length, 1);
        assert.equal(field.multiple, true);
        await upload(field, [file('canvas.json', canvas), file('api.json', prompt)]);
        await click(button('解析'));
        assert.deepEqual(settingsUI.calls.find(([, url]) => url === '/inspect')[2], { files: [canvas, prompt] });
    } finally { await ui.close(); }
});

test('adding, moving and removing media changes the order actually sent for execution', async () => {
    const ui = await mount([
        { type: 'file-input', name: 'refs', text: '参考图', multiple: true, ordered: true, maxFiles: 3,
            upload: { endpoint: '/upload', resultPath: 'downloadUrl' } },
        { type: 'actions', actions: [{ id: 'run', label: '运行', method: 'POST', endpoint: '/run', body: { refs: ref('form.refs') } }] },
    ], {}, (_, url, body) => url === '/upload' ? { downloadUrl: `cwm://artifact/${body.get('file').name}` } : {});
    try {
        const field = document.querySelector('input[type=file]');
        const file = (name) => new File(['png'], name, { type: 'image/png' });
        await upload(field, [file('a.png'), file('b.png')]);
        await upload(field, file('c.png'));
        assert.equal(field.disabled, true, 'the maximum includes previously selected items');
        await click(document.querySelector('[aria-label="上移第 3 个附件"]'));
        await click(document.querySelector('[aria-label="移除第 1 个附件"]'));
        await click(button('运行'));
        assert.deepEqual(settingsUI.calls.find(([, url]) => url === '/run')[2],
            { refs: ['cwm://artifact/c.png', 'cwm://artifact/b.png'] });
    } finally { await ui.close(); }
});

test('graph rule preview shows generated port names and asks before replacing an existing wire', async () => {
    const ui = await mount([], {});
    const calls = [], changes = [];
    const preview = { previewEndpoint: '/preview', kinds: [{ value: 'image', label: '图片' }], maxItems: 100 };
    const context = { api: { post: async (endpoint, body) => {
        calls.push([endpoint, body]);
        return { ports: Array.from({ length: body.count }, (_, index) => `ref_image_${index + 1}`) };
    } } };
    try {
        await ui.render(React.createElement(ComfyVariadicEditor, {
            graph: { ...graph, variadicEditor: preview }, target: '136', context, onChange: (next) => changes.push(next),
        }));
        await click(button('添加'));
        await click(button('预览端口'));
        assert.deepEqual(calls[0], ['/preview', { pattern: 'ref_image_{i+1}', count: 5 }]);
        assert.match(document.body.textContent, /端口预览：ref_images\.ref_image_1、ref_images\.ref_image_2/);
        await click(button('应用规则'));
        assert.match(document.body.textContent, /生成的端口已有连线/);
        assert.equal(changes.length, 0);
        await click(document.querySelector('input[type=checkbox]'));
        await click(button('应用规则'));
        assert.deepEqual(changes, [[rule]]);
    } finally { await ui.close(); }
});
