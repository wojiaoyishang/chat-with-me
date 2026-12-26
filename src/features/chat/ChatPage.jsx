import { createMessageStreamBatch, MESSAGE_STREAM_EVENTS } from './page/utils/messageStreamBatch.js';
import {MarkdownRenderBudgetContext} from '@/components/markdown/markdownRenderBudget.js';
import { createAppendSynchronizer, linkSeededMessage, needsAssistantSnapshot, reconcileAppendedHistory, reconcileBranchWindow } from './page/utils/appendedHistory.js';
import { projectMessageDeletion } from './page/utils/messageDeletion.js';
import { ConversationOptionsWriter } from './page/utils/conversationOptions.js';
import { getBackendConnection, isCurrentConnection } from '@/runtime/backend/connection.js';
import { openChatWindow } from './page/openChatWindow.js';
import { Loader2, Mic, MicOff, Minimize2, PhoneOff, X } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { useImmer } from 'use-immer';
import { produce } from 'immer';
import {
    generateUUID,
    getLocalSetting,
    MESSAGE_NAVIGATOR_SETTING_KEY,
    useIsMobile,
    useLocalSetting,
} from '@/lib/tools.jsx';
import { toast } from 'sonner';
import { emitEvent, onEvent } from '@/context/useEventStore.jsx';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import apiClient from '@/lib/apiClient.js';
import { apiEndpoint } from '@/config.js';
import { DeleteConfirmDialog } from '@/components/ui/DeleteConfirmDialog';
import RuntimeInspectorDialog from '@/features/chat/page/components/RuntimeInspectorDialog.jsx';
import RemoteSettingsPanel from '@/features/settings-runtime/RemoteSettingsPanel.jsx';
import useRuntimeInspector from '@/features/chat/page/hooks/useRuntimeInspector.js';
import useMessageNavigation from '@/features/chat/page/hooks/useMessageNavigation.js';
import QuickUserMessageNavigator from '@/features/chat/page/components/QuickUserMessageNavigator.jsx';
import StoryReader from '@/features/story/StoryReader.jsx';
import { upsertStoryPart } from '@/features/story/storyLibraryState.js';
import useConversationFreeze from './freeze/useConversationFreeze.js';
import ConversationFreezeNotice from './freeze/ConversationFreezeNotice.jsx';
import {ConversationFreezeContext} from './freeze/ConversationFreezeContext.jsx';
import { ExecutionHost } from '@/features/execution';
import { clearWorkspaceTransfers, upsertWorkspaceTransfer } from '@/features/workspace/useWorkspaceTransferStore.js';
import { getVisionAttachmentIds, normalizeAttachmentList } from './attachmentVision.js';
import { normalizeRemoteChatModel } from './modelCapabilities.js';
import { WidgetPresentationProvider } from './widgets/WidgetPresentationContext.jsx';
import { RealtimeVoiceSurface, useRealtimeVoiceConversation } from './voice/index.js';
import ChatHistoryViewport from './page/components/ChatHistoryViewport.jsx';
import AvatarScenePanel from '@/features/avatar-scene/AvatarScenePanel.jsx';
import useImmersiveComposer from '@/features/avatar-scene/useImmersiveComposer.js';
import { Button } from '@/components/ui/button';
import { useBrowserBackLayer } from '@/lib/browserHistoryLayers.js';
import {
    getMessageSummaryAppendCursor,
    mergeMessageSummaryItems,
} from '@/features/chat/page/utils/messageSummaries.js';
import {
    mergeLiveMessageWithSnapshot,
    reconcileHistorySnapshotWithLiveState,
    restoreMissingStreamTail,
} from '@/features/chat/page/utils/liveMessageReconcile.js';
import {
    applyMessageConfigUpdate,
    mergeMessageConfig,
    mergeMessageContextState,
    preserveReplacementContextStatus,
} from '@/features/chat/page/utils/messageConfigUpdates.js';
import {pendingBodyForwarding} from '@/features/chat/page/utils/bodyForwardingStatus.js';

import {
    ChatBox,
    ChatHeader,
    LoadingFailedScreen,
    LoadingScreen,
    MessageContainer,
    ResizeHandles,
    RightSidebar,
    ScrollToBottomButton,
    SpeechPlayer,
    SpeechSubtitleOverlay,
    hasNetworkDatabaseConflict,
    mergeNetworkData,
    removeNetworkData,
    useChatScroll,
    useChatWindowMode,
    useFileUpload,
    useChatSpeech,
} from '@/features/chat';

const VOICE_RECOGNITION_ENGINE_SETTING_KEY = 'VoiceRecognitionEngine';
const VOICE_RECOGNITION_LANGUAGE_SETTING_KEY = 'VoiceRecognitionLanguage';
const MESSAGE_SUMMARY_PAGE_SIZE = 500;
const HISTORY_PAGE_SIZE = 20;
const HISTORY_AUTO_LOAD_ROOT_MARGIN = '260px 0px 0px 0px';
const isCancelledChatRead = error => error?.code === 'ERR_CANCELED' || error?.name === 'AbortError'
    || error?.isAuthRedirect;

const normalizeVoiceRecognitionEngine = (value) => {
    return String(value || 'remote').toLowerCase() === 'local' ? 'local' : 'remote';
};

