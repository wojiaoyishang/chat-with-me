import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import React, { act, useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

await build({
    entryPoints: ['src/features/execution/useExecutionNavigation.js'], bundle: true,
    alias: { '@': path.resolve('src') }, packages: 'external', format: 'esm', platform: 'node',
    outfile: 'temp/execution-navigation-layout-test.mjs',
});
const { default: useExecutionNavigation } = await import('../temp/execution-navigation-layout-test.mjs');

async function fixture() {
    const dom = new JSDOM('<div id="root"></div><div id="floating"></div><div id="docked"></div>', {
        url: 'http://localhost/chat', pretendToBeVisual: true,
    });
    const view = dom.window;
    const frames = new Map();
    let sequence = 0;
    let timestamp = 0;
    view.requestAnimationFrame = (callback) => { const id = ++sequence; frames.set(id, callback); return id; };
    view.cancelAnimationFrame = (id) => frames.delete(id);
    view.matchMedia = () => ({ matches: false });
    const previous = new Map();
    for (const [key, value] of Object.entries({
        window: view, document: view.document, HTMLElement: view.HTMLElement, Element: view.Element,
        requestAnimationFrame: view.requestAnimationFrame, cancelAnimationFrame: view.cancelAnimationFrame,
        IS_REACT_ACT_ENVIRONMENT: true,
    })) {
        previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
        Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    }
    const observers = [];
    view.ResizeObserver = class {
        constructor(callback) { this.callback = callback; this.targets = new Set(); observers.push(this); }
        observe(node) { this.targets.add(node); }
        disconnect() { this.disconnected = true; }
    };
    const geometry = { width: 600, height: 300, contentHeight: 2000, rowTop: 650, resultTop: 700, secondTop: 1100 };
    const positions = new WeakMap();
    const scrolls = [];
    Object.defineProperties(view.HTMLElement.prototype, {
        scrollHeight: { configurable: true, get() { return geometry.contentHeight; } },
        clientHeight: { configurable: true, get() { return geometry.height; } },
        scrollTop: { configurable: true, get() { return positions.get(this) || 0; }, set(value) {
            positions.set(this, Math.max(0, Math.min(value, this.scrollHeight - this.clientHeight)));
        } },
    });
    view.HTMLElement.prototype.getBoundingClientRect = function () {
        const viewport = this.closest('[data-viewport]');
        const offset = this.hasAttribute('data-card-block-id') ? geometry.resultTop
            : this.hasAttribute('data-execution-tool-call-id') ? geometry.rowTop
                : this.hasAttribute('data-execution-activity-id') ? geometry.secondTop : 0;
        return { top: 50 + offset - (this === viewport ? 0 : viewport?.scrollTop || 0),
            left: 0, width: geometry.width, height: this === viewport ? geometry.height : 100 };
    };
    view.HTMLElement.prototype.scrollTo = function ({ top, behavior }) {
        this.scrollTop = top;
        scrolls.push({ node: this, top: this.scrollTop, behavior });
    };
    const handled = [];
    const controls = {};
    const execution = { executionId: 'exec', toolStatusNodes: {}, activities: [] };
    const timelineItems = [
        { type: 'tool_card', key: 'tool:first', card: { toolCallId: 'first', innerReplacementId: 'first-inner' } },
        { type: 'activity', key: 'activity:second', activity: { id: 'second' } },
    ];
    function Harness({ mount = 'floating', result = true, executionId = 'exec', showViewport = true }) {
        const [request, setRequest] = useState(null);
        const [autoFollow, setAutoFollow] = useState(true);
        const [scrollNode, setScrollNode] = useState(null);
        const [contentNode, setContentNode] = useState(null);
        const scrollRef = useRef(null);
        const attachScroll = useCallback((node) => { scrollRef.current = node; setScrollNode(node); }, []);
        const onHandled = useCallback((id) => {
            handled.push(id);
            setRequest((current) => current?.requestId === id ? null : current);
        }, []);
        const highlighted = useExecutionNavigation({ request, open: true, execution: { ...execution, executionId },
            timelineItems, ownerMessageId: 'message', ownerReplacement: {}, scrollRef,
            scrollNode, contentNode, autoFollow, setAutoFollow, onHandled });
        controls.navigate = setRequest;
        controls.resume = () => setAutoFollow(true);
        controls.request = request;
        return showViewport && createPortal(React.createElement('div', { ref: attachScroll, 'data-viewport': true, tabIndex: 0 },
            React.createElement('div', { ref: setContentNode, 'data-content': true },
                React.createElement('div', { 'data-execution-tool-call-id': 'first', style: { contentVisibility: 'auto' },
                    'data-highlighted': highlighted === 'tool:first' || undefined },
                result && React.createElement('div', { 'data-card-block-id': 'result' }, '工具结果')),
                React.createElement('div', { 'data-execution-activity-id': 'second',
                    'data-highlighted': highlighted === 'activity:second' || undefined }, '第二条活动'),
                React.createElement('textarea'))), document.getElementById(mount));
    }
    const { createRoot } = await import('react-dom/client');
    const root = createRoot(document.getElementById('root'));
    let props = {};
    const render = async (next = {}) => {
        props = { ...props, ...next };
        await act(async () => root.render(React.createElement(Harness, props)));
    };
    const flushFrame = async () => {
        const callbacks = [...frames.values()];
        frames.clear();
        timestamp += 16;
        await act(async () => callbacks.forEach((callback) => callback(timestamp)));
    };
    const flush = async () => {
        let count = 0;
        while (frames.size && count++ < 80) await flushFrame();
        assert.equal(frames.size, 0, 'navigation settles without continuous frame polling');
    };
    const notify = async (node) => act(async () => observers.filter((observer) => !observer.disconnected
        && observer.targets.has(node)).forEach((observer) => observer.callback([])));
    const fire = async (type, init = {}, target = document.querySelector('[data-viewport]')) => {
        const EventType = type === 'wheel' ? view.WheelEvent : type === 'keydown' ? view.KeyboardEvent : view.Event;
        const event = new EventType(type, { bubbles: true, ...init });
        if ('button' in init) Object.defineProperty(event, 'button', { value: init.button });
        await act(async () => target.dispatchEvent(event));
    };
    await render();
    return {
        view, geometry, scrolls, frames, observers, handled, render, flush, flushFrame, notify, fire,
        navigate: async (request = { requestId: 1, toolCallId: 'first', replacementId: 'result' }) =>
            act(async () => controls.navigate(request)),
        resume: async () => act(async () => controls.resume()),
        get pending() { return controls.request; },
        get viewport() { return document.querySelector('[data-viewport]'); },
        get content() { return document.querySelector('[data-content]'); },
        async close() {
            await act(async () => root.unmount());
            assert.equal(frames.size, 0, 'unmount cancels scheduled navigation');
            assert.ok(observers.every((observer) => observer.disconnected));
            dom.window.close();
            for (const [key, descriptor] of previous) {
                if (descriptor) Object.defineProperty(globalThis, key, descriptor);
                else delete globalThis[key];
            }
        },
    };
}

test('a hidden execution panel waits for its actual size, then follows opening layout changes', async () => {
    const f = await fixture();
    try {
        f.geometry.width = 0;
        await f.navigate();
        await f.flush();
        assert.ok(f.pending, 'a zero-width panel cannot finish navigation');
        assert.equal(f.scrolls.length, 0);
        for (const width of [120, 240, 420, 600]) {
            f.geometry.width = width;
            f.geometry.resultTop = 1300 - width;
            await f.notify(f.viewport);
            await f.flushFrame();
        }
        await f.flush();
        assert.equal(f.viewport.scrollTop, 688);
        assert.deepEqual(f.handled, [1]);
        assert.equal(f.pending, null);
    } finally { await f.close(); }
});

test('consumed navigation remains anchored during reflow and delayed media without new execution data', async () => {
    const f = await fixture();
    try {
        await f.navigate();
        await f.flush();
        assert.equal(f.viewport.scrollTop, 688);
        assert.equal(f.content.querySelector('[data-execution-tool-call-id]').style.contentVisibility, 'visible');
        f.geometry.width = 360;
        f.geometry.resultTop = 950;
        await f.notify(f.viewport);
        await f.flush();
        assert.equal(f.viewport.scrollTop, 938);
        f.geometry.resultTop = 1150;
        await f.fire('load', {}, f.content);
        await f.flush();
        assert.equal(f.viewport.scrollTop, 1138);
        assert.deepEqual(f.handled, [1], 'layout corrections never consume the request again');
    } finally { await f.close(); }
});

test('docking rebinds navigation to the new scroll viewport and releases the old DOM', async () => {
    const f = await fixture();
    try {
        await f.navigate();
        await f.flushFrame();
        const oldViewport = f.viewport;
        const oldContent = f.content;
        await f.render({ mount: 'docked' });
        f.geometry.resultTop = 900;
        await f.flush();
        assert.notEqual(f.viewport, oldViewport);
        assert.equal(f.viewport.scrollTop, 888);
        assert.ok(f.observers.filter((observer) => observer.targets.has(oldContent)).every((observer) => observer.disconnected));
        const count = f.scrolls.length;
        await f.notify(oldViewport);
        await f.flush();
        assert.equal(f.scrolls.length, count);
        await f.render({ showViewport: false });
        await f.flush();
        await f.render({ showViewport: true });
        await f.flush();
        assert.equal(f.viewport.scrollTop, 888, 'an acknowledged request survives a delayed portal mount');
    } finally { await f.close(); }
});

test('a late nested result mounts without a new navigation request or execution snapshot', async () => {
    const f = await fixture();
    try {
        await f.render({ result: false });
        await f.navigate();
        await f.flush();
        assert.ok(f.pending);
        assert.equal(f.scrolls.length, 0);
        await f.render({ result: true });
        await f.flush();
        assert.equal(f.viewport.scrollTop, 688);
        assert.equal(f.pending, null);
    } finally { await f.close(); }
});

test('the latest click owns navigation and manual scrolling releases its layout anchor', async () => {
    const f = await fixture();
    try {
        await f.navigate();
        await f.flushFrame();
        await f.navigate({ requestId: 2, activityId: 'second' });
        await f.flush();
        assert.equal(f.viewport.scrollTop, 1088);
        assert.deepEqual(f.handled, [2]);
        await f.fire('wheel', { deltaY: -120 });
        assert.equal(f.content.querySelector('[data-execution-tool-call-id]').style.contentVisibility, 'auto');
        f.viewport.scrollTop = 300;
        f.geometry.secondTop = 1400;
        await f.notify(f.content);
        await f.flush();
        assert.equal(f.viewport.scrollTop, 300);
        await f.navigate({ requestId: 3, activityId: 'second' });
        await f.flushFrame();
        await f.fire('keydown', { key: 'PageUp' });
        const count = f.scrolls.length;
        await f.flush();
        assert.equal(f.scrolls.length, count, 'a pending animation stops on keyboard navigation');
        assert.equal(f.pending, null);
    } finally { await f.close(); }
});

test('touch and scrollbar input stop pending navigation while editing keys leave it active', async () => {
    const f = await fixture();
    try {
        await f.navigate();
        await f.flushFrame();
        await f.fire('keydown', { key: 'ArrowUp' }, f.content.querySelector('textarea'));
        assert.ok(f.pending);
        await f.fire('touchmove');
        const beforeTouch = f.scrolls.length;
        await f.flush();
        assert.equal(f.scrolls.length, beforeTouch);
        assert.equal(f.pending, null);
        await f.navigate({ requestId: 2, toolCallId: 'first', replacementId: 'result' });
        await f.flushFrame();
        await f.fire('pointerdown', { button: 0 });
        const beforeDrag = f.scrolls.length;
        await f.flush();
        assert.equal(f.scrolls.length, beforeDrag);
        assert.equal(f.pending, null);
    } finally { await f.close(); }
});

test('reduced motion, bottom clamping, auto-follow resume and execution changes release navigation correctly', async () => {
    const f = await fixture();
    try {
        f.view.matchMedia = () => ({ matches: true });
        f.geometry.resultTop = 1950;
        await f.navigate();
        await f.flush();
        assert.equal(f.viewport.scrollTop, 1700);
        assert.ok(f.scrolls.length <= 2, 'reduced-motion navigation immediately reaches the clamped position');
        await f.resume();
        const count = f.scrolls.length;
        f.geometry.resultTop = 500;
        await f.notify(f.content);
        await f.flush();
        assert.equal(f.scrolls.length, count);
        await f.navigate({ requestId: 2, toolCallId: 'first', replacementId: 'result' });
        await f.flush();
        assert.equal(f.viewport.scrollTop, 488);
        await f.render({ executionId: 'another-execution' });
        f.geometry.resultTop = 800;
        await f.notify(f.content);
        await f.flush();
        assert.equal(f.viewport.scrollTop, 488);
    } finally { await f.close(); }
});
