import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
await mkdir(path.join(root, 'temp'), { recursive: true });
const entry = path.join(root, 'temp', 'backend-connections-test.mjs');
await build({ stdin: { contents: `export { default as api } from './src/lib/apiClient.js'; export * from './src/runtime/backend/connection.js'; export * as channel from './src/runtime/transport/channel.js';`, resolveDir: root }, outfile: entry, bundle: true, platform: 'node', format: 'esm', packages: 'external', alias: { '@': path.join(root, 'src') } });
class Storage {
    constructor() { this.values = new Map(); }
    getItem(key) { return this.values.get(key) ?? null; }
    setItem(key, value) { this.values.set(key, String(value)); }
    removeItem(key) { this.values.delete(key); }
}
const localStorage = new Storage(), sessionStorage = new Storage(), navigations = [];
const browser = new EventTarget();
browser.localStorage = localStorage;
browser.sessionStorage = sessionStorage;
browser.location = { origin: 'https://client.example', pathname: '/chat', search: '', hash: '', assign: (url) => navigations.push(url), replace: (url) => navigations.push(url) };
globalThis.window = browser;
Object.defineProperty(globalThis, 'navigator', { value: { language: 'zh-CN' }, configurable: true });
const runtime = await import(pathToFileURL(entry).href);

test('selected backend is persisted and remains unchanged until an explicit switch', async () => {
    assert.equal(runtime.getBackendConnection().id, 'default');
    runtime.saveBackendProfile({ id: 'a', title: '后端 A', url: 'https://a.example/api/' });
    runtime.saveBackendProfile({ id: 'b', title: '后端 B', url: 'https://b.example' });
    assert.equal(runtime.getBackendConnection().id, 'default');
    await runtime.switchBackend('a', { reload: false });
    assert.equal(JSON.parse(localStorage.getItem(runtime.BACKEND_STORAGE_KEY)).activeId, 'a');
    assert.equal(runtime.readBackendProfiles().activeId, 'a');
    assert.equal(runtime.getBackendConnection().url, 'https://a.example/api');
    assert.throws(() => runtime.saveBackendProfile({ id: 'a', title: 'replacement', url: 'https://evil.example' }), /新建|不可修改|新增/);
    assert.throws(() => runtime.deleteBackendProfile('a'), /切换/);
});

test('tokens, resources and identical business IDs are isolated by backend and user', async () => {
    runtime.setConnectionToken('token-a'); runtime.setConnectionUserId('7'); runtime.setResourceTicket('resource-a');
    const aKey = runtime.backendStorageKey('document:same-id');
    const image = runtime.authorizedResourceUrl('https://a.example/api/upload/image-1');
    assert.match(image, /client_ticket=resource-a/);
    await runtime.switchBackend('b', { reload: false });
    assert.equal(runtime.getConnectionToken(), '');
    runtime.setConnectionUserId('7');
    assert.notEqual(runtime.backendStorageKey('document:same-id'), aKey);
    assert.equal(runtime.authorizedResourceUrl('https://a.example/api/upload/image-1'), 'https://a.example/api/upload/image-1');
    assert.equal(sessionStorage.getItem('cwm:backend-token:a'), 'token-a');
    assert.equal(localStorage.getItem(runtime.BACKEND_STORAGE_KEY).includes('token-a'), false);
});

