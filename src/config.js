import { getBackendConnection, backendSocketUrl, getBackendService, subscribeBackend } from './runtime/backend/connection.js';

// These describe the window's selected connection, never a compile-time server.
// A manual backend switch starts a fresh window runtime at the connection boundary.
export const BASE_BACKEND_URL = getBackendConnection().url;
export let WEBSOCKET_URL = backendSocketUrl('ws');
export let REALTIME_VOICE_WEBSOCKET_URL = backendSocketUrl('ws/realtime');
subscribeBackend(() => {
    WEBSOCKET_URL = backendSocketUrl('ws');
    REALTIME_VOICE_WEBSOCKET_URL = backendSocketUrl('ws/realtime');
});

export const apiEndpoint = {
    CHATBOX_ENDPOINT: '/chat/chatbox',
    UPLOAD_ENDPOINT: '/upload/',
    CHAT_MESSAGES_ENDPOINT: '/chat/messages',
    CHAT_MESSAGE_CONFIG_ENDPOINT: '/chat/message-config',
    CHAT_MESSAGE_SUMMARIES_ENDPOINT: '/chat/messages/summaries',
    CHAT_MESSAGE_MAP_ENDPOINT: '/chat/messages/map',
    CHAT_MESSAGE_MAP_SEARCH_ENDPOINT: '/chat/messages/map/search',
    CHAT_MESSAGE_MAP_DETAIL_ENDPOINT: '/chat/messages/map/detail',
    CHAT_MESSAGE_MAP_ACTIVATE_ENDPOINT: '/chat/messages/map/activate',
    CHAT_RUNTIME_TIMELINE_ENDPOINT: '/chat/runtime-timeline',
    CHAT_MESSAGES_BATCH_ENDPOINT: '/chat/messages/batch',
    CHAT_CONTEXT_STATE_DETAIL_ENDPOINT: '/chat/context/state-detail',
    CHAT_CONTEXT_DEBUG_ENDPOINT: '/chat/context/debug',
    CHAT_COMPACTION_RUNS_ENDPOINT: '/chat/compaction-runs',
    CHAT_MODELS_ENDPOINT: '/chat/models',
    CHAT_CONVERSATIONS_ENDPOINT: '/chat/conversations',
    CHAT_STORIES_ENDPOINT: '/chat/stories',
    STORIES_ENDPOINT: '/stories',
    AGENT_SESSIONS_ENDPOINT: '/chat/agent-sessions',
    CHAT_WIDGETS_ENDPOINT: '/chat/widgets',
    WORKSPACES_ENDPOINT: '/workspace',
    REMOTE_WORKSPACES_ENDPOINT: '/workspace/remote',
    DASHBOARD_ENDPOINT: '/dashboard',
    LOGIN_ENDPOINT: '/user/login',
    LOGOUT_ENDPOINT: '/user/logout',
    USER_INFO_ENDPOINT: '/user/info',
    USER_PASSWORD_ENDPOINT: '/user/password',
    USER_REVOKE_SESSIONS_ENDPOINT: '/user/sessions/revoke-all',
    SESSION_REFRESH_ENDPOINT: '/user/session/refresh',
    ADMIN_USERS_ENDPOINT: '/user/admin/users',
    ADMIN_TOOL_CATALOG_ENDPOINT: '/user/admin/tool-catalog',
    DOCUMENT_ENDPOINT: '/document',
    TASKS_ENDPOINT: '/tasks',
    get SETTING_TABS_ENDPOINT() { return getBackendService('settings', '/setting/tabs'); },
    ASR_ENDPOINT: '/asr',
    NOTIFICATION_TYPES_ENDPOINT: '/notification/types',
    NOTIFICATION_PENDING_ENDPOINT: '/notification/pending',
};
