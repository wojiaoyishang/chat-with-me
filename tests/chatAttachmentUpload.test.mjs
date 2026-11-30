import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import React, { act } from 'react';

const require = createRequire(import.meta.url);
const zh = require('../src/assets/locales/zh.json');
const mockModules = {
    '@/lib/tools.jsx': `
        export const createFilePicker = () => () => {};
        export const processSelectedFiles = (files) => files.map(file => ({
            id: file.name, name: file.name, progress: 0, file,
        }));
        export const fileUpload = (...args) => testContext.upload(...args);
    `,
    '@/context/useEventStore.jsx': 'export const emitEvent = async () => ({});',
    '@headlessui/react': 'export const Transition = ({ children }) => children;',
    'react-i18next': 'export const useTranslation = () => ({ t: testContext.translate });',
    sonner: 'export const toast = { error: () => {} };',
};
const compilation = await build({
    stdin: {
        contents: `
            export { default as useFileUpload } from './src/features/chat/page/hooks/useFileUpload.js';
            export { default as FileUploadProgress } from './src/features/chat/ui/FileUploadProgress.jsx';
        `,
        resolveDir: fileURLToPath(new URL('../', import.meta.url)),
    },
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    jsx: 'automatic',
    packages: 'external',
    plugins: [{
        name: 'chat-upload-transport',
        setup(builder) {
            builder.onResolve({ filter: /.*/ }, ({ path }) =>
                Object.hasOwn(mockModules, path) ? { path, namespace: 'mock' } : null,
            );
            builder.onLoad({ filter: /.*/, namespace: 'mock' }, ({ path }) =>
                ({ contents: mockModules[path] }),
            );
        },
    }],
});
const loadView = new Function('require', 'module', 'exports', 'testContext', compilation.outputFiles[0].text);
const translate = (key, fallback) => zh[key] || (typeof fallback === 'string' ? fallback : key);

test('first chat upload renders intermediate byte progress and waits for the artifact response', async (t) => {
    const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
    const globals = {
        window: dom.window,
        document: dom.window.document,
        IS_REACT_ACT_ENVIRONMENT: true,
    };
    const previousGlobals = Object.fromEntries(Object.keys(globals).map((key) => [key, globalThis[key]]));
    Object.assign(globalThis, globals);
    const container = document.getElementById('root');
    const { createRoot } = require('react-dom/client');
    const root = createRoot(container);
    t.after(async () => {
        await act(() => root.unmount());
        dom.window.close();
        Object.assign(globalThis, previousGlobals);
    });

    const transfers = new Map();
    const module = { exports: {} };
    loadView(require, module, module.exports, {
        translate,
        upload(file, onProgress, onComplete) {
            const transfer = {
                progress: (value) => onProgress(file.id, value),
                complete: (attachment) => onComplete(file.id, attachment),
                canceled: false,
            };
            transfers.set(file.name, transfer);
            return () => { transfer.canceled = true; };
        },
    });
    const { useFileUpload, FileUploadProgress } = module.exports;
    let chat;
    function View() {
        chat = useFileUpload({ conversationId: 'test-chat', t: translate });
        return React.createElement(FileUploadProgress, {
            uploadFiles: chat.uploadFiles,
            onRetry: chat.handleRetryUpload,
            onCancel: chat.handleCancelUpload,
        });
    }
    const progressValues = () => [...container.querySelectorAll('[role="progressbar"]')]
        .map((bar) => Number(bar.getAttribute('aria-valuenow')));
    const mainName = 'large-video.mp4';
    const otherName = 'other.zip';
    await act(() => root.render(React.createElement(View)));
    await act(() => chat.handleSelectedFiles([
        { name: mainName, size: 200 * 1024 * 1024 },
        { name: otherName, size: 1024 },
    ]));
    assert.match(container.textContent, /large-video\.mp40%other\.zip0%/);
    await act(() => transfers.get(mainName).progress(27));
    assert.match(container.textContent, /large-video\.mp427%other\.zip0%/);
    assert.deepEqual(progressValues(), [27, 0]);
    await act(() => transfers.get(mainName).progress(68));
    assert.match(container.textContent, /large-video\.mp468%other\.zip0%/);
    assert.deepEqual(progressValues(), [68, 0]);

    await act(() => chat.handleCancelUpload(otherName));
    assert.equal(transfers.get(otherName).canceled, true);
    assert.doesNotMatch(container.textContent, /other\.zip/);
    assert.deepEqual(progressValues(), [68]);

    await act(() => transfers.get(mainName).progress(100));
    assert.match(container.textContent, /正在保存/);
    assert.deepEqual(chat.attachments, []);
    const attachment = { serverId: 'received', name: mainName };
    await act(() => transfers.get(mainName).complete(attachment));
    assert.equal(container.querySelector('[role="progressbar"]'), null);
    assert.deepEqual(chat.attachments, [attachment]);
});