test('renaming the selected connection notifies its title without switching or resetting credentials', () => {
    const previousToken = runtime.getConnectionToken(), previousResource = runtime.getResourceTicket(), previousUser = runtime.getConnectionUserId();
    runtime.setConnectionToken('rename-session-token'); runtime.setResourceTicket('rename-resource-ticket');
    const before = runtime.getBackendConnection();
    const token = runtime.getConnectionToken();
    const resource = runtime.getResourceTicket();
    const manifest = runtime.getBackendManifest();
    const notices = [];
    let switches = 0;
    const off = runtime.subscribeBackend(() => notices.push(runtime.getBackendConnection()));
    const switched = () => { switches += 1; };
    window.addEventListener(runtime.BACKEND_CHANGE_EVENT, switched);
    try {
        runtime.saveBackendProfile({ id: before.id, title: '重新命名的当前连接', url: before.url });
        assert.deepEqual(runtime.getBackendConnection(), { ...before, title: '重新命名的当前连接' });
        assert.equal(notices.length, 1);
        assert.equal(notices[0].title, '重新命名的当前连接');
        assert.equal(runtime.getConnectionToken(), token);
        assert.equal(runtime.getResourceTicket(), resource);
        assert.equal(runtime.getBackendManifest(), manifest);
        assert.equal(switches, 0);
        assert.equal(JSON.parse(localStorage.getItem(runtime.BACKEND_STORAGE_KEY)).activeId, before.id);
    } finally {
        off(); window.removeEventListener(runtime.BACKEND_CHANGE_EVENT, switched);
        runtime.saveBackendProfile(before);
        runtime.setConnectionToken(previousToken); runtime.setResourceTicket(previousResource); runtime.setConnectionUserId(previousUser);
    }
});

test('service origins, URL prefixes and socket paths come from the selected connection', async () => {
    await runtime.switchBackend('a', { reload: false });
    runtime.setBackendManifest({ transports: { socket: '/ws', voice: '/ws/realtime' } });
    assert.equal(runtime.backendApiUrl('/user/info'), 'https://a.example/api/user/info');
    assert.equal(runtime.backendSocketUrl('ws'), 'wss://a.example/ws');
    assert.equal(runtime.backendSocketUrl('ws/realtime'), 'wss://a.example/ws/realtime');
    assert.throws(() => runtime.backendApiUrl('https://b.example/user/info'), /选定/);
    assert.throws(() => runtime.backendApiUrl('/%2e%2e/user/info'), /选定/);
    assert.throws(() => runtime.normalizeBackendUrl('https://user:password@a.example'), /HTTP/);
    assert.equal(runtime.normalizeBackendUrl('/'), '/');
});

test('a missing saved selection is retained for recovery instead of silently choosing the default', () => {
    const previous = localStorage.getItem(runtime.BACKEND_STORAGE_KEY);
    const state = JSON.parse(previous);
    state.activeId = 'missing-backend';
    localStorage.setItem(runtime.BACKEND_STORAGE_KEY, JSON.stringify(state));
    assert.equal(runtime.readBackendProfiles().activeId, 'missing-backend');
    localStorage.setItem(runtime.BACKEND_STORAGE_KEY, previous);
});

test('ordinary HTTP requests carry only the active backend credentials', async () => {
    runtime.api.defaults.adapter = async (config) => ({ status: 200, statusText: 'OK', headers: {}, config, data: { success: true, data: { url: config.url, auth: config.headers.Authorization, cookie: config.withCredentials } } });
    const response = await runtime.api.get('/user/info');
    assert.equal(response.url, 'https://a.example/api/user/info');
    assert.equal(response.auth, 'Bearer token-a');
    assert.equal(response.cookie, false);
});

test('an old in-flight response cannot redirect or overwrite the newly selected backend', async () => {
    let finish;
    runtime.api.defaults.adapter = (config) => new Promise((resolve) => { finish = () => resolve({ status: 200, headers: {}, config, data: { success: false, code: 401, msg: 'expired' } }); });
    const request = runtime.api.get('/user/info');
    await new Promise((resolve) => setImmediate(resolve));
    const old = runtime.getBackendConnection();
    await runtime.switchBackend('b', { reload: false });
    finish();
    await assert.rejects(request, /changed|canceled/i);
    assert.equal(runtime.isCurrentConnection(old), false);
    assert.deepEqual(navigations, []);
});

