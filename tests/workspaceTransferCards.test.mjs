import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React, {act} from 'react';
import {createRoot} from 'react-dom/client';

const dom = new JSDOM('<!doctype html><html><body></body></html>', {url: 'http://localhost'});
for (const key of ['window', 'document', 'navigator', 'Element', 'HTMLElement', 'Node']) {
    Object.defineProperty(globalThis, key, {configurable: true, value: dom.window[key]});
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

await build({
    stdin: {
        contents: "export {default as WorkspaceTransferCard} from './src/features/workspace/components/WorkspaceTransferCard.jsx'; export * from './src/features/workspace/useWorkspaceTransferStore.js';",
        resolveDir: process.cwd(),
    },
    bundle: true,
    packages: 'external',
    platform: 'node',
    format: 'esm',
    jsx: 'automatic',
    outfile: 'temp/workspace-transfer-cards-test.mjs',
    alias: {'@': path.resolve('src')},
    plugins: [{name: 'isolate-transfer-card', setup(builder) {
        builder.onResolve({filter: /^(react-i18next|@\/lib\/virtualUrl\.js)$/}, (args) => ({path: args.path, namespace: 'transfer-mock'}));
        builder.onLoad({filter: /.*/, namespace: 'transfer-mock'}, (args) => ({contents: args.path === 'react-i18next'
            ? 'export const useTranslation = () => ({t: (_key, fallback) => fallback});'
            : 'export const resolveResourceUrl = value => value;', loader: 'js'}));
    }}],
});

const {WorkspaceTransferCard, useWorkspaceTransferStore, selectToolCallTransfer} = await import('../temp/workspace-transfer-cards-test.mjs');

const snapshot = (index, changes = {}) => ({
    transferId: `transfer-${index}`,
    toolCallId: 'python-call',
    insideId: `t0-python-${index}`,
    direction: 'artifact_to_workspace',
    artifactId: `artifact-${index}`,
    filename: `${index}.txt`,
    targetPath: `imports/${index}.txt`,
    status: 'completed',
    stage: 'completed',
    totalBytes: index * 1024,
    ...changes,
});

async function withCards(run) {
    useWorkspaceTransferStore.getState().clearConversationTransfers();
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    const render = (snapshots) => act(async () => root.render(React.createElement(React.Fragment, null,
        snapshots.map((config) => React.createElement(WorkspaceTransferCard, {
            key: config.insideId,
            id: `workspace-transfer:python-call:${config.insideId}`,
            content: JSON.stringify(config),
        })),
    )));
    try {
        await run(host, render);
    } finally {
        await act(async () => root.unmount());
        host.remove();
        useWorkspaceTransferStore.getState().clearConversationTransfers();
    }
}

test('each completed batch import keeps its filename, target and size after later transfer events', async () => {
    await withCards(async (host, render) => {
        const configs = [1, 2, 3].map((index) => snapshot(index));
        configs.forEach((config) => useWorkspaceTransferStore.getState().upsertTransfer(config));
        await render(configs);
        await act(async () => useWorkspaceTransferStore.getState().upsertTransfer(snapshot(4)));
        const cards = host.querySelectorAll('[data-workspace-transfer-card]');
        assert.equal(cards.length, 3);
        for (const [index, card] of [...cards].entries()) {
            assert.equal(card.dataset.workspaceTransferId, `transfer-${index + 1}`);
            assert.ok(card.textContent.includes(`imports/${index + 1}.txt`));
            assert.ok(card.textContent.includes(`${index + 1}.0 KB`));
            assert.ok(!card.textContent.includes('4.txt'));
        }
    });
});

test('parallel transfers update their own progress and failures', async () => {
    await withCards(async (host, render) => {
        const configs = [1, 2].map((index) => snapshot(index, {status: 'running', stage: 'preparing'}));
        await render(configs);
        await act(async () => {
            useWorkspaceTransferStore.getState().upsertTransfer(snapshot(2, {status: 'running', stage: 'transferring', progress: 0.75}));
            useWorkspaceTransferStore.getState().upsertTransfer(snapshot(1, {status: 'running', stage: 'transferring', progress: 0.25}));
        });
        const cards = host.querySelectorAll('[data-workspace-transfer-card]');
        assert.match(cards[0].textContent, /25%/);
        assert.match(cards[1].textContent, /75%/);
        await act(async () => useWorkspaceTransferStore.getState().upsertTransfer(snapshot(2, {status: 'failed', stage: 'failed', errorMessage: 'second file failed'})));
        assert.doesNotMatch(cards[0].textContent, /second file failed/);
        assert.match(cards[1].textContent, /second file failed/);
    });
});

test('a new batch child waits for its transfer binding before subscribing to live progress', async () => {
    await withCards(async (host, render) => {
        useWorkspaceTransferStore.getState().upsertTransfer(snapshot(1));
        const preparing = snapshot(2, {transferId: undefined, status: 'running', stage: 'preparing'});
        await render([preparing]);
        assert.match(host.textContent, /2\.txt/);
        assert.doesNotMatch(host.textContent, /1\.txt/);
        await act(async () => useWorkspaceTransferStore.getState().upsertTransfer(snapshot(2, {status: 'running', stage: 'transferring', progress: 0.4})));
        await render([snapshot(2, {status: 'running', stage: 'preparing'})]);
        assert.match(host.textContent, /40%/);
        assert.equal(host.querySelector('[data-workspace-transfer-card]').dataset.workspaceTransferId, 'transfer-2');
    });
});

test('persisted transfer IDs use their own snapshot when progress is missing or cleared', async () => {
    await withCards(async (host, render) => {
        useWorkspaceTransferStore.getState().upsertTransfer(snapshot(3));
        const configs = [1, 2].map((index) => snapshot(index));
        await render(configs);
        assert.match(host.textContent, /1\.txt/);
        assert.match(host.textContent, /2\.txt/);
        assert.doesNotMatch(host.textContent, /3\.txt/);
        await act(async () => useWorkspaceTransferStore.getState().clearConversationTransfers());
        assert.match(host.textContent, /imports\/1\.txt/);
        assert.match(host.textContent, /imports\/2\.txt/);
        assert.equal(host.querySelectorAll('[data-workspace-transfer-id]').length, 2);
    });
});

test('an exact transfer ID never falls back to a sibling; a legacy tool call must be unambiguous', () => {
    useWorkspaceTransferStore.getState().clearConversationTransfers();
    useWorkspaceTransferStore.getState().upsertTransfer(snapshot(1));
    assert.equal(selectToolCallTransfer(useWorkspaceTransferStore.getState(), 'python-call').transferId, 'transfer-1');
    assert.equal(selectToolCallTransfer(useWorkspaceTransferStore.getState(), 'python-call', 'missing'), null);
    useWorkspaceTransferStore.getState().upsertTransfer(snapshot(2));
    assert.equal(selectToolCallTransfer(useWorkspaceTransferStore.getState(), 'python-call'), null);
    assert.equal(selectToolCallTransfer(useWorkspaceTransferStore.getState(), 'python-call', 'transfer-1').filename, '1.txt');
    useWorkspaceTransferStore.getState().clearConversationTransfers();
});

test('batch exports keep independent download links', async () => {
    await withCards(async (host, render) => {
        const configs = [1, 2].map((index) => snapshot(index, {direction: 'workspace_to_artifact', downloadUrl: `/download/${index}`}));
        configs.forEach((config) => useWorkspaceTransferStore.getState().upsertTransfer(config));
        await render(configs);
        assert.deepEqual([...host.querySelectorAll('a')].map((link) => link.getAttribute('href')), ['/download/1', '/download/2']);
    });
});
