import {
    BACKEND_MANAGE_EVENT, deleteBackendProfile, getBackendConnection,
    saveBackendProfile, subscribeBackend, switchBackend, backendStorageKey,
    isCurrentConnection, setConnectionToken,
} from './connection.js';
import { backendConnectionProbes } from './connectionProbes.js';
import { getLocalSetting, setLocalSetting } from '../../lib/tools.jsx';

const LOCAL_EVENT = 'chat-local-setting-change';
function storageKey(key, options) {
    if (typeof key !== 'string' || !key || key.length > 200 || ['__proto__', 'prototype', 'constructor'].includes(key))
        throw new Error('客户端设置键无效。');
    const scope = options?.scope || 'device';
    if (scope === 'backend-user') return backendStorageKey(key);
    if (scope === 'backend') return backendStorageKey(key, 'shared');
    // Backend descriptions may name device preferences, never connection-owned
    // storage. A scoped preference is always wrapped with the current identity.
    if (scope !== 'device' || !/^[A-Za-z][A-Za-z0-9._-]*$/.test(key))
        throw new Error('此设置不能访问客户端保留的存储空间。');
    return key;
}
export const clientAdapter = {
    read: async (key, options) => key === 'backends' ? {
        items: backendConnectionProbes.read().map((profile) => ({ ...profile, active: profile.id === getBackendConnection().id })),
    } : getLocalSetting(storageKey(key, options), undefined),
    write: async (key, value, options) => { setLocalSetting(storageKey(key, options), value); return value; },
    invoke: async (name, payload = {}, options = {}) => {
        if (name === 'backend.probe') return backendConnectionProbes.run({ profileId: payload.profileId, signal: options.signal, onProgress: options.onProgress });
        if (name === 'backend.save') return saveBackendProfile(payload);
        if (name === 'backend.delete') return deleteBackendProfile(payload.profileId);
        if (name === 'backend.switch') return switchBackend(payload.profileId);
        if (name === 'backend.manage') { window.dispatchEvent(new CustomEvent(BACKEND_MANAGE_EVENT)); return {}; }
        if (name === 'client.local-settings') { setLocalSetting(storageKey(payload.key, payload), payload.value); return payload.value; }
        if (name === 'conversation.compaction.open') {
            if (!payload.conversationId) throw new Error('请先打开一个会话。');
            const {openCompactionRuns, openHistoryCompaction} = await import('../../features/chat/context/compactionRuns.js');
            if (payload.mode === 'start') openHistoryCompaction(payload.conversationId);
            else openCompactionRuns({conversationId: payload.conversationId});
            return {};
        }
        if (name === 'conversation.context.changed') {
            if (!payload.conversationId || !Number.isInteger(payload.state?.contextRevision))
                throw new Error('上下文操作返回的状态无效。');
            const {emitEvent} = await import('../../context/useEventStore.jsx');
            emitEvent({event: 'context.state.changed', payload: payload.state,
                conversationId: payload.conversationId, localOnly: true});
            return {};
        }
        if (name === 'auth.logout') {
            const scope = getBackendConnection();
            const { default: api } = await import('../../lib/apiClient.js');
            if (!isCurrentConnection(scope)) throw new Error('后端连接已切换。');
            await api.get('/user/logout');
            if (!isCurrentConnection(scope)) throw new Error('后端连接已切换。');
            setConnectionToken('', scope);
            window.location.assign('/login');
            return {};
        }
        if (name === 'notification.permission') {
            const module = await import('../../features/notification/systemNotifications.js');
            if (payload.enabled === false) module.setSystemNotificationsEnabled(false);
            else await module.requestSystemNotificationPermission();
            return module.systemNotificationState();
        }
        throw new Error(`客户端不支持此操作：${name}`);
    },
    subscribe: (callback) => {
        const off = subscribeBackend(callback);
        const offProbes = backendConnectionProbes.subscribe(callback);
        window.addEventListener(LOCAL_EVENT, callback);
        window.addEventListener('storage', callback);
        return () => { off(); offProbes(); window.removeEventListener(LOCAL_EVENT, callback); window.removeEventListener('storage', callback); };
    },
};
export default clientAdapter;