test('offline messages are discarded across backend boundaries and cannot enter the new socket', async () => {
    runtime.channel.setRealtimeTransport(null);
    runtime.channel.sendRealtimeEvent({ event: 'turn.start', event_id: 'old' });
    await runtime.switchBackend('a', { reload: false });
    const sent = [];
    runtime.channel.setRealtimeTransport({ isOpen: true, sendEvent: (value) => sent.push(value), close() {} });
    assert.equal(runtime.channel.flushRealtimeEvents(), 0);
    assert.deepEqual(sent, []);
    assert.equal(runtime.channel.sendRealtimeEvent({ event_id: 'new' }), true);
    assert.deepEqual(sent, [{ event_id: 'new' }]);
});

test('unsynchronized state can block a switch before persistence or navigation changes', async () => {
    const release = runtime.beforeBackendSwitch(async () => { throw new Error('Unsynchronized document'); });
    await assert.rejects(runtime.switchBackend('b', { reload: false }), /Unsynchronized/);
    assert.equal(runtime.getBackendConnection().id, 'a');
    assert.equal(runtime.readBackendProfiles().activeId, 'a');
    release();
    await runtime.switchBackend('b');
    assert.deepEqual(navigations, ['/chat']);
});

test('an old account response cannot overwrite credentials after SPA login', async () => {
    const previousToken = runtime.getConnectionToken(), previousUser = runtime.getConnectionUserId();
    const before = navigations.length;
    let finish;
    runtime.setConnectionToken('old-account-token');
    runtime.api.defaults.adapter = config => config.url.endsWith('/user/login')
        ? Promise.resolve({status: 200, headers: {}, config, data: {success: true, data: {accessToken: 'new-account-token', userId: 'new-user'}}})
        : new Promise(resolve => { finish = () => resolve({status: 200, headers: {}, config, data: {success: true, data: {accessToken: 'old-account-token', userId: 'old-user'}}}); });
    try {
        const old = runtime.api.post('/client/session');
        await new Promise(resolve => setImmediate(resolve));
        await runtime.api.post('/user/login', {});
        finish();
        await assert.rejects(old, /changed|canceled/i);
        assert.equal(runtime.getConnectionToken(), 'new-account-token');
        assert.equal(runtime.getConnectionUserId(), 'new-user');
        assert.equal(navigations.length, before);
    } finally {
        runtime.setConnectionToken(previousToken); runtime.setConnectionUserId(previousUser);
    }
});

test('a successful SPA login restores future unauthorized redirects', async () => {
    const previousToken = runtime.getConnectionToken(), previousUser = runtime.getConnectionUserId();
    const before = navigations.length;
    runtime.api.defaults.adapter = async config => ({status: 200, headers: {}, config, data: config.url.endsWith('/user/login')
        ? {success: true, data: {accessToken: 'renewed-token'}} : {success: false, code: 401, msg: 'expired'}});
    try {
        await assert.rejects(runtime.api.get('/user/info'), /Authentication required/);
        await runtime.api.post('/user/login', {});
        await assert.rejects(runtime.api.get('/user/info'), /Authentication required/);
        assert.equal(navigations.length - before, 2);
    } finally {
        runtime.setConnectionToken(previousToken); runtime.setConnectionUserId(previousUser);
    }
});