const getBrowserSpeechRecognitionConstructor = () => {
    if (typeof window === 'undefined') return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

const normalizeSpeechRecognitionLanguage = (language) => {
    const value = String(language || '').trim();
    if (!value) return 'en-US';
    if (value.toLowerCase().startsWith('zh')) return 'zh-CN';
    if (value.toLowerCase().startsWith('en')) return 'en-US';
    return value;
};

const ASR_AUDIO_MIME_TYPE = 'audio/mpeg';
const ASR_DEFAULT_TIMEOUT_MS = 5000;
const ASR_POLL_INTERVAL_MS = 1000;

const sleep = (delay) =>
    new Promise((resolve) => {
        const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
        timer(resolve, delay);
    });

const getAsrEndpoint = () => String(apiEndpoint?.ASR_ENDPOINT || '').trim();

const joinAsrTaskEndpoint = (endpoint, id) => {
    const baseEndpoint = String(endpoint || '').replace(/\/+$/, '');
    return `${baseEndpoint}/${encodeURIComponent(String(id))}`;
};

const hasAsrText = (data) =>
    data &&
    typeof data === 'object' &&
    Object.prototype.hasOwnProperty.call(data, 'text') &&
    data.text !== null &&
    data.text !== undefined;

const isAsrFinished = (data) => data?.finish === true || hasAsrText(data);

const getAsrTextResult = (data) => {
    if (!hasAsrText(data)) return null;
    return { text: String(data.text ?? '') };
};

const getAsrTimeout = (data) => {
    const timeout = Number(data?.timeout);
    return Number.isFinite(timeout) && timeout >= 0 ? timeout : ASR_DEFAULT_TIMEOUT_MS;
};

const getPcm16kRequestBody = (payload) => {
    const buffer = payload?.pcm16kBuffer;

    if (buffer instanceof ArrayBuffer) {
        return typeof Blob !== 'undefined' ? new Blob([buffer], { type: ASR_AUDIO_MIME_TYPE }) : buffer;
    }

    if (ArrayBuffer.isView(payload?.pcm16k)) {
        const pcm16k = payload.pcm16k;
        const pcmBuffer = pcm16k.buffer.slice(pcm16k.byteOffset, pcm16k.byteOffset + pcm16k.byteLength);
        return typeof Blob !== 'undefined' ? new Blob([pcmBuffer], { type: ASR_AUDIO_MIME_TYPE }) : pcmBuffer;
    }

    if (payload?.blob) {
        return payload.blob;
    }

    return null;
};

const translateWithFallback = (t, key, fallback, options) => {
    const translated = t(key, options);
    return translated && translated !== key ? translated : fallback;
};

// ========== 主组件 ==========
function ChatPage({
    conversationId,
    documentId,
    pageType,
    onNewConversationId,
    showWindowButton = true,
    standaloneWindow = false,
    showMinimizeButton = false, // 是否显示最小化按钮（默认为 false）
    onMinimize, // 最小化按钮点击回调
    visible = true, // 是否显示整个 ChatPage（默认为 true，变化时带动画）
    onWindowModeChange, // 窗口化模式变化回调
    settingsRefreshVersions = {}, // 设置页关闭后按 scope 触发的定向刷新版本
}) {
    const { t, i18n } = useTranslation();
    const routeLocation = useLocation();
    const conversationFreeze = useConversationFreeze(conversationId);
    const canMutateConversation = conversationFreeze.canMutate;
    const isViewportActive = visible && (
        /^\/chat-window(?:\/|$)/.test(routeLocation.pathname) ||
        (pageType === 'doc'
            ? /^\/doc(?:\/|$)/.test(routeLocation.pathname)
            : /^\/chat(?:\/|$)/.test(routeLocation.pathname) && !routeLocation.pathname.endsWith('/message-map'))
    );
    const isViewportActiveRef = useRef(isViewportActive);
    isViewportActiveRef.current = isViewportActive;
    const chatPageRef = useRef(null);
    const messagesContainerRef = useRef(null);
    const currentTurnIdempotencyKeyRef = useRef(generateUUID());
    const realtimeVoiceStartInFlightRef = useRef(false);
    const turnSubmissionRef = useRef(null);
    const [turnSubmission, setTurnSubmission] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingError, setIsLoadingError] = useState(false);
    const retryMessagesRef = useRef(null);
    const [isModelPopoverOpen, setIsModelPopoverOpen] = useState(false);
    const [randomMark, setRandomMark] = useState(null);
    const errorToastsIds = useRef(new Map());
    const isMessageLoadedRef = useRef(false);

    const [messagesOrder, setMessagesOrder] = useState([]);
    const [messages, setMessages] = useImmer({});
    const forwardingPending = useMemo(() => pendingBodyForwarding(messages, messagesOrder), [messages, messagesOrder]);
    const messagesRef = useRef({});
    const streamBatchRef = useRef(null);
    const reportMessageRenderCost = useCallback(duration => streamBatchRef.current?.observeRenderCost(duration), []);
    const messagesOrderRef = useRef([]);
    // HTTP history snapshots are durable but can lag behind the WebSocket stream.
    // Keep an explicit record of message ids touched by a live Run so history
    // navigation/reconcile can never roll their visible content/order backwards.
    const liveStreamMessageIdsRef = useRef(new Set());
    const liveStreamRunMessagesRef = useRef(new Map());
    const lastHydratedConversationIdRef = useRef(null);

    const [showQuickUserMessageNavigator] = useLocalSetting(MESSAGE_NAVIGATOR_SETTING_KEY, true);
    const [messageSummaries, setMessageSummaries] = useState([]);
    const [messageSummaryLoading, setMessageSummaryLoading] = useState(false);
    const {
        open: runtimeInspectorOpen,
        document: runtimeInspectorDocument,
        loading: runtimeInspectorLoading,
        error: runtimeInspectorError,
        stale: runtimeInspectorStale,
        activeTab: runtimeInspectorActiveTab,
        modelCallLoadingId: runtimeInspectorModelCallLoadingId,
        toolCallLoadingId: runtimeInspectorToolCallLoadingId,
        isOpenRef: runtimeInspectorOpenRef,
        openInspector,
        closeInspector,
        markStale: markRuntimeInspectorStale,
        selectTab: selectRuntimeInspectorTab,
        refresh: refreshRuntimeInspector,
        loadModelCall: loadRuntimeInspectorModelCall,
        loadToolCall: loadRuntimeInspectorToolCall,
    } = useRuntimeInspector(conversationId, messagesOrder.join('|'));
    const [activeVisibleMessageId, setActiveVisibleMessageId] = useState(null);
    const [highlightedMessageId, setHighlightedMessageId] = useState(null);
    const messageDeepLinkHandledRef = useRef('');
    const [isMessageNavigatorWide, setIsMessageNavigatorWide] = useState(true);
    const summaryRequestVersionRef = useRef(0);
    const messageSummariesRef = useRef([]);
    const messageSummaryFingerprintRef = useRef(null);
    const messageSummaryTailIdRef = useRef(null);
    const historyNavigationLockedRef = useRef(false);
    const restoreLatestMessagesRef = useRef(null);
    const historyLoadInFlightRef = useRef(null);
    const historyWindowReadRef = useRef(null);
    const [hasLaterHistory, setHasLaterHistory] = useState(false);
    const [isLoadingLaterHistory, setIsLoadingLaterHistory] = useState(false);
    const [isLoadingMoreHistory, setIsLoadingMoreHistory] = useState(false);
    const [historyAutoLoadReady, setHistoryAutoLoadReady] = useState(false);

    const isMobile = useIsMobile();
    const [previewModel, setPreviewModel] = useState(null);
    const [isNewConversationId, setIsNewConversationId] = useState(false);
    const isNewConversationIdRef = useRef(false);
    const activeConversationIdRef = useRef(conversationId);
    activeConversationIdRef.current = conversationId;
    const previousConversationIdRef = useRef(conversationId);
    const [isFirstMessageSend, setIsFirstMessageSend] = useState(false);

    const [models, setModels] = useState([]);
    const [loadedConversationControls, setLoadedConversationControls] = useState(null);
    const conversationControlsReady = isNewConversationIdRef.current ||
        (loadedConversationControls?.conversationId === conversationId
            && isCurrentConnection(loadedConversationControls?.connection));
    const [selectedModel, setSelectedModel] = useState({ name: t('no_models') });
    const selectedModelRef = useRef(selectedModel);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [remoteSettingsPanel, setRemoteSettingsPanel] = useState(null);
    const remoteSettingsPanelRef = useRef(null);
    useEffect(() => {
        if (remoteSettingsPanel && remoteSettingsPanel.conversationId !== conversationId) setIsSidebarOpen(false);
    }, [conversationId, remoteSettingsPanel]);
    const [advancedSettings, setAdvancedSettings] = useState([]);
    const [initialSettingValues, setInitialSettingValues] = useState({});
    const [advancedSettingsValues, setAdvancedSettingsValues] = useState({});
    const [widgetChatBoxHostElement, setWidgetChatBoxHostElement] = useState(null);
    const [settingsInstanceKey, setSettingsInstanceKey] = useState(() => `conversationless-${Date.now()}`);
    const [conversationMeta, setConversationMeta] = useState(null);
    const optionWritersRef = useRef(new Map());
    const getOptionWriter = useCallback((target) => {
        const scope = getBackendConnection();
        const key = `${scope.id}:${scope.epoch}:${target}`;
        if (!optionWritersRef.current.has(key)) {
            optionWritersRef.current.set(key, new ConversationOptionsWriter({
                save: (patch) => {
                    if (!isCurrentConnection(scope)) throw new Error('后端连接已切换，请重新打开会话设置');
                    return apiClient.patch(`/chat/conversations/${encodeURIComponent(target)}/options`, {patch});
                },
                onValues: (values) => {
                    if (!isCurrentConnection(scope) || activeConversationIdRef.current !== target) return;
                    setAdvancedSettingsValues(values);
                    setInitialSettingValues(values);
                },
                onError: (error) => toast.error(error.message || '会话设置保存失败，请重试'),
            }));
        }
        return optionWritersRef.current.get(key);
    }, []);
    useEffect(() => () => {
        for (const writer of optionWritersRef.current.values()) void writer.flush().catch(() => {});
    }, []);
    const agentConfigurationTimerRef = useRef(null);
    const pendingAgentConfigurationRef = useRef(null);
    const agentConfigurationQueueRef = useRef(Promise.resolve());
    const modelCatalogRef = useRef(models);
    modelCatalogRef.current = models;
    const applyAgentConfiguration = useCallback((data) => {
        if (data?.session?.conversationId !== activeConversationIdRef.current) return;
        setConversationMeta((current) => ({ ...current, model: data.session.model, agentSession: data.session }));
        const model = modelCatalogRef.current.find((entry) => entry.id === data.session.model);
        if (model) setSelectedModel(model);
        if (!pendingAgentConfigurationRef.current) {
            setAdvancedSettings(data.schema || []);
            setAdvancedSettingsValues(data.options || {});
            setInitialSettingValues(data.options || {});
        }
    }, []);
    const flushAgentConfiguration = useCallback(() => {
        const pending = pendingAgentConfigurationRef.current;
        pendingAgentConfigurationRef.current = null;
        if (!pending) return;
        agentConfigurationQueueRef.current = agentConfigurationQueueRef.current
            .catch(() => {})
            .then(async () => {
                const data = await apiClient.post(
                    `/chat/agent-sessions/${encodeURIComponent(pending.conversationId)}/configuration`,
                    { patch: pending.patch },
                );
                applyAgentConfiguration(data);
            })
            .catch((error) => toast.error(error.message || '子会话配置保存失败'));
    }, [applyAgentConfiguration]);
    const queueAgentConfiguration = useCallback(
        (patch) => {
            const target = activeConversationIdRef.current;
            if (!target) return;
            const current = pendingAgentConfigurationRef.current;
            if (current && current.conversationId !== target) flushAgentConfiguration();
            const previous = pendingAgentConfigurationRef.current?.patch || {};
            pendingAgentConfigurationRef.current = {
                conversationId: target,
                patch: { ...previous, ...patch, options: { ...(previous.options || {}), ...(patch.options || {}) } },
            };
            clearTimeout(agentConfigurationTimerRef.current);
            agentConfigurationTimerRef.current = setTimeout(flushAgentConfiguration, 300);
        },
        [flushAgentConfiguration],
    );
    useEffect(
        () => () => {
            clearTimeout(agentConfigurationTimerRef.current);
            flushAgentConfiguration();
        },
        [conversationId, flushAgentConfiguration],
    );
    const [contextCompactionState, setContextCompactionState] = useState({});
    const contextCompactionClearTimerRef = useRef(null);
    const [stories, setStories] = useState([]);
    const storiesLoadVersionRef = useRef(0);
    const [storyReaderOpen, setStoryReaderOpen] = useState(false);
    const [activeStory, setActiveStory] = useState(null);

    useEffect(() => {
        selectedModelRef.current = selectedModel;
    }, [selectedModel]);

    useEffect(
        () => () => {
            if (contextCompactionClearTimerRef.current) {
                clearTimeout(contextCompactionClearTimerRef.current);
                contextCompactionClearTimerRef.current = null;
            }
        },
        [],
    );

    const applyContextCompactionState = useCallback((nextState) => {
        const normalized = nextState && typeof nextState === 'object' ? nextState : {};
        if (contextCompactionClearTimerRef.current) {
            clearTimeout(contextCompactionClearTimerRef.current);
            contextCompactionClearTimerRef.current = null;
        }
        setContextCompactionState(normalized);
        const status = String(normalized?.status || '').toLowerCase();
        if (['completed', 'failed', 'discarded', 'cancelled', 'skipped'].includes(status)) {
            const delay = status === 'completed' ? 3000 : 6000;
            contextCompactionClearTimerRef.current = setTimeout(() => {
                setContextCompactionState((current) =>
                    current?.jobId && normalized?.jobId && current.jobId !== normalized.jobId ? current : {},
                );
                contextCompactionClearTimerRef.current = null;
            }, delay);
        }
    }, []);

    // 删除相关
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [pendingDeleteMsgId, setPendingDeleteMsgId] = useState(null);
    const [isDeletingMessage, setIsDeletingMessage] = useState(false);
    const messageDeletionRef = useRef(null);
    useEffect(() => {
        messageDeletionRef.current = null;
        setIsDeletingMessage(false);
        setPendingDeleteMsgId(null);
        setShowDeleteConfirm(false);
    }, [conversationId]);

    // 语音识别相关：ChatBox 负责采集真实音频和 16k PCM，ChatPage 负责最终识别/上传处理。
    const activeVoiceRecognitionEngineRef = useRef('remote');
    const browserSpeechRecognitionRef = useRef(null);

    // ========== 窗口化、滚动和上传模块 ==========
    const {
        isReady,
        isWindowMode,
        windowPos,
        windowDimensions,
        windowRef,
        isDragging,
        isDragReady,
        isResizing,
        ghostCursor,
        toggleWindowMode,
        handleDragMouseDown,
        handleDragTouchStart,
        handleDragTouchMove,
        handleDragTouchEnd,
        handleResizeMouseDown,
        handleResizeTouchStart,
    } = useChatWindowMode({ onWindowModeChange });

    const {
        showScrollToBottomButton,
        setShowScrollToBottomButton,
        isAutoScrollEnabledRef,
        pendingScrollRef,
        checkScrollPosition,
        smoothScrollToBottom,
        executePendingScroll,
        requestScrollToBottom,
        handleScrollToBottomClick,
        updateStreamingStatus,
        handleChatBoxHeightChange,
    } = useChatScroll(messagesContainerRef, isViewportActive);

    const openIndependentChat = useCallback(() => {
        if (standaloneWindow) return;
        if (!openChatWindow({ conversationId, documentId })) toast.error(t('chatWindow.blocked'));
    }, [standaloneWindow, conversationId, documentId, t]);
    const handleWindowMode = () => {
        if (isMobile) toggleWindowMode();
        else openIndependentChat();
    };

    const markLiveStreamMessages = useCallback((messageIds, runId = null) => {
        const normalizedIds = (Array.isArray(messageIds) ? messageIds : [messageIds])
            .map((value) => String(value || '').trim())
            .filter(Boolean);
        if (!normalizedIds.length) return;

        normalizedIds.forEach((messageId) => liveStreamMessageIdsRef.current.add(messageId));
        const normalizedRunId = String(runId || '').trim();
        if (!normalizedRunId) return;
        const runMessages = liveStreamRunMessagesRef.current.get(normalizedRunId) || new Set();
        normalizedIds.forEach((messageId) => runMessages.add(messageId));
        liveStreamRunMessagesRef.current.set(normalizedRunId, runMessages);
    }, []);

    const clearLiveStreamRun = useCallback((runId = null) => {
        const normalizedRunId = String(runId || '').trim();
        if (!normalizedRunId) return;
        const runMessages = liveStreamRunMessagesRef.current.get(normalizedRunId);
        if (!runMessages) return;
        liveStreamRunMessagesRef.current.delete(normalizedRunId);
        runMessages.forEach((messageId) => {
            const stillOwned = Array.from(liveStreamRunMessagesRef.current.values()).some((messageIds) =>
                messageIds.has(messageId),
            );
            if (!stillOwned) liveStreamMessageIdsRef.current.delete(messageId);
        });
    }, []);

    const ensureStreamMessagesVisible = useCallback((messageIds) => {
        // When the user intentionally navigates a historical window, live output
        // must not force the current tail back into that viewport. The next
        // explicit “scroll to bottom” restores the latest chain safely instead.
        if (historyNavigationLockedRef.current) return;

        const normalizedIds = (Array.isArray(messageIds) ? messageIds : [messageIds])
            .map((value) => String(value || '').trim())
            .filter(Boolean);
        if (!normalizedIds.length) return;

        let nextOrder = messagesOrderRef.current;
        for (const messageId of normalizedIds) {
            nextOrder = restoreMissingStreamTail(nextOrder, messagesRef.current, messageId);
        }
        if (nextOrder === messagesOrderRef.current) return;
        if (
            nextOrder.length === messagesOrderRef.current.length &&
            nextOrder.every((messageId, index) => messageId === messagesOrderRef.current[index])
        )
            return;

        messagesOrderRef.current = nextOrder;
        setMessagesOrder(nextOrder);
    }, []);

    const decorateMessages = useCallback(
        (sourceMessages = {}, messageIds = Object.keys(sourceMessages)) =>
            produce(sourceMessages, (draft) => {
                messageIds.forEach((key) => {
                    const msgDraft = draft[key];
                    if (!msgDraft || typeof msgDraft !== 'object') return;
                    if (typeof msgDraft.registerComponent === 'function') return;

                    const mountPoints = {};
                    msgDraft.registerComponent = (componentKey, componentRef) => {
                        mountPoints[componentKey] = componentRef;
                    };
                    msgDraft.unregisterComponent = (componentKey) => {
                        delete mountPoints[componentKey];
                    };
                    msgDraft.getComponent = (componentKey) => mountPoints[componentKey];
                });
            }),
        [],
    );

    const loadMessageSummaries = useCallback(
        async ({ silent = false, append = false } = {}) => {
            if (!conversationId) {
                setMessageSummaries([]);
                messageSummariesRef.current = [];
                messageSummaryFingerprintRef.current = null;
                messageSummaryTailIdRef.current = null;
                return [];
            }

            const requestVersion = summaryRequestVersionRef.current + 1;
            summaryRequestVersionRef.current = requestVersion;
            if (!silent) setMessageSummaryLoading(true);

            try {
                const collected = [];
                const existingItems = append ? messageSummariesRef.current : [];
                let cursor = append ? getMessageSummaryAppendCursor(existingItems) : 0;
                let fingerprint = null;
                do {
                    const data = await apiClient.get(apiEndpoint.CHAT_MESSAGE_SUMMARIES_ENDPOINT, {
                        params: {
                            conversationId: conversationId,
                            scope: 'active',
                            cursor,
                            limit: MESSAGE_SUMMARY_PAGE_SIZE,
                            previewChars: 120,
                        },
                    });
                    if (requestVersion !== summaryRequestVersionRef.current) return [];
                    collected.push(...(data.items || []));
                    fingerprint = data.orderFingerprint || fingerprint;
                    cursor = data.nextCursor;
                } while (cursor !== null && cursor !== undefined);

                if (append && collected.length === 0) {
                    if (fingerprint) {
                        messageSummaryFingerprintRef.current = fingerprint;
                    }
                    return existingItems;
                }

                const nextItems = mergeMessageSummaryItems(existingItems, collected, { append });

                setMessageSummaries(nextItems);
                messageSummariesRef.current = nextItems;
                messageSummaryFingerprintRef.current = fingerprint;
                messageSummaryTailIdRef.current = nextItems[nextItems.length - 1]?.messageId || null;
                return nextItems;
            } catch (error) {
                if (!silent) {
                    toast.error(t('load_message_summaries_failed') || error?.message || '加载消息概览失败');
                }
                return [];
            } finally {
                if (requestVersion === summaryRequestVersionRef.current) {
                    setMessageSummaryLoading(false);
                }
            }
        },
        [conversationId, t],
    );

    // ========== Popover 相关函数 ==========
    const scrollToSelectedItem = useCallback((modelListRef) => {
        if (modelListRef?.current) {
            const selectedItem = modelListRef.current.querySelector('[data-selected="true"]');
            if (selectedItem) {
                requestAnimationFrame(() => {
                    selectedItem.scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest',
                    });
                });
            }
        }
    }, []);
    const handlePopoverOpenChange = useCallback(
        (open) => {
            setIsModelPopoverOpen(open);
            if (!open) {
                setPreviewModel(null);
            } else {
                setPreviewModel(selectedModel);
            }
        },
        [selectedModel],
    );
    const handleModelItemClick = useCallback(
        (model) => {
            if (conversationMeta?.conversationKind === 'agent_session') queueAgentConfiguration({ model: model.id });
            setSelectedModel(model);
            setAdvancedSettings(Array.isArray(model?.options) ? model.options : []);
            if (!isMobile) {
                setIsModelPopoverOpen(false);
            } else {
                setPreviewModel(model);
            }
        },
        [isMobile, conversationMeta?.conversationKind, queueAgentConfiguration],
    );
    const handleModelItemMouseEnter = useCallback(
        (model) => {
            if (!isMobile) {
                setPreviewModel(model);
            }
        },
        [isMobile],
    );

    // ========= 上传相关 =========
    const {
        uploadFiles,
        attachments,
        setAttachments,
        handleFolderDetected,
        onAttachmentRemove,
        handleImagePaste,
        handleRetryUpload,
        handleCancelUpload,
        handleFilePicker,
        handlePicPicker,
        handleSelectedFiles,
    } = useFileUpload({ conversationId, t });

    const getDefaultVoiceRecognitionEngine = useCallback(() => {
        return normalizeVoiceRecognitionEngine(getLocalSetting(VOICE_RECOGNITION_ENGINE_SETTING_KEY, 'remote'));
    }, []);

    const getDefaultVoiceRecognitionLanguage = useCallback(() => {
        const fallbackLanguage = i18n?.language || (typeof navigator !== 'undefined' ? navigator.language : 'en-US');
        return normalizeSpeechRecognitionLanguage(
            getLocalSetting(VOICE_RECOGNITION_LANGUAGE_SETTING_KEY, fallbackLanguage),
        );
    }, [i18n?.language]);

    const stopBrowserSpeechRecognition = useCallback(({ cancel = false } = {}) => {
        const current = browserSpeechRecognitionRef.current;
        if (!current) {
            return Promise.resolve({ text: '', error: null });
        }

        browserSpeechRecognitionRef.current = null;
        const { recognition, session } = current;

        return new Promise((resolve) => {
            let settled = false;
            const settle = () => {
                if (settled) return;
                settled = true;
                window.clearTimeout?.(timer);
                const text = cancel ? '' : `${session.finalTranscript} ${session.interimTranscript}`.trim();
                resolve({ text, error: session.error });
            };

            const timer = window.setTimeout?.(settle, 900);
            recognition.onend = settle;

            try {
                if (cancel) {
                    recognition.abort();
                } else {
                    recognition.stop();
                }
            } catch (error) {
                session.error = error;
                settle();
            }
        });
    }, []);

    const startBrowserSpeechRecognition = useCallback(() => {
        const SpeechRecognitionConstructor = getBrowserSpeechRecognitionConstructor();
        if (!SpeechRecognitionConstructor) {
            toast.error(t('voice_input_local_recognition_unsupported'));
            return false;
        }

        // 防止上一次异常残留的识别实例继续占用麦克风。
        stopBrowserSpeechRecognition({ cancel: true });

        const recognition = new SpeechRecognitionConstructor();
        const session = {
            finalTranscript: '',
            interimTranscript: '',
            error: null,
        };

        recognition.lang = getDefaultVoiceRecognitionLanguage();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
            let interimTranscript = '';

            for (let index = event.resultIndex; index < event.results.length; index += 1) {
                const result = event.results[index];
                const transcript = result?.[0]?.transcript || '';

                if (result?.isFinal) {
                    session.finalTranscript = `${session.finalTranscript} ${transcript}`.trim();
                } else {
                    interimTranscript = `${interimTranscript} ${transcript}`.trim();
                }
            }

            session.interimTranscript = interimTranscript;
        };

        recognition.onerror = (event) => {
            session.error = event?.error || event;
        };

        recognition.onend = () => {};

        try {
            recognition.start();
        } catch (error) {
            session.error = error;
            toast.error(t('voice_input_local_recognition_failed'));
            return false;
        }

        browserSpeechRecognitionRef.current = { recognition, session };
        return true;
    }, [getDefaultVoiceRecognitionLanguage, stopBrowserSpeechRecognition, t]);

    const handleVoiceRecordingStart = useCallback(() => {
        const engine = getDefaultVoiceRecognitionEngine();
        activeVoiceRecognitionEngineRef.current = engine;

        if (engine !== 'local') {
            return { engine: 'remote' };
        }

        const started = startBrowserSpeechRecognition();
        if (!started) {
            // 浏览器不支持 Web Speech API 或启动失败时，不打断录音，保留 PCM 给 remote 流程兜底。
            activeVoiceRecognitionEngineRef.current = 'remote';
            return { engine: 'remote', fallback: true };
        }

        return { engine: 'local' };
    }, [getDefaultVoiceRecognitionEngine, startBrowserSpeechRecognition]);

    const handleRemoteVoicePcmReady = useCallback(
        async (payload) => {
            const endpoint = getAsrEndpoint();
            if (!endpoint) {
                toast.error(
                    translateWithFallback(
                        t,
                        'voice_input_remote_recognition_not_configured',
                        'Remote voice recognition endpoint is not configured.',
                    ),
                );
                return null;
            }

            const requestBody = getPcm16kRequestBody(payload);
            if (!requestBody) {
                toast.error(
                    translateWithFallback(
                        t,
                        'voice_input_remote_recognition_no_audio',
                        'No valid voice recording was captured. Please try again.',
                    ),
                );
                return null;
            }

            try {
                const initialData = await apiClient.post(endpoint, requestBody, {
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': ASR_AUDIO_MIME_TYPE,
                    },
                });

                const initialTextResult = getAsrTextResult(initialData);
                if (initialTextResult) {
                    return initialTextResult;
                }

                if (isAsrFinished(initialData)) {
                    return null;
                }

                const taskId = initialData?.id;
                if (!taskId) {
                    throw new Error('ASR task id is missing.');
                }

                const timeout = getAsrTimeout(initialData);
                const pollingDeadline = Date.now() + timeout;
                const pollingEndpoint = joinAsrTaskEndpoint(endpoint, taskId);

                while (Date.now() < pollingDeadline) {
                    await sleep(Math.min(ASR_POLL_INTERVAL_MS, Math.max(0, pollingDeadline - Date.now())));

                    const pollingData = await apiClient.get(pollingEndpoint);
                    const pollingTextResult = getAsrTextResult(pollingData);
                    if (pollingTextResult) {
                        return pollingTextResult;
                    }

                    if (isAsrFinished(pollingData)) {
                        return null;
                    }
                }

                toast.info(
                    translateWithFallback(
                        t,
                        'voice_input_remote_recognition_timeout',
                        'Voice recognition is still processing. Please try again.',
                    ),
                );
                return null;
            } catch (error) {
                console.error('Remote voice recognition failed:', error);
                toast.error(
                    translateWithFallback(
                        t,
                        'voice_input_remote_recognition_failed',
                        `Remote voice recognition failed: ${error?.message || t('unknown_error')}`,
                        { message: error?.message || t('unknown_error') },
                    ),
                );
                return null;
            }
        },
        [t],
    );

    const handleVoicePcmReady = useCallback(
        async (payload) => {
            const engine = activeVoiceRecognitionEngineRef.current || getDefaultVoiceRecognitionEngine();

            if (engine === 'local') {
                const { text, error } = await stopBrowserSpeechRecognition({ cancel: false });
                activeVoiceRecognitionEngineRef.current = 'remote';

                if (text) {
                    return { text };
                }

                if (error && !['aborted', 'no-speech'].includes(String(error))) {
                    toast.error(t('voice_input_local_recognition_failed'));
                } else {
                    toast.info(t('voice_input_no_speech_detected'));
                }

                return null;
            }

            activeVoiceRecognitionEngineRef.current = 'remote';
            return handleRemoteVoicePcmReady(payload);
        },
        [getDefaultVoiceRecognitionEngine, handleRemoteVoicePcmReady, stopBrowserSpeechRecognition, t],
    );

    const handleVoiceRecordingCancel = useCallback(() => {
        stopBrowserSpeechRecognition({ cancel: true });
        activeVoiceRecognitionEngineRef.current = 'remote';
    }, [stopBrowserSpeechRecognition]);

    // ========= 滚动辅助 =========
    // 高频流式更新时，用户只要主动向上滚/滑，就应该立即退出自动置底，
    // 否则后续 replace/content 变化会把用户反复拉回底部，造成“难以逃脱置底”。
    const USER_SCROLL_UNLOCK_MS = 1500;
    const USER_SCROLL_UP_DELTA = 2;
    const BOTTOM_RELOCK_THRESHOLD = 24;

    const userScrollStateRef = useRef({
        lastScrollTop: 0,
        touchLastY: null,
        programmaticScrollUntil: 0,
    });
    const userAutoScrollUnlockUntilRef = useRef(0);

    const isUserAutoScrollUnlocked = useCallback(() => {
        return historyNavigationLockedRef.current || Date.now() < userAutoScrollUnlockUntilRef.current;
    }, []);

    const markProgrammaticScroll = useCallback((duration = 450) => {
        userScrollStateRef.current.programmaticScrollUntil = Date.now() + duration;
    }, []);

    const unlockAutoScrollByUser = useCallback(() => {
        userAutoScrollUnlockUntilRef.current = Date.now() + USER_SCROLL_UNLOCK_MS;
        isAutoScrollEnabledRef.current = false;
        pendingScrollRef.current = false;

        const container = messagesContainerRef.current;
        if (container && container.scrollHeight > container.clientHeight + BOTTOM_RELOCK_THRESHOLD) {
            setShowScrollToBottomButton(true);
        }
    }, [isAutoScrollEnabledRef, pendingScrollRef, setShowScrollToBottomButton]);

    const relockAutoScrollAtBottom = useCallback(() => {
        if (historyNavigationLockedRef.current) return;
        userAutoScrollUnlockUntilRef.current = 0;
        isAutoScrollEnabledRef.current = true;
        pendingScrollRef.current = false;
        checkScrollPosition(true);
    }, [checkScrollPosition, isAutoScrollEnabledRef, pendingScrollRef]);

    const afterRenderScrollRef = useRef({timer: null, firstFrame: null, secondFrame: null});
    const cancelAfterRenderScroll = useCallback(() => {
        const scheduled = afterRenderScrollRef.current;
        if (scheduled.timer !== null) clearTimeout(scheduled.timer);
        if (scheduled.firstFrame !== null) cancelAnimationFrame(scheduled.firstFrame);
        if (scheduled.secondFrame !== null) cancelAnimationFrame(scheduled.secondFrame);
        scheduled.timer = null;
        scheduled.firstFrame = null;
        scheduled.secondFrame = null;
    }, []);

    useEffect(() => {
        if (!isViewportActive) cancelAfterRenderScroll();
        return cancelAfterRenderScroll;
    }, [isViewportActive, cancelAfterRenderScroll]);

    // 流式增量可能在一帧内连续到达，只为最新内容安排一次滚动与布局读取。
    const scrollToBottomAfterRender = useCallback(
        (shouldAutoScroll = isAutoScrollEnabledRef.current, options = {}) => {
            if (!isViewportActiveRef.current) return;
            cancelAfterRenderScroll();
            const { streaming = false, delay = 0 } = options;

            const doScroll = () => {
                if (!isViewportActiveRef.current) return;
                const container = messagesContainerRef.current;
                if (!container) return;

                const userUnlocked = isUserAutoScrollUnlocked();
                const shouldStickToBottom = !userUnlocked && (shouldAutoScroll || pendingScrollRef.current);

                if (shouldStickToBottom) {
                    // 内容变化前用户就在底部时，保持自动滚动状态，避免 scrollHeight 增加后被误判为离底。
                    isAutoScrollEnabledRef.current = true;
                    markProgrammaticScroll(streaming ? 700 : 450);

                    if (streaming) {
                        smoothScrollToBottom(true);
                    } else {
                        requestScrollToBottom();
                    }

                    checkScrollPosition(true);
                } else if (userUnlocked) {
                    setShowScrollToBottomButton(
                        container.scrollHeight > container.clientHeight + BOTTOM_RELOCK_THRESHOLD,
                    );
                } else {
                    checkScrollPosition(true);
                }
            };

            const runAfterPaint = () => {
                const scheduled = afterRenderScrollRef.current;
                scheduled.timer = null;
                scheduled.firstFrame = requestAnimationFrame(() => {
                    scheduled.firstFrame = null;
                    doScroll();
                    // 很多 replace 渲染链路里会有 Markdown / 高亮 / 图表等二次布局，再补一帧更稳。
                    scheduled.secondFrame = requestAnimationFrame(() => {
                        scheduled.secondFrame = null;
                        doScroll();
                    });
                });
            };

            if (delay > 0) {
                afterRenderScrollRef.current.timer = setTimeout(runAfterPaint, delay);
            } else {
                runAfterPaint();
            }
        },
        [
            cancelAfterRenderScroll,
            checkScrollPosition,
            isAutoScrollEnabledRef,
            isUserAutoScrollUnlocked,
            markProgrammaticScroll,
            pendingScrollRef,
            requestScrollToBottom,
            setShowScrollToBottomButton,
            smoothScrollToBottom,
        ],
    );

    const handleManualScrollToBottomClick = useCallback(() => {
        if (historyNavigationLockedRef.current && restoreLatestMessagesRef.current) {
            restoreLatestMessagesRef.current();
            return;
        }
        userAutoScrollUnlockUntilRef.current = 0;
        isAutoScrollEnabledRef.current = true;
        pendingScrollRef.current = true;
        markProgrammaticScroll(700);
        handleScrollToBottomClick();
    }, [handleScrollToBottomClick, isAutoScrollEnabledRef, markProgrammaticScroll, pendingScrollRef]);

    const {
        speechState,
        speechAutoFollowEnabled,
        speechSubtitlesEnabled,
        speechFollowProgrammaticScrollUntilRef,
        handleSpeechAutoFollowToggle,
        handleSpeechTextClick,
        handleSpeakMessageRequest,
        handleSpeakContentRequest,
        beginStreamingSpeech,
        syncStreamingSpeech,
        requestStreamingSpeechFinalize,
        cancelStreamingSpeech,
        getStreamingSpeechSnapshot,
        handleBackendSpeechEvent,
        cancelActiveSpeech,
        pauseActiveSpeech,
        resumeActiveSpeech,
        updateSpeechRate,
        speechVolume,
        updateSpeechVolume,
        updateSpeechSubtitlesEnabled,
        updateBrowserSpeechVoice,
        browserSpeechVoices,
        selectedBrowserSpeechVoiceURI,
        seekSpeechSegment,
        disableSpeechAutoFollowByUser,
    } = useChatSpeech({
        conversationId,
        selectedModel,
        advancedSettingsValues,
        t,
        messagesRef,
        messagesContainerRef,
        userScrollStateRef,
        userAutoScrollUnlockUntilRef,
        isAutoScrollEnabledRef,
        pendingScrollRef,
        checkScrollPosition,
        setShowScrollToBottomButton,
    });

    const [avatarModelRevision, setAvatarModelRevision] = useState(0);
    const avatarSelectionQueue = useRef(Promise.resolve());
    const avatarConversationRef = useRef(conversationId);
    avatarConversationRef.current = conversationId;
    const [avatarSceneOpen, setAvatarSceneOpen] = useState(false);
    const [avatarExpanded, setAvatarExpanded] = useState(false);
    const [avatarHistoryOpen, setAvatarHistoryOpen] = useState(false);
    const avatarImmersive = avatarSceneOpen && avatarExpanded;
    useEffect(() => {
        if (!avatarImmersive) setAvatarHistoryOpen(false);
    }, [avatarImmersive]);
    const immersiveComposer = useImmersiveComposer({ enabled: avatarImmersive, hostRef: chatPageRef });
    const toggleAvatarScene = useCallback(() => {
        setAvatarExpanded(true);
        setAvatarSceneOpen((value) => !value);
    }, []);
    const toggleAvatarExpanded = useCallback(() => setAvatarExpanded((value) => !value), []);
    const closeAvatarScene = useCallback(() => {
        setAvatarExpanded(false);
        setAvatarSceneOpen(false);
    }, []);

    const realtimeVoice = useRealtimeVoiceConversation({
        textInputEnabled: avatarSceneOpen,
        conversationId,
        speechState,
        beginStreamingSpeech,
        requestStreamingSpeechFinalize,
        cancelStreamingSpeech,
        getStreamingSpeechSnapshot,
        pauseActiveSpeech,
        resumeActiveSpeech,
        cancelActiveSpeech,
    });
    useEffect(() => {
        if (!realtimeVoice.state.open) closeAvatarScene();
    }, [realtimeVoice.state.open, closeAvatarScene]);
    const freezeVoiceOpen = realtimeVoice.state.open;
    const freezeVoiceStop = realtimeVoice.stop;
    useEffect(() => {
        if (conversationFreeze.frozen && freezeVoiceOpen) void freezeVoiceStop();
    }, [conversationFreeze.frozen, freezeVoiceOpen, freezeVoiceStop]);
    const realtimeVoiceOpenRef = useRef(false);
    const realtimeVoiceStopRef = useRef(null);
    useEffect(() => {
        realtimeVoiceOpenRef.current = Boolean(realtimeVoice.state.open);
        realtimeVoiceStopRef.current = realtimeVoice.stop;
    }, [realtimeVoice.state.open, realtimeVoice.stop]);

    // Message deltas, replacement deltas and the final readonly=false snapshot all
    // converge through the existing message state. Streaming TTS only needs one
    // synchronization point instead of adding another websocket/event pipeline.
    useEffect(() => {
        syncStreamingSpeech();
    }, [messages, syncStreamingSpeech]);

    const loadStories = useCallback(async () => {
        const requestVersion = ++storiesLoadVersionRef.current;
        if (!conversationId) {
            setStories([]);
            return [];
        }
        try {
            const data = await apiClient.get(apiEndpoint.CHAT_STORIES_ENDPOINT, {
                params: { conversationId: conversationId },
            });
            if (activeConversationIdRef.current !== conversationId || requestVersion !== storiesLoadVersionRef.current)
                return [];
            const values = Array.isArray(data?.stories) ? data.stories : [];
            setStories(values);
            return values;
        } catch (error) {
            if (activeConversationIdRef.current === conversationId && requestVersion === storiesLoadVersionRef.current)
                console.error('Load stories failed:', error);
            return [];
        }
    }, [conversationId]);

    const openStory = useCallback(
        async (storyId) => {
            if (!conversationId || !storyId) return;
            try {
                const data = await apiClient.get(`${apiEndpoint.CHAT_STORIES_ENDPOINT}/${storyId}`, {
                    params: { conversationId: conversationId, includeParts: true },
                });
                if (data?.story) {
                    setActiveStory(data.story);
                    setStoryReaderOpen(true);
                }
            } catch (error) {
                toast.error(
                    t('story_load_failed', {
                        defaultValue: '无法打开故事：{{message}}',
                        message: error?.message || t('unknown_error'),
                    }),
                );
            }
        },
        [conversationId, t],
    );

    const updateStoryPartMedia = useCallback(
        async (storyId, partId, changes) => {
            if (!conversationId) throw new Error(t('story_media_save_failed', '保存失败，请重试。'));
            let data;
            try {
                data = await apiClient.patch(
                    `${apiEndpoint.CHAT_STORIES_ENDPOINT}/${storyId}/parts/${partId}/media`,
                    changes,
                    { params: { conversationId } },
                );
            } catch (error) {
                if (Number(error.code) === 409 && error.data?.part) {
                    setActiveStory((current) => Number(current?.storyId) === Number(storyId)
                        ? { ...current, parts: upsertStoryPart(current.parts || [], error.data.part) }
                        : current);
                }
                throw error;
            }
            const nextStory = data.story;
            setStories((current) =>
                current.map((item) => Number(item.storyId) === Number(storyId) && !(Number(nextStory.version) < Number(item.version))
                    ? { ...item, ...nextStory }
                    : item),
            );
            setActiveStory((current) => {
                if (Number(current?.storyId) !== Number(storyId)) return current;
                return {
                    ...current,
                    ...(Number(nextStory.version) < Number(current.version) ? {} : nextStory),
                    parts: upsertStoryPart(current.parts || [], data.part),
                };
            });
            toast.success(t('story_media_saved', '故事媒体已更新'));
            return data;
        },
        [conversationId, t],
    );

    const renameStory = useCallback(
        async (storyId, title) => {
            if (!conversationId || !storyId) return null;
            try {
                const data = await apiClient.patch(
                    `${apiEndpoint.CHAT_STORIES_ENDPOINT}/${storyId}`,
                    { title },
                    { params: { conversationId: conversationId } },
                );
                const nextStory = data?.story;
                if (nextStory) {
                    setStories((current) =>
                        current.map((item) =>
                            Number(item.storyId) === Number(storyId) ? { ...item, ...nextStory } : item,
                        ),
                    );
                    setActiveStory((current) =>
                        Number(current?.storyId) === Number(storyId) ? { ...current, ...nextStory } : current,
                    );
                }
                toast.success(t('story_rename_success', '故事已重命名'));
                return nextStory;
            } catch (error) {
                toast.error(
                    t('story_rename_failed', {
                        defaultValue: '重命名失败：{{message}}',
                        message: error?.message || t('unknown_error'),
                    }),
                );
                throw error;
            }
        },
        [conversationId, t],
    );

    const deleteStory = useCallback(
        async (storyId) => {
            if (!conversationId || !storyId) return false;
            try {
                await apiClient.delete(`${apiEndpoint.CHAT_STORIES_ENDPOINT}/${storyId}`, {
                    params: { conversationId: conversationId },
                });
                setStories((current) => current.filter((item) => Number(item.storyId) !== Number(storyId)));
                setActiveStory((current) => {
                    if (Number(current?.storyId) === Number(storyId)) {
                        setStoryReaderOpen(false);
                        return null;
                    }
                    return current;
                });
                toast.success(t('story_delete_success', '故事已删除'));
                return true;
            } catch (error) {
                toast.error(
                    t('story_delete_failed', {
                        defaultValue: '删除失败：{{message}}',
                        message: error?.message || t('unknown_error'),
                    }),
                );
                throw error;
            }
        },
        [conversationId, t],
    );

    const speakStoryPart = useCallback(
        (story, part) => {
            if (!story || !part) return false;
            const text = [part.title, part.bodyMarkdown].filter(Boolean).join('\n\n');
            return handleSpeakContentRequest({
                messageId: `story:${story.storyId}:part:${part.partId}`,
                text,
            });
        },
        [handleSpeakContentRequest],
    );

    const stopStorySpeech = useCallback(() => {
        cancelActiveSpeech(true);
    }, [cancelActiveSpeech]);

    useEffect(() => {
        setStories([]);
        void loadStories();
        setStoryReaderOpen(false);
        setActiveStory(null);
    }, [conversationId, loadStories]);

    useEffect(
        () =>
            onEvent({
                event: ['story.open', 'story.changed', 'story.deleted', 'story.permissions.changed'],
                conversationId,
                includeGlobal: true,
            }).then(({ event, payload }) => {
                const value = payload?.value || {};
                if (event === 'story.open') {
                    openStory(value.storyId);
                    return;
                }
                if (event === 'story.deleted') {
                    const deletedId = Number(value.storyId);
                    setStories((current) => current.filter((item) => Number(item.storyId) !== deletedId));
                    setActiveStory((current) => {
                        if (Number(current?.storyId) === deletedId) {
                            setStoryReaderOpen(false);
                            return null;
                        }
                        return current;
                    });
                    return;
                }

                const incomingStory = value.story || value;
                if (!incomingStory?.storyId) return;
                const operation = payload?.operation || null;

                // 故事广播是用户级资源事件；是否可见、是否可编辑仍由当前
                // Conversation 的服务端快照决定，不能从发送方权限推断。
                if (event === 'story.permissions.changed' || ['created', 'renamed'].includes(operation)) {
                    void loadStories().then((values) => {
                        setActiveStory((current) => {
                            if (!current?.storyId) return current;
                            const visible = values.some((item) => Number(item.storyId) === Number(current.storyId));
                            if (!visible) {
                                setStoryReaderOpen(false);
                                return null;
                            }
                            return current;
                        });
                    });
                }

                setStories((current) => {
                    const index = current.findIndex((item) => Number(item.storyId) === Number(incomingStory.storyId));
                    if (index < 0 || Number(incomingStory.version) < Number(current[index].version)) return current;
                    const next = [...current];
                    const merged = { ...next[index], ...incomingStory };
                    if (incomingStory.canEdit === undefined && next[index].canEdit !== undefined) {
                        merged.canEdit = next[index].canEdit;
                    }
                    next[index] = merged;
                    return next;
                });
                setActiveStory((current) => {
                    if (Number(current?.storyId) !== Number(incomingStory.storyId)) return current;
                    const next = Number(incomingStory.version) < Number(current.version)
                        ? { ...current }
                        : { ...current, ...incomingStory, canEdit: incomingStory.canEdit ?? current.canEdit };
                    if (value.part && (operation === 'part_appended' || operation === 'part_updated')) {
                        next.parts = upsertStoryPart(current.parts || [], value.part);
                    }
                    return next;
                });
            }),
        [conversationId, loadStories, openStory],
    );

    // ========= 消息相关 =========
    const persistPendingWorkspaceSelection = useCallback(
        async (targetConversationId) => {
            if (!targetConversationId) return [];
            const workspaceIds = [
                ...new Set(
                    (Array.isArray(advancedSettingsValues?.workspaceIds)
                        ? advancedSettingsValues.workspaceIds
                        : advancedSettingsValues?.workspaceId
                          ? [advancedSettingsValues.workspaceId]
                          : []
                    )
                        .map((item) => String(item || '').trim())
                        .filter(Boolean),
                ),
            ];
            if (workspaceIds.length === 0) return workspaceIds;
            await apiClient.put(
                `${apiEndpoint.WORKSPACES_ENDPOINT}/conversation/${encodeURIComponent(targetConversationId)}`,
                { workspaceIds },
            );
            return workspaceIds;
        },
        [advancedSettingsValues],
    );

    const handleSendMessage = useCallback(
        ({
            messageContent,
            toolsStatus,
            isEditMessage = false,
            editMessageId,
            attachments,
            sendButtonStatus,
            isProgenerate = false,
            isRegenerate = false,
            isFork = false,
            role,
            admissionPolicy = 'auto',
            inputSource = 'chat',
            idempotencyKey = '',
        }) => {
            if (!canMutateConversation()) return Promise.resolve({success: false, value: t('conversationFreeze.frozen')});
            if (!conversationControlsReady && sendButtonStatus !== 'generating') {
                return Promise.resolve({success: false, value: t('loading_conversation')});
            }
            if (uploadFiles.length !== 0) {
                toast.error(t('file_upload_not_complete'));
                return;
            }
            const outboundAttachments = normalizeAttachmentList(attachments);
            if (
                !String(messageContent ?? '').trim() &&
                outboundAttachments.length === 0 &&
                sendButtonStatus !== 'generating' &&
                !isRegenerate &&
                !isProgenerate
            )
                return;

            const sendMessage = async (conversationId) => {
                try {
                    await getOptionWriter(conversationId).flush();
                } catch {
                    releaseSubmission();
                    return {success: false, value: '会话设置尚未保存，请重试后发送', conversationId};
                }
                if (isFirstMessageSend) {
                    emitEvent({
                        event: 'sidebar.conversation.date_changed',
                        localOnly: true,
                        payload: {},
                        conversationId: conversationId,
                    });
                    setIsFirstMessageSend(false);
                }
                const eventPayload = {
                    event: 'turn.start',
                    turnId: submission?.turnId || generateUUID(),
                    payload: {
                        content: messageContent,
                        toolsStatus: toolsStatus,
                        attachments: outboundAttachments,
                        visionAttachmentIds: getVisionAttachmentIds(outboundAttachments),
                        isEdit: isEditMessage,
                        model: selectedModel.id,
                        sendButtonStatus: sendButtonStatus,
                        isRegenerate: isRegenerate,
                        isProgenerate: isProgenerate,
                        isFork: isFork,
                        role: role,
                        options: advancedSettingsValues,
                        pageType: pageType,
                        documentId: documentId,
                        admissionPolicy: admissionPolicy,
                        inputSource: inputSource,
                        idempotencyKey: idempotencyKey || currentTurnIdempotencyKeyRef.current,
                    },
                    conversationId: conversationId,
                    documentId: documentId,
                };
                if (isEditMessage) {
                    eventPayload.payload.msgId = editMessageId;
                }
                return emitEvent(eventPayload).then((payload) => {
                    if (payload.success) {
                        currentTurnIdempotencyKeyRef.current = generateUUID();
                        if (!generatesReply || payload.value?.admissionAction === 'execution_guidance') releaseSubmission();
                    } else {
                        releaseSubmission();
                        toast.error(t('send_message_error', { message: payload.value }));
                    }
                    // Always expose the authoritative conversation used for this Turn.
                    // A brand-new conversation is created inside this callback before the
                    // parent ChatBox receives the updated conversationId prop, so callers
                    // must not rely on a later React effect to rewrite pending draft state.
                    return {
                        ...payload,
                        conversationId,
                    };
                }).catch((error) => {
                    releaseSubmission();
                    throw error;
                });
            };
            // Keep the admission occupied across both the reply and the server's
            // temporary composer.clear/normal events, until this Turn starts.
            const generatesReply = !isFork && (isRegenerate || isProgenerate || (role || 'user') === 'user');
            if (sendButtonStatus !== 'generating' && ['saving', 'pending', 'recovering'].includes(turnSubmissionRef.current?.phase)) {
                return Promise.resolve({ success: false, value: t('is_generating_try_later') });
            }
            const submission = sendButtonStatus === 'generating'
                ? null
                : { turnId: generateUUID(), phase: generatesReply ? 'pending' : 'saving' };
            const releaseSubmission = () => {
                if (submission && turnSubmissionRef.current?.turnId === submission.turnId) {
                    turnSubmissionRef.current = null;
                    setTurnSubmission(null);
                }
            };
            if (submission) {
                turnSubmissionRef.current = submission;
                setTurnSubmission(submission);
            }
            try {
                if (!conversationId) {
                    return emitEvent({
                        event: 'conversation.create',
                        payload: {
                            idempotencyKey: currentTurnIdempotencyKeyRef.current,
                            toolsStatus,
                        },
                    })
                        .then((payload) => {
                            if (payload.success) {
                                // Mark this synchronously before the parent updates conversationId.
                                // The conversationId effect uses it to preserve the pending Workspace
                                // and advanced settings selected for the conversation being created.
                                isNewConversationIdRef.current = true;
                                setIsNewConversationId(true);
                                onNewConversationId(payload.value);

                                // A conversationless composer can already have Workspace
                                // selections. Persist them before the first Turn because the
                                // Gateway intentionally treats the server-side selection as
                                // authoritative.
                                return persistPendingWorkspaceSelection(payload.value).then(() =>
                                    sendMessage(payload.value),
                                );
                            } else {
                                throw new Error(payload.value);
                            }
                        })
                        .catch((error) => {
                            releaseSubmission();
                            toast.error(t('get_conversation_id_error', { message: error?.message }));
                            return { success: false, value: error?.message || String(error) };
                        });
                } else {
                    return sendMessage(conversationId);
                }
            } catch (error) {
                releaseSubmission();
                throw error;
            }
        },
        [
            conversationId,
            documentId,
            isFirstMessageSend,
            selectedModel,
            advancedSettingsValues,
            pageType,
            t,
            uploadFiles,
            onNewConversationId,
            persistPendingWorkspaceSelection,
            canMutateConversation,
            conversationControlsReady,
            getOptionWriter,
        ],
    );

    const handleRealtimeVoiceStart = useCallback(
        async ({ toolsStatus = {}, composerStatus = 'normal' } = {}) => {
            if (!canMutateConversation() || !conversationControlsReady) return;
            // conversation.create happens before the Voice Surface becomes active for a
            // conversationless chat.  Prevent a rapid double-click from starting two
            // independent create/start pipelines during that short window.
            if (realtimeVoiceStartInFlightRef.current) return;
            realtimeVoiceStartInFlightRef.current = true;

            try {
                if (!selectedModel?.id) {
                    toast.error(t('no_models', { defaultValue: '没有可用模型' }));
                    return;
                }
                if (uploadFiles.length !== 0) {
                    toast.error(t('file_upload_not_complete'));
                    return;
                }
                if (turnSubmissionRef.current || composerStatus !== 'normal') {
                    toast.error(
                        t('realtime_voice_composer_busy', {
                            defaultValue: '当前对话正在切换状态，暂时无法启动实时语音。',
                        }),
                    );
                    return;
                }

                const startForConversation = async (targetConversationId) => {
                    await realtimeVoice.start({
                        conversationId: targetConversationId,
                        model: selectedModel.id,
                        toolsStatus,
                        options: advancedSettingsValues,
                        pageType,
                        documentId,
                        ttsEngine: advancedSettingsValues?.speakEngine || 'browser',
                        composerStatus,
                    });
                };

                // Desktop Realtime Voice is an embedded right dock. Reuse the existing
                // conversation sidebar slot instead of squeezing two right-side panels.
                setIsSidebarOpen(false);
                if (conversationId) {
                    await startForConversation(conversationId);
                    return;
                }

                // Voice-only conversation creation is a distinct user action from a
                // normal turn.start.  Do not reuse currentTurnIdempotencyKeyRef here:
                // voice startup does not pass through the ordinary successful Turn path
                // that rotates that key, so a later New Conversation could otherwise be
                // rejected as a duplicate conversation.create request.
                const voiceConversationCreateKey = generateUUID();
                const payload = await emitEvent({
                    event: 'conversation.create',
                    payload: {
                        toolsStatus,
                        idempotencyKey: voiceConversationCreateKey,
                    },
                });
                // emitEvent is a thenable; await resolves its reply payload.
                if (!payload?.success) throw new Error(payload?.value || 'Unable to create conversation');
                isNewConversationIdRef.current = true;
                setIsNewConversationId(true);
                onNewConversationId(payload.value);
                await persistPendingWorkspaceSelection(payload.value);
                await startForConversation(payload.value);
            } catch (error) {
                toast.error(error?.message || '无法启动实时语音');
            } finally {
                realtimeVoiceStartInFlightRef.current = false;
            }
        },
        [
            advancedSettingsValues,
            conversationId,
            documentId,
            onNewConversationId,
            pageType,
            persistPendingWorkspaceSelection,
            realtimeVoice,
            selectedModel,
            t,
            uploadFiles.length,
            canMutateConversation,
            conversationControlsReady,
        ],
    );

    const cancelHistoryWindowRead = useCallback(() => {
        historyWindowReadRef.current?.controller.abort();
        historyWindowReadRef.current = null;
    }, []);

    const beginHistoryWindowRead = useCallback((key) => {
        cancelHistoryWindowRead();
        const controller = new AbortController();
        const connection = getBackendConnection();
        const operation = {controller, key};
        historyWindowReadRef.current = operation;
        return {
            operation,
            signal: controller.signal,
            isCurrent: () => !controller.signal.aborted && historyWindowReadRef.current === operation
                && activeConversationIdRef.current === conversationId && isCurrentConnection(connection),
            isSameView: () => !controller.signal.aborted && activeConversationIdRef.current === conversationId
                && isCurrentConnection(connection),
        };
    }, [cancelHistoryWindowRead, conversationId]);

    const emitMessagesLoaded = useCallback((isCurrent = () => true, recovered = false) => {
        const connection = getBackendConnection();
        const active = () => isCurrent() && isCurrentConnection(connection)
            && activeConversationIdRef.current === conversationId;
        setTimeout(() => {
            if (!active()) return;
            isMessageLoadedRef.current = true;
            emitEvent({
                event: 'conversation.messages.loaded',
                payload: {
                    // This is a new read handshake even when the previous ACK
                    // was lost. Reusing its key suppresses server stream setup.
                    idempotencyKey: generateUUID(),
                    recoverComposer: recovered || turnSubmissionRef.current?.phase === 'recovering',
                    messagesOrder: messagesOrderRef.current[0] === '<PREV_MORE>'
                        ? messagesOrderRef.current.slice(1) : messagesOrderRef.current,
                    executionTimeline: 1,
                },
                conversationId,
                onTimeout: () => {
                    if (active()) toast.warning(t('cannot_load_execution'));
                },
            }).then((payload) => {
                if (!active()) return;
                if (!payload.success) {
                    console.error('Cannot load the execution,', payload.value);
                }
            }).catch(() => {});
        }, 0);
    }, [conversationId, t]);

    const loadMoreHistory = useCallback(async () => {
        if (historyLoadInFlightRef.current) return historyLoadInFlightRef.current.promise;

        const currentOrder = messagesOrderRef.current;
        const firstLoadedMessageId = currentOrder[0] === '<PREV_MORE>' ? currentOrder[1] : null;
        if (!conversationId || !firstLoadedMessageId) return false;

        const container = messagesContainerRef.current;
        const previousScrollHeight = container?.scrollHeight ?? 0;
        const previousScrollTop = container?.scrollTop ?? 0;
        const controller = new AbortController();
        const connection = getBackendConnection();
        const operation = {controller};
        historyLoadInFlightRef.current = operation;
        const isCurrent = () => !controller.signal.aborted && historyLoadInFlightRef.current === operation
            && activeConversationIdRef.current === conversationId && isCurrentConnection(connection);

        isAutoScrollEnabledRef.current = false;
        pendingScrollRef.current = false;
        setIsLoadingMoreHistory(true);

        operation.promise = (async () => {
            const data = await apiClient.get(apiEndpoint.CHAT_MESSAGES_ENDPOINT, {
                params: {
                    conversationId: conversationId,
                    prevId: firstLoadedMessageId,
                    limit: HISTORY_PAGE_SIZE,
                    executionTimeline: 1,
                },
                signal: controller.signal,
            });
            if (!isCurrent()) return false;

            streamBatchRef.current?.flush();
            const latestOrder = messagesOrderRef.current;
            if (latestOrder[0] !== '<PREV_MORE>' || latestOrder[1] !== firstLoadedMessageId) return false;
            const loadedOrder = latestOrder[0] === '<PREV_MORE>' ? latestOrder.slice(1) : latestOrder;
            const loadedIds = new Set(loadedOrder);
            const prependedOrder = (data.messagesOrder || []).filter((messageId) => !loadedIds.has(messageId));
            const nextOrder = data.haveMore
                ? ['<PREV_MORE>', ...prependedOrder, ...loadedOrder]
                : [...prependedOrder, ...loadedOrder];
            const nextMessages = {
                ...messagesRef.current,
                ...decorateMessages(data.messages || {}),
            };

            messagesRef.current = nextMessages;
            messagesOrderRef.current = nextOrder;
            setMessages(nextMessages);
            setMessagesOrder(nextOrder);

            await new Promise((resolve) => {
                requestAnimationFrame(() => requestAnimationFrame(resolve));
            });

            if (isCurrent() && container && messagesContainerRef.current === container) {
                const addedHeight = Math.max(0, container.scrollHeight - previousScrollHeight);
                markProgrammaticScroll(350);
                container.scrollTop = previousScrollTop + addedHeight;
                userScrollStateRef.current.lastScrollTop = container.scrollTop;
                checkScrollPosition(true);
            }
            return true;
        })().catch(error => {
            if (isCurrent() && !isCancelledChatRead(error)) throw error;
            return false;
        }).finally(() => {
            if (historyLoadInFlightRef.current === operation) {
                historyLoadInFlightRef.current = null;
                if (activeConversationIdRef.current === conversationId) setIsLoadingMoreHistory(false);
            }
        });

        return operation.promise;
    }, [
        conversationId,
        checkScrollPosition,
        decorateMessages,
        isAutoScrollEnabledRef,
        markProgrammaticScroll,
        pendingScrollRef,
        setMessages,
    ]);

    const scrollToRenderedMessage = useCallback(
        (messageId, behavior = 'smooth') => {
            const container = messagesContainerRef.current;
            if (!container || !messageId) return false;
            const escaped =
                typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(String(messageId)) : String(messageId);
            const element = container.querySelector(`[data-message-id="${escaped}"]`);
            if (!element) return false;

            historyNavigationLockedRef.current = true;
            isAutoScrollEnabledRef.current = false;
            pendingScrollRef.current = false;
            setShowScrollToBottomButton(true);
            setActiveVisibleMessageId(String(messageId));
            setHighlightedMessageId(String(messageId));
            const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
            const targetTop = container.scrollTop + element.getBoundingClientRect().top
                - container.getBoundingClientRect().top + (element.clientHeight - container.clientHeight) / 2;
            const scrollBehavior = reducedMotion || Math.abs(targetTop - container.scrollTop) > 6000 ? 'auto' : behavior;
            markProgrammaticScroll(scrollBehavior === 'smooth' ? 700 : 200);
            container.scrollTo({top: Math.max(0, targetTop), behavior: scrollBehavior});
            if (!reducedMotion) element.animate?.([
                {backgroundColor: 'rgba(59, 130, 246, 0.12)'}, {backgroundColor: 'transparent'},
            ], {duration: 900, easing: 'ease-out'});
            window.setTimeout(() => {
                setHighlightedMessageId((current) => (current === String(messageId) ? null : current));
            }, 1800);
            return true;
        },
        [isAutoScrollEnabledRef, markProgrammaticScroll, pendingScrollRef, setShowScrollToBottomButton],
    );

    const restoreLatestMessages = useCallback(async () => {
        if (!conversationId) return false;
        if (historyWindowReadRef.current?.key === 'latest') return false;
        const {operation, signal, isCurrent, isSameView} = beginHistoryWindowRead('latest');
        setIsLoadingLaterHistory(false);
        try {
            const data = await apiClient.get(apiEndpoint.CHAT_MESSAGES_ENDPOINT, {
                params: {conversationId, limit: HISTORY_PAGE_SIZE, executionTimeline: 1},
                signal,
            });
            if (!isCurrent()) return false;
            streamBatchRef.current?.flush();
            const decorated = decorateMessages(data.messages || {});
            const snapshotOrder = data.haveMore
                ? ['<PREV_MORE>', ...(data.messagesOrder || [])]
                : [...(data.messagesOrder || [])];
            const reconciled = reconcileHistorySnapshotWithLiveState({
                snapshotMessages: decorated,
                snapshotOrder,
                currentMessages: messagesRef.current,
                currentOrder: messagesOrderRef.current,
                liveMessageIds: liveStreamMessageIdsRef.current,
            });

            messagesRef.current = reconciled.messages;
            messagesOrderRef.current = reconciled.order;
            setMessages(reconciled.messages);
            setMessagesOrder(reconciled.order);
            lastHydratedConversationIdRef.current = conversationId;
            historyNavigationLockedRef.current = false;
            setHasLaterHistory(false);
            userAutoScrollUnlockUntilRef.current = 0;
            isAutoScrollEnabledRef.current = true;
            pendingScrollRef.current = true;
            setHighlightedMessageId(null);

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    if (!isSameView() || messagesOrderRef.current !== reconciled.order) return;
                    markProgrammaticScroll(700);
                    executePendingScroll();
                    checkScrollPosition(true);
                    setHistoryAutoLoadReady(true);
                });
            });
            emitMessagesLoaded();
            return true;
        } catch (error) {
            if (isCurrent() && !isCancelledChatRead(error)) {
                toast.error(t('load_messages_error', { message: error?.message || t('unknown_error') }));
            }
            return false;
        } finally {
            if (historyWindowReadRef.current === operation) historyWindowReadRef.current = null;
        }
    }, [
        beginHistoryWindowRead,
        conversationId,
        checkScrollPosition,
        decorateMessages,
        emitMessagesLoaded,
        executePendingScroll,
        isAutoScrollEnabledRef,
        markProgrammaticScroll,
        pendingScrollRef,
        setMessages,
        t,
    ]);

    useEffect(() => {
        restoreLatestMessagesRef.current = restoreLatestMessages;
        return () => {
            if (restoreLatestMessagesRef.current === restoreLatestMessages) {
                restoreLatestMessagesRef.current = null;
            }
        };
    }, [restoreLatestMessages]);

    const applyNavigationWindow = useCallback(data => {
        cancelHistoryWindowRead();
        setHasLaterHistory(false);
        setIsLoadingLaterHistory(false);
        streamBatchRef.current?.flush();
        const decorated = decorateMessages(data.messages || {});
        const nextMessages = {...messagesRef.current};
        for (const [id, message] of Object.entries(decorated)) {
            nextMessages[id] = mergeLiveMessageWithSnapshot(message, messagesRef.current[id], {
                preserveStream: liveStreamMessageIdsRef.current.has(id),
            });
        }
        const nextOrder = data.haveMoreBefore ? ['<PREV_MORE>', ...data.messagesOrder] : [...data.messagesOrder];
        messagesRef.current = nextMessages;
        messagesOrderRef.current = nextOrder;
        historyNavigationLockedRef.current = true;
        isAutoScrollEnabledRef.current = false;
        pendingScrollRef.current = false;
        setMessages(nextMessages);
        setMessagesOrder(nextOrder);
        setHistoryAutoLoadReady(true);
        setShowScrollToBottomButton(true);
    }, [cancelHistoryWindowRead, decorateMessages, isAutoScrollEnabledRef, pendingScrollRef, setMessages, setShowScrollToBottomButton]);
    const {jumpToMessage, pendingMessageId: navigationMessageId, cancelJump} = useMessageNavigation({
        conversationId, scrollToMessage: scrollToRenderedMessage, applyWindow: applyNavigationWindow,
    });

    useEffect(() => {
        if (navigationMessageId || !historyAutoLoadReady || !conversationId || messagesOrder[0] !== '<PREV_MORE>') return;
        const container = messagesContainerRef.current;
        const sentinel = container?.querySelector('[data-history-load-sentinel="true"]');
        if (!container || !sentinel || typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            loadMoreHistory().catch(error => {
                toast.error(t('load_more_error', {message: error?.message || t('unknown_error')}));
            });
        }, {root: container, rootMargin: HISTORY_AUTO_LOAD_ROOT_MARGIN, threshold: 0.01});
        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [conversationId, historyAutoLoadReady, loadMoreHistory, messagesOrder, navigationMessageId, t]);

    useEffect(() => {
        if (!conversationId || messagesOrder.length === 0) return;
        const targetMessageId = String(new URLSearchParams(window.location.search).get('message') || '').trim();
        if (!targetMessageId) return;

        const deepLinkKey = `${conversationId}:${targetMessageId}`;
        if (messageDeepLinkHandledRef.current === deepLinkKey) return;
        messageDeepLinkHandledRef.current = deepLinkKey;

        jumpToMessage(targetMessageId).then((success) => {
            if (!success && messageDeepLinkHandledRef.current === deepLinkKey) {
                messageDeepLinkHandledRef.current = '';
            }
        });
    }, [conversationId, jumpToMessage, messagesOrder.length, routeLocation.pathname, routeLocation.search]);

    const loadSwitchMessage = useCallback(
        (msgId, newMsgId) => {
            const key = `branch:${msgId}:${newMsgId}`;
            if (historyWindowReadRef.current?.key === key) return historyWindowReadRef.current.promise;
            cancelJump();
            streamBatchRef.current?.flush();
            if (!conversationId || !messagesOrderRef.current.includes(msgId)) return Promise.resolve(false);
            const {operation, signal, isCurrent} = beginHistoryWindowRead(key);
            setIsLoadingLaterHistory(false);

            operation.promise = (async () => {
                try {
                    const data = await apiClient.get(apiEndpoint.CHAT_MESSAGES_ENDPOINT, {
                        params: {conversationId, nextId: newMsgId, bounded: true, limit: HISTORY_PAGE_SIZE, executionTimeline: 1},
                        signal,
                    });
                    if (!isCurrent()) return false;
                    streamBatchRef.current?.flush();
                    const next = reconcileBranchWindow({
                        snapshot: data, parentId: msgId, childId: newMsgId,
                        currentMessages: messagesRef.current, currentOrder: messagesOrderRef.current,
                        liveMessageIds: liveStreamMessageIdsRef.current,
                    });
                    if (!next) {
                        setRandomMark(generateUUID());
                        return false;
                    }
                    const decorated = decorateMessages(next.messages, data.messagesOrder);
                    messagesRef.current = decorated;
                    messagesOrderRef.current = next.order;
                    setMessages(decorated);
                    setMessagesOrder(next.order);
                    const hasMore = Boolean(data.haveMoreAfter);
                    historyNavigationLockedRef.current = hasMore;
                    setHasLaterHistory(hasMore);
                    if (hasMore) {
                        isAutoScrollEnabledRef.current = false;
                        pendingScrollRef.current = false;
                        setShowScrollToBottomButton(true);
                    }
                    emitMessagesLoaded();
                    return true;
                } catch (error) {
                    if (isCurrent() && !isCancelledChatRead(error)) {
                        toast.error(t('load_more_error', {message: error?.message || t('unknown_error')}));
                    }
                    return false;
                } finally {
                    if (historyWindowReadRef.current === operation) historyWindowReadRef.current = null;
                }
            })();
            return operation.promise;
        },
        [beginHistoryWindowRead, cancelJump, conversationId, decorateMessages, emitMessagesLoaded,
            isAutoScrollEnabledRef, pendingScrollRef, setShowScrollToBottomButton, t, setMessages],
    );

    const loadLaterHistory = useCallback(async () => {
        if (!hasLaterHistory || !conversationId || historyWindowReadRef.current) return;
        const afterId = messagesOrderRef.current.at(-1);
        if (!afterId || afterId === '<PREV_MORE>') return;
        const {operation, signal, isCurrent} = beginHistoryWindowRead(`forward:${afterId}`);
        setIsLoadingLaterHistory(true);
        try {
            const data = await apiClient.get(apiEndpoint.CHAT_MESSAGES_ENDPOINT, {
                params: {conversationId, afterId, limit: HISTORY_PAGE_SIZE, executionTimeline: 1},
                signal,
            });
            if (!isCurrent()) return;
            streamBatchRef.current?.flush();
            const next = reconcileAppendedHistory({
                snapshot: data, currentMessages: messagesRef.current, currentOrder: messagesOrderRef.current,
                liveMessageIds: liveStreamMessageIdsRef.current,
            });
            if (!next) {
                setRandomMark(generateUUID());
                return;
            }
            if (data.haveMoreAfter && next.order.at(-1) === afterId) throw new Error(t('load_messages_error'));
            const decorated = decorateMessages(next.messages, data.messagesOrder);
            messagesRef.current = decorated;
            messagesOrderRef.current = next.order;
            setMessages(decorated);
            setMessagesOrder(next.order);
            setHasLaterHistory(Boolean(data.haveMoreAfter));
            historyNavigationLockedRef.current = Boolean(data.haveMoreAfter);
            if (!data.haveMoreAfter) emitMessagesLoaded();
        } catch (error) {
            if (isCurrent() && !isCancelledChatRead(error)) {
                toast.error(t('load_more_error', {message: error?.message || t('unknown_error')}));
            }
        } finally {
            if (historyWindowReadRef.current === operation) {
                historyWindowReadRef.current = null;
                if (activeConversationIdRef.current === conversationId) setIsLoadingLaterHistory(false);
            }
        }
    }, [beginHistoryWindowRead, conversationId, decorateMessages, emitMessagesLoaded, hasLaterHistory, setMessages, t]);

    // ========= Committed message deletion =========
    const deleteMessageLocally = useCallback(
        async (msgId, result) => {
            if (activeConversationIdRef.current !== conversationId) return false;
            cancelHistoryWindowRead();
            setHasLaterHistory(false);
            setIsLoadingLaterHistory(false);
            streamBatchRef.current?.flush();
            const projection = projectMessageDeletion(messagesRef.current || {}, messagesOrderRef.current || [], msgId, result);
            if (!projection) {
                setRandomMark(generateUUID());
                return true;
            }
            setMessages(projection.messages);
            messagesRef.current = projection.messages;
            setMessagesOrder(projection.prefix);
            messagesOrderRef.current = projection.prefix;
            if (projection.childId) {
                const loaded = await loadSwitchMessage(projection.parentId, projection.childId);
                if (!loaded && activeConversationIdRef.current === conversationId && !historyWindowReadRef.current) {
                    setRandomMark(generateUUID());
                }
            } else {
                historyNavigationLockedRef.current = false;
            }
            if (activeConversationIdRef.current !== conversationId) return false;
            scrollToBottomAfterRender(isAutoScrollEnabledRef.current, { delay: 50 });
            return true;
        },
        [cancelHistoryWindowRead, conversationId, loadSwitchMessage, setMessages, setMessagesOrder,
            isAutoScrollEnabledRef, scrollToBottomAfterRender],
    );

    const submitMessageDeletion = useCallback(
        async (msgId, { closeDialog = false } = {}) => {
            if (!msgId || !canMutateConversation() || messageDeletionRef.current) return false;
            const request = { conversationId, msgId };
            messageDeletionRef.current = request;
            setIsDeletingMessage(true);
            try {
                const result = await apiClient.delete(apiEndpoint.CHAT_MESSAGES_ENDPOINT + '/' + msgId, {
                    params: { conversationId },
                });
                if (messageDeletionRef.current !== request || activeConversationIdRef.current !== conversationId) return false;
                await deleteMessageLocally(msgId, result);
                if (messageDeletionRef.current !== request || activeConversationIdRef.current !== conversationId) return false;
                void loadMessageSummaries({ silent: true });
                markRuntimeInspectorStale();
                if (closeDialog) {
                    setPendingDeleteMsgId(null);
                    setShowDeleteConfirm(false);
                }
                return true;
            } catch (error) {
                if (messageDeletionRef.current === request && activeConversationIdRef.current === conversationId) {
                    toast.error(t('delete_error', { message: error?.message || t('unknown_error') }));
                }
                return false;
            } finally {
                if (messageDeletionRef.current === request) {
                    messageDeletionRef.current = null;
                    setIsDeletingMessage(false);
                }
            }
        },
        [conversationId, canMutateConversation, deleteMessageLocally, loadMessageSummaries, markRuntimeInspectorStale, t],
    );

    const switchMessage = useCallback(
        async (msg, msgId, targetMessageOrDelta, options = {}) => {
            if (!canMutateConversation()) return false;
            const currentIndex = msg.messages.indexOf(msg.nextMessage);
            const newMsgId =
                typeof targetMessageOrDelta === 'number'
                    ? msg.messages[currentIndex + targetMessageOrDelta]
                    : targetMessageOrDelta;

            if (!newMsgId || newMsgId === msg.nextMessage) return true;

            const response = await emitEvent({
                event: 'conversation.branch.switch',
                payload: {
                    msgId,
                    nextMessage: newMsgId,
                    expectedCurrentChildId: options.expectedCurrentChildId,
                    expectedOrderFingerprint: options.expectedOrderFingerprint,
                },
                conversationId: conversationId,
            });

            if (!response?.success) {
                const error = new Error(response?.value || t('switch_message_failed') || '切换消息失败');
                error.code = response?.code;
                throw error;
            }

            const loaded = await loadSwitchMessage(msgId, newMsgId);
            if (!loaded) return false;
            loadMessageSummaries({ silent: true });
            return true;
        },
        [conversationId, loadMessageSummaries, loadSwitchMessage, t, canMutateConversation],
    );

    useEffect(() => {
        const container = messagesContainerRef.current;
        if (!container) return;

        let rafId = null;
        const observedElements = new WeakSet();

        const scheduleCheck = () => {
            if (!isViewportActiveRef.current) return;
            const userUnlocked = isUserAutoScrollUnlocked();
            const shouldAutoScroll = !userUnlocked && (isAutoScrollEnabledRef.current || pendingScrollRef.current);

            if (rafId !== null) {
                cancelAnimationFrame(rafId);
            }

            rafId = requestAnimationFrame(() => {
                rafId = null;
                if (!isViewportActiveRef.current) return;

                if (shouldAutoScroll) {
                    isAutoScrollEnabledRef.current = true;
                    markProgrammaticScroll();
                    requestScrollToBottom();
                    checkScrollPosition(true);
                } else if (isUserAutoScrollUnlocked()) {
                    setShowScrollToBottomButton(
                        container.scrollHeight > container.clientHeight + BOTTOM_RELOCK_THRESHOLD,
                    );
                } else {
                    checkScrollPosition(true);
                }
            });
        };

        const resizeObserver = new ResizeObserver(scheduleCheck);

        const observeElement = (element) => {
            if (!element || observedElements.has(element)) return;
            observedElements.add(element);
            resizeObserver.observe(element);
        };

        observeElement(container);
        Array.from(container.children).forEach(observeElement);

        const mutationObserver = new MutationObserver(() => {
            Array.from(container.children).forEach(observeElement);
            scheduleCheck();
        });

        mutationObserver.observe(container, {
            childList: true,
        });

        return () => {
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
            }
            resizeObserver.disconnect();
            mutationObserver.disconnect();
        };
    }, [
        checkScrollPosition,
        isAutoScrollEnabledRef,
        isUserAutoScrollUnlocked,
        markProgrammaticScroll,
        pendingScrollRef,
        requestScrollToBottom,
        setShowScrollToBottomButton,
    ]);

    useEffect(() => {
        const container = messagesContainerRef.current;
        if (!container) return;

        const state = userScrollStateRef.current;
        state.lastScrollTop = container.scrollTop;

        const getDistanceToBottom = () => {
            return container.scrollHeight - container.scrollTop - container.clientHeight;
        };

        const handleWheel = (event) => {
            if (Math.abs(event.deltaY) > USER_SCROLL_UP_DELTA) {
                disableSpeechAutoFollowByUser();
            }
            // deltaY < 0 表示用户想向上看历史内容；不要等真正滚动发生，先解除置底锁。
            if (event.deltaY < -USER_SCROLL_UP_DELTA) {
                unlockAutoScrollByUser();
            }
        };

        const handleTouchStart = (event) => {
            state.touchLastY = event.touches?.[0]?.clientY ?? null;
        };

        const handleTouchMove = (event) => {
            const currentY = event.touches?.[0]?.clientY;
            if (typeof currentY !== 'number' || typeof state.touchLastY !== 'number') {
                state.touchLastY = currentY ?? null;
                return;
            }

            const touchDeltaY = currentY - state.touchLastY;
            if (Math.abs(touchDeltaY) > USER_SCROLL_UP_DELTA) {
                disableSpeechAutoFollowByUser();
            }
            // 手指向下滑时，页面内容通常向上滚，用户是在尝试逃离底部。
            if (touchDeltaY > USER_SCROLL_UP_DELTA) {
                unlockAutoScrollByUser();
            }

            state.touchLastY = currentY;
        };

        const handleScroll = () => {
            const currentScrollTop = container.scrollTop;
            const previousScrollTop = state.lastScrollTop;
            const now = Date.now();
            const isProgrammaticScroll = now < state.programmaticScrollUntil;
            const isSpeechFollowScroll = now < speechFollowProgrammaticScrollUntilRef.current;

            if (
                !isProgrammaticScroll &&
                !isSpeechFollowScroll &&
                Math.abs(currentScrollTop - previousScrollTop) > USER_SCROLL_UP_DELTA
            ) {
                disableSpeechAutoFollowByUser();
            }

            if (!isProgrammaticScroll && currentScrollTop < previousScrollTop - USER_SCROLL_UP_DELTA) {
                unlockAutoScrollByUser();
            }

            state.lastScrollTop = currentScrollTop;

            if (getDistanceToBottom() <= BOTTOM_RELOCK_THRESHOLD) {
                // 用户主动回到底部后，再恢复自动置底；刚触发逃逸的冷却期内不抢回控制权。
                if (!isUserAutoScrollUnlocked()) {
                    relockAutoScrollAtBottom();
                }
            } else if (!isUserAutoScrollUnlocked()) {
                checkScrollPosition(true);
            }
        };

        container.addEventListener('wheel', handleWheel, { passive: true });
        container.addEventListener('touchstart', handleTouchStart, { passive: true });
        container.addEventListener('touchmove', handleTouchMove, { passive: true });
        container.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            container.removeEventListener('wheel', handleWheel);
            container.removeEventListener('touchstart', handleTouchStart);
            container.removeEventListener('touchmove', handleTouchMove);
            container.removeEventListener('scroll', handleScroll);
        };
    }, [
        checkScrollPosition,
        disableSpeechAutoFollowByUser,
        isUserAutoScrollUnlocked,
        relockAutoScrollAtBottom,
        unlockAutoScrollByUser,
    ]);

    useEffect(() => {
        if (isAutoScrollEnabledRef.current && messagesOrder.length > 0 && !isUserAutoScrollUnlocked()) {
            requestAnimationFrame(() => {
                if (isUserAutoScrollUnlocked()) return;

                markProgrammaticScroll();
                if (pendingScrollRef.current) {
                    executePendingScroll();
                } else {
                    requestScrollToBottom();
                }
            });
        }
    }, [
        messagesOrder,
        executePendingScroll,
        isAutoScrollEnabledRef,
        isUserAutoScrollUnlocked,
        markProgrammaticScroll,
        pendingScrollRef,
        requestScrollToBottom,
    ]);

    useEffect(() => {
        setMessageSummaries([]);
        messageSummariesRef.current = [];
        messageSummaryFingerprintRef.current = null;
        messageSummaryTailIdRef.current = null;
        setActiveVisibleMessageId(null);
        setHistoryAutoLoadReady(false);
        setIsLoadingMoreHistory(false);
        historyLoadInFlightRef.current?.controller.abort();
        historyLoadInFlightRef.current = null;
        cancelHistoryWindowRead();
        setHasLaterHistory(false);
        setIsLoadingLaterHistory(false);
        historyNavigationLockedRef.current = false;
        summaryRequestVersionRef.current += 1;
        return () => {
            cancelHistoryWindowRead();
            historyLoadInFlightRef.current?.controller.abort();
            historyLoadInFlightRef.current = null;
        };
    }, [cancelHistoryWindowRead, conversationId]);

    useEffect(() => {
        if (conversationId && showQuickUserMessageNavigator) {
            loadMessageSummaries({ silent: true });
        }
    }, [conversationId, loadMessageSummaries, showQuickUserMessageNavigator]);

    const handleOpenRuntimeInspector = useCallback(() => {
        openInspector({ focusMessageId: activeVisibleMessageId });
        if (!messageSummaryLoading) {
            loadMessageSummaries({
                silent: messageSummariesRef.current.length > 0,
            });
        }
    }, [activeVisibleMessageId, loadMessageSummaries, messageSummaryLoading, openInspector]);

    const handleRuntimeInspectorTabChange = useCallback(
        (tabId) => {
            selectRuntimeInspectorTab(tabId, { focusMessageId: activeVisibleMessageId });
        },
        [activeVisibleMessageId, selectRuntimeInspectorTab],
    );

    const handleRefreshRuntimeInspector = useCallback(async () => {
        if (runtimeInspectorActiveTab === 'brief' && !messageSummaryLoading) {
            loadMessageSummaries({ silent: true });
        }
        await refreshRuntimeInspector({ focusMessageId: activeVisibleMessageId });
    }, [
        activeVisibleMessageId,
        loadMessageSummaries,
        messageSummaryLoading,
        refreshRuntimeInspector,
        runtimeInspectorActiveTab,
    ]);

    useEffect(() => {
        if (
            !conversationId ||
            (!showQuickUserMessageNavigator && !runtimeInspectorOpen) ||
            messageSummaryLoading ||
            messageSummariesRef.current.length === 0
        )
            return undefined;

        const renderedOrder = messagesOrder.filter((messageId) => messageId !== '<PREV_MORE>');
        const renderedTailId = renderedOrder[renderedOrder.length - 1] || null;
        if (!renderedTailId || renderedTailId === messageSummaryTailIdRef.current) return undefined;

        let cancelled = false;
        const timer = window.setTimeout(() => {
            loadMessageSummaries({ silent: true, append: true }).then((items) => {
                if (cancelled) return;
                const loadedTailId = items[items.length - 1]?.messageId || null;
                if (loadedTailId !== renderedTailId) {
                    loadMessageSummaries({ silent: true });
                }
            });
        }, 350);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [
        conversationId,
        loadMessageSummaries,
        runtimeInspectorOpen,
        messageSummaryLoading,
        messagesOrder,
        showQuickUserMessageNavigator,
    ]);

    useEffect(() => {
        const host = chatPageRef.current;
        if (!host) return undefined;
        const measure = () => setIsMessageNavigatorWide(host.clientWidth >= 720);
        measure();
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
        observer?.observe(host);
        window.addEventListener('resize', measure);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [isWindowMode]);

    useEffect(() => {
        const container = messagesContainerRef.current;
        if (!container) return undefined;
        let frameId = null;

        const updateActiveMessage = () => {
            if (frameId !== null) cancelAnimationFrame(frameId);
            frameId = requestAnimationFrame(() => {
                const containerRect = container.getBoundingClientRect();
                const centerX = containerRect.left + containerRect.width / 2;
                const centerY = containerRect.top + containerRect.height / 2;
                const probeOffsets = [0, -48, 48, -96, 96, -160, 160];
                let activeId = null;

                for (const offset of probeOffsets) {
                    const probeY = Math.min(
                        containerRect.bottom - 1,
                        Math.max(containerRect.top + 1, centerY + offset),
                    );
                    const elements = document.elementsFromPoint(centerX, probeY);
                    const messageElement = elements
                        .map((element) => element.closest?.('[data-message-id]'))
                        .find((element) => element && container.contains(element));
                    if (messageElement) {
                        activeId = messageElement.getAttribute('data-message-id');
                        break;
                    }
                }

                if (activeId) {
                    setActiveVisibleMessageId((current) => (current === activeId ? current : activeId));
                }
            });
        };

        updateActiveMessage();
        container.addEventListener('scroll', updateActiveMessage, { passive: true });
        const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateActiveMessage) : null;
        resizeObserver?.observe(container);
        return () => {
            if (frameId !== null) cancelAnimationFrame(frameId);
            container.removeEventListener('scroll', updateActiveMessage);
            resizeObserver?.disconnect();
        };
    }, [messagesOrder]);

    useEffect(() => {
        const streamBatch = createMessageStreamBatch({
            getMessages: () => messagesRef.current,
            commit: (next, messageIds) => {
                const wasAutoScroll = isAutoScrollEnabledRef.current;
                updateStreamingStatus();
                messagesRef.current = next;
                setMessages(next);
                ensureStreamMessagesVisible(messageIds);
                scrollToBottomAfterRender(wasAutoScroll, { streaming: true });
            },
        });
        streamBatchRef.current = streamBatch;
        let disposed = false;
        const connection = getBackendConnection();
        const appendIsCurrent = () => !disposed && activeConversationIdRef.current === conversationId
            && isCurrentConnection(connection);
        const reloadActiveBranch = () => {
            // The server rejected our visible chain. Do not reattach deleted
            // pre-disconnect messages as a live tail of the new snapshot.
            liveStreamMessageIdsRef.current.clear();
            liveStreamRunMessagesRef.current.clear();
            lastHydratedConversationIdRef.current = null;
            isMessageLoadedRef.current = false;
            setRandomMark(generateUUID());
        };
        const appendSync = createAppendSynchronizer({
            isCurrent: appendIsCurrent,
            read: () => {
                streamBatch.flush();
                return {messages: messagesRef.current, order: messagesOrderRef.current,
                    liveMessageIds: liveStreamMessageIdsRef.current,
                    ready: isMessageLoadedRef.current && lastHydratedConversationIdRef.current === conversationId
                        && !historyNavigationLockedRef.current
                        && !historyWindowReadRef.current?.key.startsWith('branch:')};
            },
            load: (afterId, {signal}) => apiClient.get(apiEndpoint.CHAT_MESSAGES_ENDPOINT, {
                params: {conversationId, afterId, limit: HISTORY_PAGE_SIZE, executionTimeline: 1}, signal,
            }),
            apply: ({messages: nextMessages, order}, pageIds) => {
                const wasAutoScroll = isAutoScrollEnabledRef.current;
                const decorated = decorateMessages(nextMessages, pageIds);
                messagesRef.current = decorated;
                messagesOrderRef.current = order;
                setMessages(decorated);
                setMessagesOrder(order);
                scrollToBottomAfterRender(wasAutoScroll, {streaming: true});
            },
            complete: emitMessagesLoaded,
            mismatch: reloadActiveBranch,
            error: () => toast.warning('新消息暂未同步，已有内容已保留', {
                id: `chat-append-${conversationId}`, action: {label: '重试', onClick: () => {
                    if (appendIsCurrent()) appendSync.request();
                }},
            }),
        });
        const unsubscribe1 = onEvent({
            event: [
                'message.*',
                'conversation.tree.changed',
                'conversation.deleted',
                'conversation.messages.reload_requested',
                'conversation.messages.reconciled',
                'turn.started',
                'turn.completed',
                'turn.cancelled',
                'turn.failed',
                'composer.status.changed',
                'context.state.changed',
                'context.compaction_state.changed',
                'workspace.transfer.state_changed',
                'widget.state.changed',
                'conversation.agent_configuration.changed',
                'conversation.options.changed',
                'speech.play.requested',
                'speech.stop.requested',
                'speech.pause.requested',
                'speech.resume.requested',
                'speech.rate.set',
                'speech.segment.previous',
                'speech.segment.next',
                'speech.segment.seek',
            ],
            conversationId,
        }).then(({ event, payload, reply, eventRunId, eventTurnId }) => {
            if (['conversation.messages.reload_requested', 'conversation.deleted'].includes(event)) {
                appendSync.invalidate();
            }
            if (MESSAGE_STREAM_EVENTS.has(event)) {
                if (payload.value && typeof payload.value === 'object') {
                    markLiveStreamMessages(Object.keys(payload.value), eventRunId);
                    streamBatch.enqueue({ event, value: payload.value, runId: eventRunId });
                    if (payload.reply) {
                        streamBatch.flush();
                        reply({ success: true });
                    }
                } else if (payload.reply) reply({ success: false });
                return;
            }
            // Snapshots, completion, cancellation, branch changes and speech/copy
            // requests must observe every earlier delta before their own action.
            streamBatch.flush();
            switch (event) {
                case 'composer.status.changed':
                    // Reconnection may have missed this Turn's terminal event.
                    // Keep the loading guard until the server restores its state.
                    if (turnSubmissionRef.current?.phase === 'recovering' && ['normal', 'generating', 'disabled'].includes(payload.value)) {
                        turnSubmissionRef.current = null;
                        setTurnSubmission(null);
                    }
                    break;
                case 'speech.play.requested':
                    handleSpeakMessageRequest(payload, reply);
                    break;
                case 'speech.stop.requested':
                    cancelActiveSpeech(true);
                    reply({ success: true });
                    break;
                case 'speech.pause.requested':
                    reply({ success: pauseActiveSpeech() });
                    break;
                case 'speech.resume.requested':
                    reply({ success: resumeActiveSpeech() });
                    break;
                case 'speech.rate.set':
                    updateSpeechRate(payload.value ?? payload.rate);
                    reply({ success: true });
                    break;
                case 'speech.segment.previous':
                    reply({ success: seekSpeechSegment(-1) });
                    break;
                case 'speech.segment.next':
                    reply({ success: seekSpeechSegment(1) });
                    break;
                case 'speech.segment.seek':
                    reply({
                        success: seekSpeechSegment(
                            {
                                segmentId: payload.segmentId,
                                segmentPosition: payload.segmentPosition,
                            },
                            { absolute: true },
                        ),
                    });
                    break;
                case 'message.delete.requested':
                    if (payload.value) {
                        const msgId = payload.value;
                        const silent = payload.silent === true;

                        if (!messagesRef.current?.[msgId] || !messagesOrderRef.current?.includes(msgId)) {
                            toast.error(t('delete_error'));
                            reply({ success: false });
                            return;
                        }

                        if (silent) {
                            void submitMessageDeletion(msgId).then((success) => reply({ success }));
                        } else {
                            setPendingDeleteMsgId(msgId);
                            setShowDeleteConfirm(true);
                            reply({ success: true });
                        }
                    } else {
                        reply({ success: false });
                    }
                    break;
                case 'message.updated': {
                    const next = applyMessageConfigUpdate(messagesRef.current, payload);
                    setMessages(next);
                    messagesRef.current = next;
                    if (payload.messageConfig && messageSummariesRef.current.some(item => item.messageId === payload.messageId)) {
                        setMessageSummaries(previous => {
                            const next = previous.map(item => item.messageId === payload.messageId
                                ? mergeMessageContextState({
                                    ...item, messageConfig: mergeMessageConfig(item.messageConfig, payload.messageConfig),
                                }, item.contextState || {}, payload.contextRevision)
                                : item);
                            messageSummariesRef.current = next;
                            return next;
                        });
                    }
                    if (payload.reply) reply({success: true});
                    break;
                }
                case 'message.created':
                    if (payload.value && typeof payload.value === 'object') {
                        const messageIds = Object.keys(payload.value);
                        if (eventRunId) markLiveStreamMessages(messageIds, eventRunId);
                        const wasAutoScroll = isAutoScrollEnabledRef.current;
                        let newMessages = { ...messagesRef.current };

                        for (const [key, newValue] of Object.entries(payload.value)) {
                            if (payload.isEdit && !newMessages[key]) {
                                reply({ success: false });
                                return;
                            }

                            const incomingValue =
                                newValue && typeof newValue === 'object'
                                    ? {
                                          ...newValue,
                                          messages: newValue.messages === undefined ? (newMessages[key]?.messages || []) : newValue.messages,
                                      }
                                    : newValue;

                            if (incomingValue && typeof incomingValue === 'object') {
                                const oldMessage = newMessages[key];

                                if (oldMessage && typeof oldMessage === 'object') {
                                    // Metadata and persisted checkpoints can lag the
                                    // live stream. Share the same merge policy as HTTP
                                    // hydration; edits still replace content explicitly.
                                    newMessages[key] = mergeLiveMessageWithSnapshot(incomingValue, oldMessage, {
                                        preserveStream: !payload.isEdit && (liveStreamMessageIdsRef.current.has(key)
                                            || (payload.autoAddOrder && incomingValue.role === 'assistant')),
                                    });
                                } else {
                                    newMessages[key] = incomingValue;

                                    if (incomingValue.network) {
                                        newMessages[key].network = mergeNetworkData(undefined, incomingValue.network);
                                    }
                                }
                            } else {
                                newMessages[key] = incomingValue;
                            }

                            // === 安全注入 registerComponent / getComponent===
                            const msg = newMessages[key];
                            if (msg && typeof msg === 'object' && !msg.registerComponent) {
                                const mountPoints = {}; // 真正的存储容器（不在 draft 上）

                                msg.registerComponent = (componentKey, componentRef) => {
                                    mountPoints[componentKey] = componentRef;
                                };

                                msg.unregisterComponent = (componentKey) => {
                                    delete mountPoints[componentKey];
                                };

                                msg.getComponent = (componentKey) => {
                                    return mountPoints[componentKey];
                                };
                            }
                        }

                        if (payload.autoAddOrder && !historyNavigationLockedRef.current) {
                            let order = messagesOrderRef.current;
                            for (const id of messageIds) {
                                const message = newMessages[id];
                                if (!message || typeof message !== 'object') continue;
                                if (!message.prevMessage) message.prevMessage = order.at(-1);
                                order = linkSeededMessage(newMessages, order, id, payload.orderReplace);
                            }
                            if (order !== messagesOrderRef.current) {
                                messagesOrderRef.current = order;
                                setMessagesOrder(order);
                            }
                        }
                        setMessages(newMessages);
                        messagesRef.current = newMessages;
                        if (eventRunId) ensureStreamMessagesVisible(messageIds);

                        scrollToBottomAfterRender(wasAutoScroll, { delay: 50 });

                        reply({ success: true });
                    }
                    break;
                case 'message.order.changed':
                    if (Array.isArray(payload.value) && payload.value.length > 0) {
                        scrollToBottomAfterRender(isAutoScrollEnabledRef.current, { delay: 50 });
                        setMessagesOrder(payload.value);
                        messagesOrderRef.current = payload.value;
                        reply({ value: payload.value });
                    } else {
                        reply({ value: messagesOrderRef.current });
                    }
                    break;
                case 'message.indicators.changed': {
                    const updates = payload?.value;
                    if (!updates || typeof updates !== 'object') break;
                    const next = produce(messagesRef.current, (draft) => {
                        for (const [id, indicators] of Object.entries(updates)) {
                            if (!draft[id] || !Array.isArray(indicators)) continue;
                            draft[id].extraInfo = { ...(draft[id].extraInfo || {}), indicators };
                        }
                    });
                    setMessages(next);
                    messagesRef.current = next;
                    break;
                }
                case 'workspace.transfer.state_changed': {
                    const transfer = payload.value;
                    if (transfer && typeof transfer === 'object' && transfer.transferId) {
                        // Transfer progress is a standalone Workspace domain state.
                        // Conversation Replace Cards and Execution Window consume the same
                        // store; attachments remain immutable file entities.
                        upsertWorkspaceTransfer(transfer);
                        if (payload.reply) reply({ success: true });
                    } else if (payload.reply) {
                        reply({ success: false });
                    }
                    break;
                }
                case 'message.attachments.set':
                    if (payload.value && typeof payload.value === 'object') {
                        const messageIds = Object.keys(payload.value);
                        if (eventRunId) markLiveStreamMessages(messageIds, eventRunId);
                        const wasAutoScroll = isAutoScrollEnabledRef.current;
                        const newMessages = produce(messagesRef.current, (draft) => {
                            for (const [msgId, newAttachments] of Object.entries(payload.value)) {
                                if (draft[msgId]) {
                                    draft[msgId].attachments = newAttachments;
                                }
                            }
                        });
                        setMessages(newMessages);
                        messagesRef.current = newMessages;
                        if (eventRunId) ensureStreamMessagesVisible(messageIds);
                        scrollToBottomAfterRender(wasAutoScroll, { delay: 50 });
                        if (payload.reply) reply({ success: true });
                    } else {
                        reply({ success: false });
                    }
                    break;
                case 'message.background_tools.set':
                    if (payload.value && typeof payload.value === 'object') {
                        const messageIds = Object.keys(payload.value);
                        if (eventRunId) markLiveStreamMessages(messageIds, eventRunId);
                        const newMessages = produce(messagesRef.current, (draft) => {
                            for (const [msgId, backgroundTools] of Object.entries(payload.value)) {
                                if (draft[msgId]) {
                                    draft[msgId].backgroundTools = backgroundTools || { active: false };
                                }
                            }
                        });
                        setMessages(newMessages);
                        messagesRef.current = newMessages;
                        if (eventRunId) ensureStreamMessagesVisible(messageIds);
                        if (payload.reply) reply({ success: true });
                    } else if (payload.reply) {
                        reply({ success: false });
                    }
                    break;
                case 'message.children.changed':
                    if (payload.msgId && payload.value) {
                        const wasAutoScroll = isAutoScrollEnabledRef.current;
                        if (!messagesRef.current[payload.msgId]) {
                            reply({ success: false });
                            return;
                        }
                        if (messagesRef.current[payload.msgId].messages.includes(payload.value)) {
                            reply({ success: false });
                            return;
                        }
                        const newMessages = produce(messagesRef.current, (draft) => {
                            draft[payload.msgId].messages = [...draft[payload.msgId].messages, payload.value];
                            if (payload.switch) {
                                draft[payload.msgId].nextMessage = payload.value;
                            }
                        });
                        setMessages(newMessages);
                        messagesRef.current = newMessages;
                        if (messagesRef.current[payload.value]?.nextMessage) {
                            emitEvent({
                                event: 'message.switching.changed',
                                payload: {
                                    value: payload.value,
                                },
                                conversationId: conversationId,
                                localOnly: true,
                            }).then(() => {
                                loadSwitchMessage(payload.msgId, payload.value).then(() => {
                                    emitEvent({
                                        event: 'message.switching.changed',
                                        payload: {
                                            value: null,
                                        },
                                        conversationId: conversationId,
                                        localOnly: true,
                                    });
                                    scrollToBottomAfterRender(wasAutoScroll, { delay: 50 });
                                });
                            });
                        } else {
                            scrollToBottomAfterRender(wasAutoScroll, { delay: 50 });
                        }
                        reply({ success: true });
                    }
                    break;
                case 'message.branch.loaded':
                    emitEvent({
                        event: 'message.switching.changed',
                        payload: {
                            value: payload.nextMessage,
                        },
                        conversationId: conversationId,
                        localOnly: true,
                    }).then(() => {
                        loadSwitchMessage(payload.msgId, payload.nextMessage).then(() => {
                            emitEvent({
                                event: 'message.switching.changed',
                                payload: {
                                    value: null,
                                },
                                conversationId: conversationId,
                                localOnly: true,
                            });
                        });
                    });
                    break;
                case 'conversation.agent_configuration.changed': {
                    applyAgentConfiguration(payload.value);
                    break;
                }
                case 'conversation.options.changed': {
                    if (payload.value?.conversationId === activeConversationIdRef.current) {
                        getOptionWriter(payload.value.conversationId).apply(payload.value);
                    }
                    break;
                }
                case 'widget.state.changed': {
                    const widget = payload.value && typeof payload.value === 'object' ? payload.value : {};
                    const messageId = String(widget.originMessageId || '');
                    const replacementId = String(widget.replacementId || '');
                    if (messageId && replacementId) {
                        const newMessages = produce(messagesRef.current, (draft) => {
                            const message = draft[messageId];
                            if (!message) return;
                            if (!message.extraInfo || typeof message.extraInfo !== 'object') message.extraInfo = {};
                            if (!message.extraInfo.replace || typeof message.extraInfo.replace !== 'object') {
                                message.extraInfo.replace = {};
                            }
                            const current = message.extraInfo.replace[replacementId];
                            if (current && typeof current === 'object') {
                                current.frontend = JSON.stringify(widget);
                                current.type = 'widget';
                            } else {
                                message.extraInfo.replace[replacementId] = {
                                    frontend: JSON.stringify(widget),
                                    type: 'widget',
                                };
                            }
                        });
                        setMessages(newMessages);
                        messagesRef.current = newMessages;
                    }
                    if (payload.reply) reply({ success: true });
                    break;
                }
                case 'context.compaction_state.changed': {
                    applyContextCompactionState(payload.value || {});
                    reply({ success: true });
                    break;
                }
                case 'context.state.changed': {
                    const messageStates =
                        payload.messageStates && typeof payload.messageStates === 'object' ? payload.messageStates : {};
                    const replacementStates =
                        payload.replacementStates && typeof payload.replacementStates === 'object'
                            ? payload.replacementStates
                            : {};

                    setMessageSummaries(previous => {
                        const next = previous.map(item => Object.hasOwn(messageStates, item.messageId)
                            ? mergeMessageContextState(item, messageStates[item.messageId], payload.contextRevision)
                            : item);
                        messageSummariesRef.current = next;
                        return next;
                    });

                    const newMessages = produce(messagesRef.current, (draft) => {
                        for (const [messageId, state] of Object.entries(messageStates)) {
                            if (!draft[messageId]) continue;
                            draft[messageId] = mergeMessageContextState(draft[messageId], state, payload.contextRevision);
                        }

                        for (const [messageId, replacements] of Object.entries(replacementStates)) {
                            const message = draft[messageId];
                            if (!message || !replacements || typeof replacements !== 'object') continue;
                            if (!message.extraInfo || typeof message.extraInfo !== 'object') message.extraInfo = {};
                            if (!message.extraInfo.replace || typeof message.extraInfo.replace !== 'object') {
                                message.extraInfo.replace = {};
                            }

                            for (const [replacementId, contextStatus] of Object.entries(replacements)) {
                                const current = message.extraInfo.replace[replacementId];
                                message.extraInfo.replace[replacementId] = preserveReplacementContextStatus({
                                    ...(current && typeof current === 'object' ? current : {frontend: typeof current === 'string' ? current : ''}),
                                    contextStatus: contextStatus && typeof contextStatus === 'object' ? contextStatus : {},
                                }, current);
                            }
                        }
                    });

                    setMessages(newMessages);
                    messagesRef.current = newMessages;
                    markRuntimeInspectorStale();
                    if (payload.reply) reply({ success: true });
                    break;
                }
                case 'turn.started':
                    if (turnSubmissionRef.current?.turnId === eventTurnId) {
                        const running = { ...turnSubmissionRef.current, phase: 'running', messageId: payload.messageId };
                        turnSubmissionRef.current = running;
                        setTurnSubmission(running);
                    }
                    if (payload.resumed) {
                        // Resume creates a new Run. Reload its history snapshot so
                        // messages.loaded attaches a reader with matching cursors.
                        if (payload.messageId && eventRunId) {
                            markLiveStreamMessages([payload.messageId], eventRunId);
                        }
                        setRandomMark(generateUUID());
                    } else if (payload.messageId && !messagesOrderRef.current.includes(payload.messageId)) {
                        // A seed may have been missed during the first mount.
                        // The committed parent and assistant now exist in SQL.
                        appendSync.request();
                    }
                    break;
                case 'turn.completed':
                case 'turn.cancelled':
                case 'turn.failed':
                    if (turnSubmissionRef.current?.turnId === eventTurnId) {
                        turnSubmissionRef.current = null;
                        setTurnSubmission(null);
                    }
                    // Control lane can arrive slightly ahead of the final queued stream
                    // frames. Keep the live-tail protection briefly so a terminal event
                    // cannot make an immediately-following final delta vulnerable to a
                    // stale HTTP/reconcile snapshot.
                    if (eventRunId) {
                        window.setTimeout(() => clearLiveStreamRun(eventRunId), 1800);
                    }
                    if (payload.messageId) {
                        const current = messagesRef.current[payload.messageId];
                        if (!messagesOrderRef.current.includes(payload.messageId) || needsAssistantSnapshot(current)) {
                            appendSync.request();
                        }
                    }
                    // 后端只会在最终消息写入数据库之后发送终态 Turn 事件。
                    // 重新读取摘要，替换生成开始时缓存下来的空 Assistant 占位。
                    if (
                        messageSummariesRef.current.length > 0 ||
                        showQuickUserMessageNavigator ||
                        runtimeInspectorOpenRef.current
                    ) {
                        loadMessageSummaries({ silent: true });
                    }
                    if (runtimeInspectorOpenRef.current) {
                        markRuntimeInspectorStale();
                    }
                    if (payload.reply) reply({ success: true });
                    break;
                case 'conversation.tree.changed':
                    if (payload.operation === 'message.appended') {
                        appendSync.request();
                    } else {
                        cancelJump();
                        cancelHistoryWindowRead();
                        setIsLoadingLaterHistory(false);
                        appendSync.invalidate();
                        reloadActiveBranch();
                    }
                    if (
                        messageSummariesRef.current.length > 0 ||
                        showQuickUserMessageNavigator ||
                        runtimeInspectorOpenRef.current
                    ) {
                        loadMessageSummaries({ silent: true });
                    }
                    if (runtimeInspectorOpenRef.current) {
                        markRuntimeInspectorStale();
                    }
                    reply({ success: true, treeRevision: payload.treeRevision });
                    break;
                case 'conversation.deleted':
                    // 当前页面对应的子智能体会话已经被删除，返回会话列表。
                    reply({ success: true });
                    window.location.assign('/chat');
                    break;
                case 'conversation.messages.reload_requested':
                    cancelHistoryWindowRead();
                    setIsLoadingLaterHistory(false);
                    reloadActiveBranch();
                    break;
                case 'conversation.messages.reconciled':
                    if (payload.completedMessageId) {
                        // A fast worker can persist and unregister before the
                        // very first stream reader attaches.
                        if (turnSubmissionRef.current?.messageId === payload.completedMessageId) {
                            turnSubmissionRef.current = null;
                            setTurnSubmission(null);
                        }
                        appendSync.request();
                    } else if (!appendSync.loading) emitMessagesLoaded();
                    break;
                case 'message.knowledge.nodes_added':
                    if (payload.value && typeof payload.value === 'object') {
                        const wasAutoScroll = isAutoScrollEnabledRef.current;
                        updateStreamingStatus();
                        const newMessages = produce(messagesRef.current, (draft) => {
                            for (const [msgId, newNodes] of Object.entries(payload.value)) {
                                if (draft[msgId]) {
                                    const update = Array.isArray(newNodes) ? { nodes: newNodes } : newNodes;
                                    if (update && typeof update === 'object') {
                                        draft[msgId].network = mergeNetworkData(draft[msgId].network, update);
                                    }
                                }
                            }
                        });
                        setMessages(newMessages);
                        messagesRef.current = newMessages;
                        scrollToBottomAfterRender(wasAutoScroll, { streaming: true });
                        if (payload.reply) reply({ success: true });
                    } else {
                        reply({ success: false });
                    }
                    break;
                case 'message.knowledge.network_added':
                    if (payload.value && typeof payload.value === 'object') {
                        const wasAutoScroll = isAutoScrollEnabledRef.current;
                        updateStreamingStatus();
                        const newMessages = produce(messagesRef.current, (draft) => {
                            for (const [msgId, networkUpdate] of Object.entries(payload.value)) {
                                if (draft[msgId] && networkUpdate && typeof networkUpdate === 'object') {
                                    draft[msgId].network = mergeNetworkData(draft[msgId].network, networkUpdate);
                                }
                            }
                        });
                        setMessages(newMessages);
                        messagesRef.current = newMessages;

                        scrollToBottomAfterRender(wasAutoScroll, { streaming: true });

                        if (payload.reply) reply({ success: true });
                    } else {
                        reply({ success: false });
                    }
                    break;
                case 'message.knowledge.network_removed':
                    if (payload.value && typeof payload.value === 'object') {
                        const wasAutoScroll = isAutoScrollEnabledRef.current;
                        updateStreamingStatus();

                        const newMessages = produce(messagesRef.current, (draft) => {
                            for (const [msgId, networkDelete] of Object.entries(payload.value)) {
                                if (draft[msgId] && networkDelete && typeof networkDelete === 'object') {
                                    draft[msgId].network = removeNetworkData(draft[msgId].network, networkDelete);
                                }
                            }
                        });

                        setMessages(newMessages);
                        messagesRef.current = newMessages;

                        scrollToBottomAfterRender(wasAutoScroll, { streaming: true });

                        if (payload.reply) reply({ success: true });
                    } else {
                        reply({ success: false });
                    }
                    break;
                case 'message.knowledge.focused':
                    if (payload.value && typeof payload.value === 'object') {
                        for (const [msgId, focusUpdate] of Object.entries(payload.value)) {
                            const msg = messagesRef.current[msgId];
                            const nodeIds = Array.isArray(focusUpdate) ? focusUpdate : focusUpdate?.nodeIds;

                            if (msg && nodeIds && (!msg.network || !hasNetworkDatabaseConflict(msg.network, focusUpdate))) {
                                const nvlInstance = msg.getComponent('nvlInstance');

                                // 将需要聚焦的节点挂载到 msg 中
                                const scopedFocus = { databaseId: focusUpdate?.databaseId || msg.network?.databaseId || 'default', nodeIds };
                                msg.registerComponent('focusNode', scopedFocus);

                                if (nvlInstance) {
                                    if (typeof nvlInstance.focusNetwork === 'function' && (!hasNetworkDatabaseConflict(nvlInstance, scopedFocus) || nvlInstance.databaseAliases?.includes(scopedFocus.databaseId))) {
                                        // Keep a pending request until every focused node is present.
                                        if (nvlInstance.focusNetwork(nodeIds)) msg.unregisterComponent('focusNode');
                                    }
                                } else {
                                    reply({ success: false });
                                }
                            }
                        }

                        if (payload.reply) reply({ success: true });
                    } else {
                        if (payload.reply) reply({ success: false });
                    }
                    break;
            }
        });
        const unsubscribe2 = onEvent({
            event: 'transport.connected',
            direction: 'incoming',
        }).then(() => {
            if (turnSubmissionRef.current) {
                const recovering = { ...turnSubmissionRef.current, phase: 'recovering' };
                turnSubmissionRef.current = recovering;
                setTurnSubmission(recovering);
            }
            // Refresh the last body even if its ID did not change. Only then
            // reattach the reader to the cursor persisted for that snapshot.
            if (isMessageLoadedRef.current) appendSync.request({recoveredConnection: true});
        });
        const unsubscribe3 = onEvent({
            event: 'speech.*',
            conversationId,
            direction: 'incoming',
        }).then(({ event, payload, reply }) => {
            handleBackendSpeechEvent(event, payload, reply);
        });
        // A subscription may rebind while an append request is in flight. Catch
        // up from the current anchor without rebuilding the loaded message tree.
        appendSync.request();
        return () => {
            disposed = true;
            appendSync.invalidate();
            streamBatch.flush();
            if (streamBatchRef.current === streamBatch) streamBatchRef.current = null;
            unsubscribe1();
            unsubscribe2();
            unsubscribe3();
        };
    }, [
        conversationId,
        checkScrollPosition,
        requestScrollToBottom,
        scrollToBottomAfterRender,
        smoothScrollToBottom,
        updateStreamingStatus,
        setMessages,
        emitMessagesLoaded,
        cancelHistoryWindowRead,
        loadSwitchMessage,
        cancelJump,
        submitMessageDeletion,
        loadMessageSummaries,
        showQuickUserMessageNavigator,
        markRuntimeInspectorStale,
        handleSpeakMessageRequest,
        cancelActiveSpeech,
        pauseActiveSpeech,
        resumeActiveSpeech,
        updateSpeechRate,
        seekSpeechSegment,
        handleBackendSpeechEvent,
        applyContextCompactionState,
        markLiveStreamMessages,
        clearLiveStreamRun,
        ensureStreamMessagesVisible,
        applyAgentConfiguration,
        getOptionWriter,
        decorateMessages,
    ]);

    useEffect(() => {
        return () => {
            cancelActiveSpeech(true);
        };
    }, [cancelActiveSpeech]);

    useEffect(() => {
        isNewConversationIdRef.current = isNewConversationId;
    }, [isNewConversationId]);

    useEffect(() => {
        const previousConversationId = previousConversationIdRef.current;
        const isCreatingConversation =
            !previousConversationId && Boolean(conversationId) && isNewConversationIdRef.current;
        const switchedAwayFromActiveConversation =
            Boolean(previousConversationId) && previousConversationId !== conversationId;
        previousConversationIdRef.current = conversationId;

        // Voice startup in a brand-new chat intentionally performs null -> newId
        // and must survive that adoption.  Real navigation away from an existing
        // conversation is different: close the old media session explicitly now
        // that the voice hook's unmount cleanup is no longer tied to prop changes.
        if (switchedAwayFromActiveConversation && realtimeVoiceOpenRef.current) {
            void realtimeVoiceStopRef.current?.();
        }

        clearWorkspaceTransfers();
        setSettingsInstanceKey(`${conversationId ?? 'conversationless'}-${Date.now()}`);

        // A new conversation receives its conversationId before the first turn.start
        // finishes. Do not erase the pending Workspace/options during that
        // transition; they are the values sent with and persisted by the first
        // message. A real conversation switch still resets stale state first.
        if (!isCreatingConversation) {
            turnSubmissionRef.current = null;
            setTurnSubmission(null);
            setInitialSettingValues({});
            setAdvancedSettingsValues({});
        } else {
            setInitialSettingValues(null);
        }
        setConversationMeta(null);
        applyContextCompactionState({});

        if (switchedAwayFromActiveConversation || conversationId === null || conversationId === undefined) {
            liveStreamMessageIdsRef.current.clear();
            liveStreamRunMessagesRef.current.clear();
            lastHydratedConversationIdRef.current = null;
            setAdvancedSettings([]);
            const emptyMessages = {};
            setMessages(emptyMessages);
            messagesRef.current = emptyMessages;
            const emptyOrder = [];
            setMessagesOrder(emptyOrder);
            messagesOrderRef.current = emptyOrder;
            isMessageLoadedRef.current = false;
            setIsLoadingError(false);
            errorToastsIds.current.forEach((_, id) => {
                toast.dismiss(id);
            });
            errorToastsIds.current.clear();
        }
    }, [conversationId, setMessages, applyContextCompactionState]);

    useEffect(() => {
        if (!conversationId) return undefined;
        let cancelled = false;
        apiClient
            .get(`${apiEndpoint.WORKSPACES_ENDPOINT}/transfers/${encodeURIComponent(conversationId)}`)
            .then((items) => {
                if (cancelled || !Array.isArray(items)) return;
                items.slice().reverse().forEach(upsertWorkspaceTransfer);
            })
            .catch(() => {
                // Workspace may not be initialized yet; chat loading should remain unaffected.
            });
        return () => {
            cancelled = true;
        };
    }, [conversationId]);

    const loadAvailableModels = useCallback(
        async ({preserveSelection = false, signal, isCurrent = () => true, onError} = {}) => {
            const connection = getBackendConnection();
            const active = () => isCurrent() && isCurrentConnection(connection)
                && activeConversationIdRef.current === conversationId;
            if (!active()) return null;
            try {
                const modelsData = await apiClient.get(apiEndpoint.CHAT_MODELS_ENDPOINT, {
                    params: { conversationId: conversationId },
                    ...(signal ? { signal } : {}),
                });
                if (!active()) return null;
                // Bind model capabilities to the remotely fetched model objects.
                // ChatBox receives selectedModel directly from this list, so keeping
                // support_vision here makes the eye toggle react to model refreshes
                // and model switches without a second settings request.
                const normalizedModels = Array.isArray(modelsData) ? modelsData.map(normalizeRemoteChatModel) : [];
                setModels(normalizedModels);

                if (normalizedModels.length === 0) {
                    const emptyModel = { name: t('no_models') };
                    selectedModelRef.current = emptyModel;
                    setSelectedModel(emptyModel);
                    setAdvancedSettings([]);
                    return normalizedModels;
                }

                const currentModelId = preserveSelection ? selectedModelRef.current?.id : null;
                const nextModel =
                    (currentModelId ? normalizedModels.find((item) => item.id === currentModelId) : null) ||
                    normalizedModels[0];

                selectedModelRef.current = nextModel;
                setSelectedModel(nextModel);
                setAdvancedSettings(Array.isArray(nextModel?.options) ? nextModel.options : []);
                return normalizedModels;
            } catch (error) {
                if (active() && !isCancelledChatRead(error)) {
                    if (onError) onError(error);
                    else toast.error(t('load_models_error', { message: error?.message || t('unknown_error') }));
                }
                return null;
            }
        },
        [conversationId, t],
    );

    useEffect(() => {
        if (!isSidebarOpen || remoteSettingsPanel) return;
        // Reopening the settings should read the current backend schema.
        void loadAvailableModels({ preserveSelection: true });
    }, [isSidebarOpen, loadAvailableModels, remoteSettingsPanel]);

    const modelSettingsRefreshRevision = Number(settingsRefreshVersions?.['chat.models'] || 0);
    const runtimeOptionsRefreshRevision = Number(settingsRefreshVersions?.['chat.runtime-options'] || 0);
    const lastSettingsModelRefreshRef = useRef(`${modelSettingsRefreshRevision}:${runtimeOptionsRefreshRevision}`);

    useEffect(() => {
        const refreshKey = `${modelSettingsRefreshRevision}:${runtimeOptionsRefreshRevision}`;
        if (lastSettingsModelRefreshRef.current === refreshKey) return;
        lastSettingsModelRefreshRef.current = refreshKey;
        loadAvailableModels({ preserveSelection: true });
    }, [loadAvailableModels, modelSettingsRefreshRevision, runtimeOptionsRefreshRevision]);

    useEffect(() => {
        const connection = getBackendConnection();
        if (isNewConversationIdRef.current) {
            setLoadedConversationControls({conversationId, connection});
            return;
        }
        const controller = new AbortController();
        const isCurrent = () => !controller.signal.aborted && activeConversationIdRef.current === conversationId
            && isCurrentConnection(connection);
        let modelsData = null;
        let loadedConversation = null;
        let conversationPending = false;
        let modelsPending = false;
        const toastId = kind => `chat-controls-${kind}-${conversationId || 'new'}`;
        const showRetry = (kind, error, retry) => toast.error(
            t(`load_${kind}_error`, {message: error?.message || t('unknown_error')}),
            {
                id: toastId(kind), action: {label: t('retry'), onClick: retry},
                closeButton: true, duration: Infinity,
            },
        );
        const applyControls = () => {
            if (!modelsData || (conversationId && !loadedConversation)) return;
            if (loadedConversation) {
                const selected = modelsData.find(item => item.id === loadedConversation.model);
                if (selected) {
                    selectedModelRef.current = selected;
                    setSelectedModel(selected);
                }
                if (loadedConversation.options) setAdvancedSettings(loadedConversation.options);
            }
            setLoadedConversationControls({conversationId, connection});
        };
        const requestConversation = async () => {
            if (!isCurrent() || conversationPending) return;
            conversationPending = true;
            try {
                const data = await apiClient.get(apiEndpoint.CHAT_CONVERSATIONS_ENDPOINT + '/' + conversationId, {
                    signal: controller.signal,
                });
                if (!isCurrent()) return;
                setConversationMeta(data);
                loadedConversation = data;
                applyContextCompactionState(data?.contextCompactionState || {});
                if (data.defaultOptions) {
                    getOptionWriter(conversationId).apply({options: data.defaultOptions, revision: data.optionsRevision});
                }
                toast.dismiss(toastId('conversation'));
                applyControls();
            } catch (error) {
                if (isCurrent() && !isCancelledChatRead(error)) showRetry('conversation', error, requestConversation);
            } finally {
                conversationPending = false;
            }
        };
        const requestModels = async () => {
            if (!isCurrent() || modelsPending) return;
            modelsPending = true;
            try {
                modelsData = await loadAvailableModels({
                    signal: controller.signal, isCurrent, onError: error => showRetry('models', error, requestModels),
                });
                if (!isCurrent() || !modelsData) return;
                toast.dismiss(toastId('models'));
                applyControls();
            } finally {
                modelsPending = false;
            }
        };
        setLoadedConversationControls(null);
        if (conversationId) void requestConversation();
        void requestModels();
        return () => {
            controller.abort();
            toast.dismiss(toastId('models'));
            toast.dismiss(toastId('conversation'));
        };
    }, [applyContextCompactionState, conversationId, getOptionWriter, loadAvailableModels, t]);

    useEffect(() => {
        if (isNewConversationIdRef.current) {
            // The first message already carries the pending settings. Avoid a
            // racing GET that can replace them with defaults before persistence.
            // The first window is seeded over WS instead; let its turn and
            // reconnect events use the same incremental reads as an opened chat.
            lastHydratedConversationIdRef.current = conversationId;
            isMessageLoadedRef.current = true;
            isNewConversationIdRef.current = false;
            setIsNewConversationId(false);
            return;
        }
        const controller = new AbortController();
        const connection = getBackendConnection();
        const isCurrent = () => !controller.signal.aborted && activeConversationIdRef.current === conversationId
            && isCurrentConnection(connection);
        let pending = false;
        let errorToastId;
        const ownedToasts = errorToastsIds.current;
        const requestMessages = async () => {
            if (!isCurrent() || pending) return;
            pending = true;
            const needsFirstPaint = lastHydratedConversationIdRef.current !== conversationId;
            setIsLoading(needsFirstPaint);
            setIsLoadingError(false);
            if (errorToastId !== undefined) {
                toast.dismiss(errorToastId);
                ownedToasts.delete(errorToastId);
                errorToastId = undefined;
            }
            try {
                if (needsFirstPaint) setHistoryAutoLoadReady(false);
                const messagesData = await apiClient.get(apiEndpoint.CHAT_MESSAGES_ENDPOINT, {
                    params: {conversationId, limit: HISTORY_PAGE_SIZE, executionTimeline: 1},
                    signal: controller.signal,
                });
                if (!isCurrent() || historyWindowReadRef.current) return;
                if (!Array.isArray(messagesData?.messagesOrder)) throw new Error(t('unknown_error'));

                // A durable snapshot may already include the queued deltas.
                // Flush first so the existing monotonic reconciliation sees them
                // instead of appending the same prefix a second time later.
                streamBatchRef.current?.flush();
                const snapshotMessages = decorateMessages(messagesData.messages || {});
                let snapshotOrder = messagesData.messagesOrder;
                if (messagesData.haveMore) snapshotOrder = ['<PREV_MORE>', ...messagesData.messagesOrder];

                const shouldPreserveLiveState =
                    lastHydratedConversationIdRef.current === conversationId &&
                    !historyNavigationLockedRef.current &&
                    liveStreamMessageIdsRef.current.size > 0;
                const reconciled = shouldPreserveLiveState
                    ? reconcileHistorySnapshotWithLiveState({
                          snapshotMessages,
                          snapshotOrder,
                          currentMessages: messagesRef.current,
                          currentOrder: messagesOrderRef.current,
                          liveMessageIds: liveStreamMessageIdsRef.current,
                      })
                    : { messages: snapshotMessages, order: snapshotOrder };

                setMessages(reconciled.messages);
                messagesRef.current = reconciled.messages;
                setMessagesOrder(reconciled.order);
                messagesOrderRef.current = reconciled.order;
                lastHydratedConversationIdRef.current = conversationId;
                historyNavigationLockedRef.current = false;
                setHasLaterHistory(false);

                setTimeout(() => {
                    if (!isCurrent()) return;
                    setTimeout(() => {
                        if (!isCurrent() || historyNavigationLockedRef.current) return;
                        userAutoScrollUnlockUntilRef.current = 0;
                        isAutoScrollEnabledRef.current = true;
                        pendingScrollRef.current = true;
                        markProgrammaticScroll(700);
                        checkScrollPosition(true);
                        executePendingScroll();
                        const container = messagesContainerRef.current;
                        if (container) {
                            const { scrollHeight, clientHeight } = container;
                            const shouldShowButton = scrollHeight > clientHeight + 100;
                            setShowScrollToBottomButton(shouldShowButton);
                        }
                        setHistoryAutoLoadReady(true);
                    }, 50);
                }, 100);
                emitMessagesLoaded(isCurrent);
            } catch (error) {
                if (!isCurrent() || isCancelledChatRead(error)) return;
                errorToastId = toast.error(t('load_messages_error', {message: error?.message || t('unknown_error')}), {
                    action: {label: t('retry'), onClick: requestMessages},
                    closeButton: true,
                    duration: Infinity,
                });
                ownedToasts.set(errorToastId, true);
                setIsLoadingError(needsFirstPaint);
            } finally {
                pending = false;
                if (isCurrent()) setIsLoading(false);
            }
        };
        if (conversationId) {
            retryMessagesRef.current = requestMessages;
            void requestMessages();
        } else {
            setIsLoading(false);
            setIsLoadingError(false);
        }
        setIsFirstMessageSend(true);
        return () => {
            controller.abort();
            if (retryMessagesRef.current === requestMessages) retryMessagesRef.current = null;
            if (errorToastId !== undefined) {
                toast.dismiss(errorToastId);
                ownedToasts.delete(errorToastId);
            }
        };
    }, [
        checkScrollPosition,
        conversationId,
        decorateMessages,
        emitMessagesLoaded,
        executePendingScroll,
        isAutoScrollEnabledRef,
        markProgrammaticScroll,
        pendingScrollRef,
        randomMark,
        setMessages,
        setShowScrollToBottomButton,
        t,
    ]);

    const handleSidebarClose = useCallback(async () => {
        if (remoteSettingsPanel && remoteSettingsPanelRef.current && !(await remoteSettingsPanelRef.current.canClose())) return;
        setIsSidebarOpen(false);
    }, [remoteSettingsPanel]);
    const handleSidebarToggle = useCallback(async () => {
        if (remoteSettingsPanel && isSidebarOpen) {
            if (remoteSettingsPanelRef.current && !(await remoteSettingsPanelRef.current.canClose())) return;
            setRemoteSettingsPanel(null);
            return;
        }
        setRemoteSettingsPanel(null);
        setIsSidebarOpen((prev) => !prev);
    }, [remoteSettingsPanel, isSidebarOpen]);
    const handleOpenSelfMessages = useCallback(async () => {
        if (!conversationId) return;
        if (isSidebarOpen && remoteSettingsPanel?.conversationId === conversationId) {
            await handleSidebarClose();
            return;
        }
        setRemoteSettingsPanel({
            title: '自消息',
            conversationId,
            endpoint: `/conversation-self-messages/conversations/${encodeURIComponent(conversationId)}/settings`,
        });
        setIsSidebarOpen(true);
    }, [conversationId, isSidebarOpen, remoteSettingsPanel, handleSidebarClose]);

    useBrowserBackLayer(
        isSidebarOpen,
        () => {
            void handleSidebarClose();
            return true;
        },
        { kind: 'chat-sidebar' },
    );

    const notificationFocusRef = useRef(null);
    const selfMessageFocusRef = useRef(null);
    useEffect(() => {
        const id = new URLSearchParams(routeLocation.search).get('focusSelfMessage');
        if (!conversationId || !id || id.length > 200) return undefined;
        const key = `${conversationId}:${routeLocation.key}:${id}`;
        if (selfMessageFocusRef.current === key) return undefined;
        selfMessageFocusRef.current = key;
        let cancelled = false, opened = false;
        void (async () => {
            if (remoteSettingsPanelRef.current && !(await remoteSettingsPanelRef.current.canClose())) return;
            if (cancelled) return;
            opened = true;
            const endpoint = `/conversation-self-messages/conversations/${encodeURIComponent(conversationId)}`;
            setRemoteSettingsPanel({ title: '自消息', conversationId, endpoint: `${endpoint}/settings`,
                initialDetailEndpoint: `${endpoint}/records/${encodeURIComponent(id)}/dialog` });
            setIsSidebarOpen(true);
        })();
        return () => {
            cancelled = true;
            if (!opened && selfMessageFocusRef.current === key) selfMessageFocusRef.current = null;
        };
    }, [conversationId, routeLocation.search, routeLocation.key]);
    useEffect(() => {
        const id = new URLSearchParams(window.location.search).get('focusMessage');
        const key = `${conversationId}:${id}`;
        if (!id || !isMessageLoadedRef.current || notificationFocusRef.current === key) return;
        notificationFocusRef.current = key;
        void jumpToMessage(id);
    }, [conversationId, isLoading, messagesOrder.length, jumpToMessage]);

    return (
        <ConversationFreezeContext.Provider value={conversationFreeze}>
        <WidgetPresentationProvider chatBoxHostElement={widgetChatBoxHostElement}>
            <>
                <Motion.div
                    ref={windowRef}
                    data-chat-layout-root="true"
                    data-cwm-conversation-id={conversationId || ''}
                    className={`flex overflow-hidden bg-white ${
                        isWindowMode ? 'shadow-2xl border-2 border-gray-300' : ''
                    }`}
                    animate={{
                        left: isWindowMode ? windowPos.left : 0,
                        top: isWindowMode ? windowPos.top : 0,
                        width: isWindowMode ? windowDimensions.width : '100%',
                        height: isWindowMode ? windowDimensions.height : '100%',
                        borderRadius: isWindowMode ? 16 : 0,
                        scale: isWindowMode && isDragReady ? 1.02 : visible ? 1 : 0.95,
                        opacity: visible ? 1 : 0,
                        boxShadow: isWindowMode
                            ? isDragReady
                                ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                                : '0 10px 30px -5px rgba(0, 0, 0, 0.2)'
                            : 'none',
                    }}
                    style={{
                        position: isWindowMode ? 'fixed' : 'relative',
                        zIndex: isWindowMode ? 9999 : 0,
                        pointerEvents: visible ? 'auto' : 'none',
                        width: isWindowMode ? undefined : '100%',
                        height: isWindowMode ? undefined : '100%',
                    }}
                    initial={false}
                    layout={isReady}
                    transition={
                        isResizing || isDragging
                            ? { duration: 0 }
                            : {
                                  duration: 0.35,
                                  ease: [0.25, 0.1, 0.25, 1],
                                  layout: {
                                      duration: 0.35,
                                  },
                                  width: {
                                      type: 'spring',
                                      stiffness: 300,
                                      damping: 30,
                                      restDelta: 0.5,
                                  },
                                  left: { type: 'tween', duration: isResizing || isDragging ? 0 : 0.35 },
                                  top: { type: 'tween', duration: isResizing || isDragging ? 0 : 0.35 },
                                  opacity: { duration: 0.25 },
                                  scale: { duration: 0.25 },
                              }
                    }
                >
                    <div
                        className="flex-1 min-w-0 flex flex-col relative h-full w-full overflow-hidden"
                        ref={chatPageRef}
                        data-notification-conversation-id={conversationId}
                        data-chat-page-root="true"
                        data-cwm-conversation-id={conversationId || ''}
                    >
                        <ChatHeader
                            models={models}
                            selectedModel={selectedModel}
                            controlsLoading={!conversationControlsReady}
                            isModelPopoverOpen={isModelPopoverOpen}
                            previewModel={previewModel}
                            isMobile={isMobile}
                            t={t}
                            handlePopoverOpenChange={handlePopoverOpenChange}
                            handleModelItemClick={handleModelItemClick}
                            handleModelItemMouseEnter={handleModelItemMouseEnter}
                            scrollToSelectedItem={scrollToSelectedItem}
                            handleSidebarToggle={handleSidebarToggle}
                            conversationId={conversationId}
                            onOpenRuntimeInspector={handleOpenRuntimeInspector}
                            onOpenSelfMessages={handleOpenSelfMessages}
                            selfMessagesOpen={isSidebarOpen && remoteSettingsPanel?.conversationId === conversationId}
                            runtimeInspectorDisabled={!conversationId}
                            isWindowMode={isWindowMode}
                            handleDragMouseDown={handleDragMouseDown}
                            handleDragTouchStart={handleDragTouchStart}
                            handleDragTouchMove={handleDragTouchMove}
                            handleDragTouchEnd={handleDragTouchEnd}
                            isDragReady={isDragReady}
                            showTaskButton={standaloneWindow || !documentId}
                            showWindowButton={showWindowButton && !standaloneWindow}
                            onToggleWindow={handleWindowMode}
                            showMinimizeButton={showMinimizeButton}
                            onMinimize={onMinimize}
                            conversationMeta={conversationMeta}
                            contextCompactionState={contextCompactionState}
                            forwardingPending={forwardingPending}
                            stories={stories}
                            onOpenStory={openStory}
                            onRenameStory={renameStory}
                            onDeleteStory={deleteStory}
                        />

                        <ConversationFreezeNotice freeze={conversationFreeze}/>
                        <div className="flex-1 min-h-0 w-full relative overflow-hidden">
                            <ChatHistoryViewport
                                open={avatarImmersive && avatarHistoryOpen}
                                onClose={() => setAvatarHistoryOpen(false)}
                                hostElement={chatPageRef.current}
                                onScrollToBottom={handleScrollToBottomClick}
                                scrollContainerRef={messagesContainerRef}
                            >
                                <div
                                    ref={messagesContainerRef}
                                    className="h-full overflow-y-auto pb-20 pretty-scrollbar"
                                    style={{ maxHeight: 'calc(120vh - 256px)' }}
                                >
                                    <MarkdownRenderBudgetContext.Provider value={reportMessageRenderCost}>
                                    <MessageContainer
                                        key={conversationId}
                                        active={isViewportActive}
                                        messagesOrder={messagesOrder}
                                        messages={messages}
                                        onLoadMore={loadMoreHistory}
                                        isLoadingMore={isLoadingMoreHistory}
                                        onSwitchMessage={switchMessage}
                                        conversationId={conversationId}
                                        speechState={speechState}
                                        onSpeechTextClick={handleSpeechTextClick}
                                        highlightedMessageId={highlightedMessageId}
                                    />
                                    </MarkdownRenderBudgetContext.Provider>
                                    {hasLaterHistory && (
                                        <div className="flex justify-center py-4">
                                            <Button type="button" variant="outline" size="sm"
                                                onClick={loadLaterHistory} disabled={isLoadingLaterHistory}
                                                aria-busy={isLoadingLaterHistory}
                                                className="motion-safe:animate-in motion-safe:fade-in">
                                                {isLoadingLaterHistory && <Loader2 className="size-4 animate-spin"/>}
                                                {t('load_later_messages')}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </ChatHistoryViewport>

                            <QuickUserMessageNavigator
                                items={messageSummaries}
                                activeMessageId={activeVisibleMessageId}
                                pendingMessageId={navigationMessageId}
                                onSelect={jumpToMessage}
                                visible={Boolean(
                                    conversationId &&
                                    showQuickUserMessageNavigator &&
                                    !isMobile &&
                                    isMessageNavigatorWide,
                                )}
                                t={t}
                            />

                            {navigationMessageId && <div role="status" aria-live="polite"
                                className="absolute left-1/2 top-3 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border bg-background/95 px-4 py-2 text-sm shadow-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-150">
                                <Loader2 className="size-4 animate-spin text-primary"/>正在定位消息…
                                <button type="button" aria-label="取消消息跳转" className="rounded-full p-1 text-muted-foreground hover:bg-muted" onClick={cancelJump}><X className="size-3.5"/></button>
                            </div>}

                            {isLoading && <LoadingScreen t={t} />}
                            {isLoadingError && <LoadingFailedScreen t={t} onRetry={() => retryMessagesRef.current?.()}/>}
                        </div>

                        <div className="absolute z-10 inset-x-0 bottom-10 pointer-events-none">
                            <SpeechSubtitleOverlay speechState={speechState} enabled={speechSubtitlesEnabled} t={t} />
                            <SpeechPlayer
                                speechVolume={speechVolume}
                                onSpeechVolumeChange={updateSpeechVolume}
                                speechState={speechState}
                                message={speechState?.messageId ? messages?.[speechState.messageId] : null}
                                autoFollowEnabled={speechAutoFollowEnabled}
                                onAutoFollowToggle={handleSpeechAutoFollowToggle}
                                subtitlesEnabled={speechSubtitlesEnabled}
                                onSubtitlesToggle={updateSpeechSubtitlesEnabled}
                                onPause={pauseActiveSpeech}
                                onResume={resumeActiveSpeech}
                                onStop={() => cancelActiveSpeech(true)}
                                onPrevious={() => seekSpeechSegment(-1)}
                                onNext={() => seekSpeechSegment(1)}
                                onRateChange={updateSpeechRate}
                                browserSpeechVoices={browserSpeechVoices}
                                selectedBrowserSpeechVoiceURI={selectedBrowserSpeechVoiceURI}
                                onBrowserSpeechVoiceChange={updateBrowserSpeechVoice}
                                t={t}
                            />
                        </div>
                        <div
                            ref={immersiveComposer.composerRef}
                            data-avatar-composer="true"
                            onFocusCapture={immersiveComposer.onFocusCapture}
                            onBlurCapture={immersiveComposer.onBlurCapture}
                            inert={avatarImmersive && !immersiveComposer.visible ? true : undefined}
                            className={
                                avatarImmersive
                                    ? 'absolute inset-x-0 bottom-0 z-[60] max-h-[80%] overflow-y-auto rounded-t-3xl border-t border-border/50 shadow-[0_-12px_40px_rgba(0,0,0,0.12)] transition-[transform,opacity] duration-200 ease-out bg-background/95 backdrop-blur-md'
                                    : 'contents'
                            }
                            style={
                                avatarImmersive
                                    ? {
                                          transform: immersiveComposer.visible ? 'translateY(0)' : 'translateY(24px)',
                                          opacity: immersiveComposer.visible ? 1 : 0,
                                          pointerEvents: immersiveComposer.visible ? 'auto' : 'none',
                                      }
                                    : undefined
                            }
                        >
                            {avatarImmersive && (
                                <div
                                    className="flex items-center justify-center gap-4 px-4 pt-3"
                                    aria-label="实时语音控制"
                                >
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="cwm-voice-control-button cwm-voice-control-button--end"
                                        title="挂断"
                                        aria-label="挂断"
                                        onClick={() => {
                                            closeAvatarScene();
                                            void realtimeVoice.stop();
                                        }}
                                    >
                                        <PhoneOff size={22} />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className={`cwm-voice-control-button ${realtimeVoice.state.muted ? 'cwm-voice-control-button--muted' : ''}`}
                                        title={realtimeVoice.state.muted ? '恢复麦克风' : '麦克风静音'}
                                        aria-label={realtimeVoice.state.muted ? '恢复麦克风' : '麦克风静音'}
                                        aria-pressed={realtimeVoice.state.muted}
                                        onClick={realtimeVoice.toggleMute}
                                    >
                                        {realtimeVoice.state.muted ? <MicOff size={21} /> : <Mic size={21} />}
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="cwm-voice-control-button"
                                        title="窗口化"
                                        aria-label="窗口化"
                                        onClick={toggleAvatarExpanded}
                                    >
                                        <Minimize2 size={21} />
                                    </Button>
                                </div>
                            )}
                            <div
                                ref={setWidgetChatBoxHostElement}
                                data-widget-chatbox-floating-host="true"
                                className="pointer-events-auto relative z-20 mx-auto w-full max-w-225 px-4"
                            />
                            <div className="relative shrink-0 w-full">
                                <ScrollToBottomButton
                                    isVisible={showScrollToBottomButton}
                                    onClick={handleManualScrollToBottomClick}
                                />
                                <ChatBox
                                    onOpenRuntimeInspector={handleOpenRuntimeInspector}
                                    immersive={avatarImmersive}
                                    controlsLoading={!conversationControlsReady}
                                    settingsRefreshRevision={`${modelSettingsRefreshRevision}:${runtimeOptionsRefreshRevision}`}
                                    onSendMessage={handleSendMessage}
                                    turnSubmissionPhase={turnSubmission?.phase || ''}
                                    conversationId={conversationId}
                                    attachmentsMeta={attachments}
                                    setAttachments={setAttachments}
                                    onAttachmentRemove={onAttachmentRemove}
                                    uploadFiles={uploadFiles}
                                    FilePickerCallback={handleFilePicker}
                                    PicPickerCallback={handlePicPicker}
                                    onImagePaste={handleImagePaste}
                                    onRetryUpload={handleRetryUpload}
                                    onCancelUpload={handleCancelUpload}
                                    onDropFiles={handleSelectedFiles}
                                    onFolderDetected={handleFolderDetected}
                                    onHeightChange={handleChatBoxHeightChange}
                                    dropTargetRef={chatPageRef}
                                    editorHostRef={chatPageRef}
                                    selectedModel={selectedModel}
                                    isWindowMode={isWindowMode}
                                    onVoiceRecordingStart={handleVoiceRecordingStart}
                                    onVoicePcmReady={handleVoicePcmReady}
                                    onVoiceRecordingCancel={handleVoiceRecordingCancel}
                                    onRealtimeVoiceStart={handleRealtimeVoiceStart}
                                    selectedWorkspaceIds={
                                        Array.isArray(advancedSettingsValues?.workspaceIds)
                                            ? advancedSettingsValues.workspaceIds
                                            : advancedSettingsValues?.workspaceId
                                              ? [advancedSettingsValues.workspaceId]
                                              : []
                                    }
                                    onWorkspaceChange={(workspaceIds) => {
                                        const normalized = Array.isArray(workspaceIds) ? workspaceIds : [];
                                        setAdvancedSettingsValues((current) => ({
                                            ...current,
                                            workspaceIds: normalized,
                                            workspaceId: normalized.length === 1 ? normalized[0] : null,
                                        }));
                                        setInitialSettingValues(null);
                                    }}
                                />
                            </div>
                        </div>

                        <RuntimeInspectorDialog
                            conversationId={conversationId}
                            briefOrderFingerprint={messageSummaryFingerprintRef.current}
                            open={runtimeInspectorOpen}
                            document={runtimeInspectorDocument}
                            loading={runtimeInspectorLoading}
                            error={runtimeInspectorError}
                            stale={runtimeInspectorStale}
                            activeTab={runtimeInspectorActiveTab}
                            activeMessageId={activeVisibleMessageId}
                            briefItems={messageSummaries}
                            briefLoading={messageSummaryLoading}
                            modelCallLoadingId={runtimeInspectorModelCallLoadingId}
                            toolCallLoadingId={runtimeInspectorToolCallLoadingId}
                            onClose={closeInspector}
                            onJumpToMessage={jumpToMessage}
                            onRefresh={handleRefreshRuntimeInspector}
                            onTabChange={handleRuntimeInspectorTabChange}
                            onLoadModelCall={loadRuntimeInspectorModelCall}
                            onLoadToolCall={loadRuntimeInspectorToolCall}
                        />

                        {avatarImmersive && !immersiveComposer.visible && (
                            <Button
                                variant="secondary"
                                size="sm"
                                className="absolute bottom-2 left-1/2 z-[70] -translate-x-1/2 shadow"
                                onPointerEnter={immersiveComposer.show}
                                onFocus={immersiveComposer.show}
                                onClick={immersiveComposer.show}
                                aria-label="显示输入框"
                            >
                                输入消息
                            </Button>
                        )}
                        <footer
                            className={
                                avatarImmersive || standaloneWindow
                                    ? 'hidden'
                                    : 'flex h-8 shrink-0 items-center justify-center px-4 bg-background'
                            }
                        >
                            <span className="text-xs text-gray-500">
                                © {new Date().getFullYear()} lovePikachu. All rights reserved.
                            </span>
                        </footer>
                    </div>

                    <div
                        data-execution-dock-root="true"
                        data-cwm-conversation-id={conversationId || ''}
                        className="relative h-full w-0 shrink-0 overflow-hidden bg-white"
                    />
                    <ExecutionHost conversationId={conversationId} messageOrder={messagesOrder} messages={messages}
                        selectedModel={selectedModel} />

                    {avatarSceneOpen && (
                        <AvatarScenePanel
                            modelId={conversationId ? undefined : advancedSettingsValues.avatarModelId}
                            modelRevision={avatarModelRevision}
                            conversationId={conversationId}
                            onClose={closeAvatarScene}
                            hostElement={chatPageRef.current}
                            expanded={avatarExpanded}
                            onToggleExpanded={toggleAvatarExpanded}
                            onOpenHistory={
                                standaloneWindow
                                    ? undefined
                                    : () => {
                                          if (isMobile) setAvatarHistoryOpen(true);
                                          else openIndependentChat();
                                      }
                            }
                        />
                    )}
                    <RealtimeVoiceSurface
                        avatarSceneOpen={avatarSceneOpen}
                        onToggleAvatarScene={() => {
                            toggleAvatarScene();
                            realtimeVoice.setMinimized(true);
                        }}
                        state={{ ...realtimeVoice.state, minimized: avatarImmersive || realtimeVoice.state.minimized }}
                        minimizedHost={avatarImmersive ? chatPageRef.current : null}
                        onEnd={() => {
                            closeAvatarScene();
                            void realtimeVoice.stop();
                        }}
                        onMinimize={() => realtimeVoice.setMinimized(true)}
                        onRestore={() => {
                            setAvatarExpanded(false);
                            realtimeVoice.setMinimized(false);
                        }}
                        onToggleMute={realtimeVoice.toggleMute}
                    />

                    <RightSidebar
                        isOpen={isSidebarOpen}
                        onClose={handleSidebarClose}
                        title={remoteSettingsPanel?.title}
                        children={remoteSettingsPanel ? <RemoteSettingsPanel ref={remoteSettingsPanelRef}
                            active={isSidebarOpen && remoteSettingsPanel.conversationId === conversationId}
                            endpoint={remoteSettingsPanel.endpoint} conversationId={remoteSettingsPanel.conversationId}
                            initialDetailEndpoint={remoteSettingsPanel.initialDetailEndpoint} /> : undefined}
                        advancedSettings={advancedSettings}
                        initialSettingValues={initialSettingValues || advancedSettingsValues}
                        settingsInstanceKey={settingsInstanceKey}
                        conversationId={conversationId}
                        onSettingChange={(values, change) => {
                            if (conversationMeta?.conversationKind === 'agent_session') {
                                const changed = Object.fromEntries(
                                    Object.entries(values).filter(
                                        ([key, value]) =>
                                            key !== 'avatarModelId' &&
                                            JSON.stringify(value) !== JSON.stringify(advancedSettingsValues[key]),
                                    ),
                                );
                                if (Object.keys(changed).length) queueAgentConfiguration({ options: changed });
                            } else if (conversationId && change) {
                                const patch = change.patch || (change.path?.length === 1 ? {[change.path[0]]: change.value} : {});
                                const allowed = Object.fromEntries(Object.entries(patch).filter(([key]) => !['avatarModelId', 'workspaceId', 'workspaceIds'].includes(key)));
                                if (Object.keys(allowed).length) getOptionWriter(conversationId).edit(allowed,
                                    Object.keys(allowed).some((key) => key.startsWith('botForward')) || typeof change.value !== 'string' ? 0 : 200);
                            }

                            if (
                                conversationId &&
                                values.avatarModelId &&
                                values.avatarModelId !== advancedSettingsValues.avatarModelId
                            ) {
                                const targetConversation = conversationId;
                                const previousModel = advancedSettingsValues.avatarModelId;
                                avatarSelectionQueue.current = avatarSelectionQueue.current
                                    .catch(() => {})
                                    .then(async () => {
                                        const result = await emitEvent({
                                            event: 'avatar.scene.select',
                                            conversationId: targetConversation,
                                            payload: { modelId: values.avatarModelId },
                                        });
                                        if (!result.success) throw new Error(result.message || '角色模型保存失败');
                                        if (avatarConversationRef.current === targetConversation)
                                            setAvatarModelRevision((revision) => revision + 1);
                                    })
                                    .catch((error) => {
                                        toast.error(error.message || '角色模型保存失败');
                                        if (avatarConversationRef.current === targetConversation)
                                            setAdvancedSettingsValues((current) =>
                                                current.avatarModelId === values.avatarModelId
                                                    ? { ...current, avatarModelId: previousModel }
                                                    : current,
                                            );
                                    });
                            }
                            setAdvancedSettingsValues(values);
                            setInitialSettingValues(null);
                        }}
                        t={t}
                        containerRef={chatPageRef}
                        isWindowMode={isWindowMode}
                    />
                    {isWindowMode && (
                        <ResizeHandles
                            onResizeMouseDown={handleResizeMouseDown}
                            onResizeTouchStart={handleResizeTouchStart}
                        />
                    )}
                </Motion.div>

                {isWindowMode && (isDragging || isResizing) && (
                    <div
                        className="fixed inset-0 bg-transparent pointer-events-auto z-[9998]"
                        style={{
                            cursor: ghostCursor,
                        }}
                    />
                )}

                <StoryReader
                    story={activeStory}
                    open={storyReaderOpen}
                    onClose={() => {
                        stopStorySpeech();
                        setStoryReaderOpen(false);
                    }}
                    onUpdatePartMedia={updateStoryPartMedia}
                    onSpeakPart={speakStoryPart}
                    onStopSpeech={stopStorySpeech}
                    speechState={speechState}
                    subtitlesEnabled={speechSubtitlesEnabled}
                    onSubtitlesToggle={updateSpeechSubtitlesEnabled}
                    t={t}
                />

                <DeleteConfirmDialog
                    open={showDeleteConfirm}
                    onOpenChange={(open) => {
                        if (messageDeletionRef.current) return;
                        setShowDeleteConfirm(open);

                        if (!open) {
                            setPendingDeleteMsgId(null);
                        }
                    }}
                    isDeleting={isDeletingMessage}
                    title={t('confirm_delete_title')}
                    description={t('confirm_delete_description')}
                    cancelText={t('cancel')}
                    confirmText={t('confirm')}
                    onConfirm={() => { void submitMessageDeletion(pendingDeleteMsgId, { closeDialog: true }); }}
                />
            </>
        </WidgetPresentationProvider>
        </ConversationFreezeContext.Provider>
    );
}

export default ChatPage;