test('remembered login survives a new browser session and keeps renewed credentials persistent', async () => {
    const scope = runtime.getBackendConnection();
    const key = `cwm:backend-token:${scope.id}`;
    const originalSessionStorage = window.sessionStorage;
    let token = 'remembered-login';
    const requests = [];
    runtime.api.defaults.adapter = async config => {
        requests.push(config);
        return {status: 200, headers: {}, config, data: {success: true, data: {accessToken: token}}};
    };
    try {
        await runtime.api.post('/user/login', {username: 'user', password: 'digest', rememberMe: true});
        assert.equal(localStorage.getItem(key), token);
        window.sessionStorage = new Storage();
        assert.equal(runtime.getConnectionToken(), token, 'closing the browser removes tab storage only');
        await runtime.api.post('/client/session');
        assert.equal(requests.at(-1).headers.Authorization, `Bearer ${token}`);
        assert.equal(localStorage.getItem(key), token, 'session bootstrap retains the remember choice');

        token = 'renewed-remembered-login';
        await runtime.api.post('/user/session/refresh');
        window.sessionStorage = new Storage();
        assert.equal(runtime.getConnectionToken(), token, 'a new browser session reads the renewed token');
        await runtime.switchBackend(scope.id === 'a' ? 'b' : 'a', {reload: false});
        assert.notEqual(runtime.getConnectionToken(), token, 'other backends cannot inherit remembered credentials');
        await runtime.switchBackend(scope.id, {reload: false});
        assert.equal(runtime.getConnectionToken(), token);
    } finally {
        runtime.setConnectionToken('');
        window.sessionStorage = originalSessionStorage;
        runtime.setConnectionToken('');
    }
});

test('login persistence follows form data and an unchecked login removes earlier remembered credentials', async () => {
    const key = `cwm:backend-token:${runtime.getBackendConnection().id}`;
    const originalSessionStorage = window.sessionStorage;
    runtime.api.defaults.adapter = async config => ({status: 200, headers: {}, config,
        data: {success: true, data: {accessToken: 'form-login'}}});
    try {
        for (const body of [new URLSearchParams({rememberMe: 'true'}), 'rememberMe=true', {rememberMe: true}]) {
            await runtime.api.post('/user/login', body);
            assert.equal(localStorage.getItem(key), 'form-login');
        }
        await runtime.api.post('/user/login', {rememberMe: false});
        assert.equal(runtime.getConnectionToken(), 'form-login');
        assert.equal(localStorage.getItem(key), null);
        await runtime.api.post('/user/session/refresh');
        assert.equal(localStorage.getItem(key), null, 'renewal cannot opt a temporary login into persistence');
        window.sessionStorage = new Storage();
        assert.equal(runtime.getConnectionToken(), '');
    } finally {
        window.sessionStorage = originalSessionStorage;
        runtime.setConnectionToken('');
    }
});

test('failed login preserves the current remember choice and expiration clears both credential stores', async () => {
    const scope = runtime.getBackendConnection();
    const key = `cwm:backend-token:${scope.id}`;
    runtime.setConnectionToken('remembered-until-expiration', scope, {rememberMe: true});
    runtime.api.defaults.adapter = async config => ({status: 200, headers: {}, config,
        data: {success: false, code: 401, msg: 'expired'}});
    await assert.rejects(runtime.api.post('/user/login', {rememberMe: false}, {skipAuthCheck: true}), /expired/);
    assert.equal(localStorage.getItem(key), 'remembered-until-expiration');
    await assert.rejects(runtime.api.get('/user/info'), /Authentication required/);
    assert.equal(localStorage.getItem(key), null);
    assert.equal(window.sessionStorage.getItem(key), null);
    assert.equal(runtime.getConnectionToken(), '');
});

test('clearing or deleting a backend removes its remembered token and temporary resource credentials', () => {
    const scope = runtime.saveBackendProfile({id: 'remembered-delete', url: 'https://remembered.example/api'});
    const key = `cwm:backend-token:${scope.id}`;
    runtime.setConnectionToken('remembered-delete-token', scope, {rememberMe: true});
    runtime.setResourceTicket('resource', scope);
    runtime.setConnectionUserId('7', scope);
    runtime.setConnectionToken('', scope);
    assert.equal(localStorage.getItem(key), null);
    assert.equal(runtime.getResourceTicket(scope), '');
    runtime.setConnectionToken('remembered-delete-token', scope, {rememberMe: true});
    runtime.deleteBackendProfile(scope.id);
    assert.equal(localStorage.getItem(key), null);
    assert.equal(runtime.getConnectionToken(scope), '');
});
