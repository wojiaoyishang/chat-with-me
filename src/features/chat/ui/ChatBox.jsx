import { normalizeBuiltinToolValue } from './builtinToolValue.js';
import {applyToolPermissionsToStatus, collectToolPermissionGroups, collectToolPermissions, getToolPermissionAliases, getToolPermissionKey} from '@/features/tools/toolPermissions.js';
import React, { useState, useRef, useEffect, useLayoutEffect, useMemo, useCallback, memo } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from 'sonner';
import { apiEndpoint } from '@/config.js';
import { getLocalSetting, setLocalSetting, useIsMobile } from '@/lib/tools.jsx';
import { emitEvent, onEvent } from '@/context/useEventStore.jsx';
import { backendStorageKey } from '../../../runtime/backend/connection.js';
import { chatboxResources, chatboxResourceScope } from './chatbox/chatboxResources.js';
import { chatboxConfigurationFingerprint } from './chatbox/chatboxResource.js';

import ChatBoxHeader from './ChatBoxHeader';
import {useConversationMutationGuard} from '../freeze/ConversationFreezeContext.jsx';
import ToolButtons, { BuiltinToolButton } from './ToolButtons';
import AttachmentShowcase from './AttachmentShowcase';
import ChatAttachmentLibraryDialog from './ChatAttachmentLibraryDialog';
import FileUploadProgress from './FileUploadProgress';
import DropFileLayer from './DropFileLayer.jsx';
import MessageInput from './chatbox/components/MessageInput';
import EditMessageIndicator from './chatbox/components/EditMessageIndicator';
import ComposerPrimaryAction from './chatbox/components/ComposerPrimaryAction';
import VoiceInputButton from './chatbox/components/VoiceInputButton';
import VoicePermissionDialog from './chatbox/components/VoicePermissionDialog';
import ChatBoxInteractionHost from './chatbox/components/ChatBoxInteractionHost';
import PendingExecutionGuidanceQueue from './chatbox/components/PendingExecutionGuidanceQueue.jsx';
import { getAttachmentId, getVisionAttachmentIds } from '../attachmentVision.js';
import { appendLibraryAttachments } from '../attachmentLibrary.js';
import {
    acceptGuidanceSnapshot,
    clearAcceptedGuidanceDraft,
    collectPendingGuidance,
    guidanceActionError,
    guidanceDraftFingerprint,
    mergePendingGuidanceDraft,
} from '../composer/pendingGuidance.js';
import {
    clearComposerDraft,
    clearComposerGuidanceSubmission,
    moveComposerConversationDrafts,
    readComposerDraft,
    readComposerGuidanceSubmission,
    saveComposerGuidanceSubmission,
    saveComposerSnapshot,
} from '../composer/draftStore.js';
import {
    clearMountedComposerDraft,
    mountComposerDraft,
    newestComposerDraft,
    readMountedComposerDraft,
} from '../composer/messageDraftMount.js';
import { modelSupportsVision } from '../modelCapabilities.js';
import RoleSelector from './chatbox/components/RoleSelector';
import FullscreenEditorModal from './chatbox/components/FullscreenEditorModal';
import { useExtraToolsMenuItems } from './chatbox/components/ExtraToolsMenuItems';
import ConversationToolsDialog from '@/features/tools/components/ConversationToolsDialog';
import {
    useExecutionStore,
    shouldIgnoreExecutionUpdate,
    upsertExecution,
} from '@/features/execution/useExecutionStore.js';
import WorkspaceSettingsDialog from '@/features/workspace/WorkspaceSettingsDialog.jsx';
import { deepMerge, setNestedValue } from './chatbox/utils/toolState';
import {
    createPcm16kRecorder,
    createSilentWaveformLevels,
    ensureMicrophonePermission,
    isVoicePermissionFlowCancelled,
    requestMicrophoneStream,
} from './chatbox/utils/voiceRecorder';

const realtimeActionErrorMessage = (response, fallback) =>
    response?.value || response?.message || (response?.code ? String(response.code) : '') || fallback;

const createExecutionGuidanceId = () => {
    try {
        if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    } catch {
        // Ignore browser crypto probing failures and use a local-only fallback.
    }
    return `guidance-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const VOICE_WAVEFORM_BARS = 56;
const VOICE_RECOGNITION_ENGINE_SETTING_KEY = 'VoiceRecognitionEngine';
const TOOL_APPROVAL_MODE_SETTING_KEY = 'ToolApprovalMode';
const normalizeVoiceRecognitionEngine = (value) =>
    String(value || 'remote').toLowerCase() === 'local' ? 'local' : 'remote';

const applyLocalSettingBackedExtraToolStatus = (status, toolsConfig = []) => {
    let result = { ...status };

    const visit = (items = [], parentPath = []) => {
        items.forEach((item) => {
            if (!item) return;
            if (item.type === 'tool-region') {
                visit(item.children || [], parentPath);
                return;
            }
            if (!item.name) return;
            const currentPath = [...parentPath, item.name];

            if (item.type === 'radio' && item.name === 'tool_audit_mode') {
                const savedMode = getLocalSetting(TOOL_APPROVAL_MODE_SETTING_KEY, 'off');
                result = setNestedValue(
                    result,
                    currentPath,
                    ['off', 'semi', 'auto'].includes(savedMode) ? savedMode : 'off',
                );
            }

            if (item.type === 'radio' && item.name === VOICE_RECOGNITION_ENGINE_SETTING_KEY) {
                const allowedValues = new Set((item.children || []).map((child) => child?.name).filter(Boolean));
                const fallbackValue = allowedValues.has(item.default)
                    ? item.default
                    : allowedValues.has('remote')
                      ? 'remote'
                      : item.children?.[0]?.name || 'remote';
                const localValue = normalizeVoiceRecognitionEngine(
                    getLocalSetting(VOICE_RECOGNITION_ENGINE_SETTING_KEY, fallbackValue),
                );
                const nextValue =
                    allowedValues.size === 0 || allowedValues.has(localValue) ? localValue : fallbackValue;
                result = setNestedValue(result, currentPath, nextValue);
            }

            if (item.type === 'group' && item.children) {
                visit(item.children, currentPath);
            }
        });
    };

    visit(toolsConfig);
    return result;
};

const extractLocalOnlyExtraToolStatus = (toolsConfig = [], status = {}) => {
    const visit = (items = [], currentStatus = {}) => {
        const result = {};
        items.forEach((item) => {
            if (!item) return;
            if (item.type === 'tool-region') {
                Object.assign(result, visit(item.children || [], currentStatus));
                return;
            }
            if (!item.name || item.type === 'tool') return;
            const value = currentStatus?.[item.name];
            if (item.type === 'group') {
                const child = visit(item.children || [], value && typeof value === 'object' ? value : {});
                if (Object.keys(child).length > 0) result[item.name] = child;
                return;
            }
            if (item.type === 'toggle' || item.type === 'radio') {
                if (value !== undefined) result[item.name] = value;
            }
        });
        return result;
    };
    return visit(toolsConfig, status);
};


// ========== 主组件 ==========

function ChatBox({
    onSendMessage,
    readOnly = false,
    controlsLoading = false,
    FilePickerCallback,
    PicPickerCallback,
    conversationId,
    attachmentsMeta = [],
    setAttachments,
    uploadFiles = [],
    onAttachmentRemove,
    onImagePaste,
    onRetryUpload,
    onCancelUpload,
    onDropFiles,
    onFolderDetected,
    onHeightChange,
    dropTargetRef,
    editorHostRef,
    selectedModel,
    isWindowMode = false,
    immersive = false,
    onVoicePcmReady,
    onVoiceRecordingStart,
    onVoiceRecordingCancel,
    onRealtimeVoiceStart,
    settingsRefreshRevision = '',
    turnSubmissionPhase = '',
    selectedWorkspaceIds = [],
    onWorkspaceChange,
}) {
    const { t } = useTranslation();
    const voiceText = useMemo(() => {
        const translate = (key, defaultValue) => t(key, { defaultValue });
        return {
            input: translate('voice_input', 'Voice input'),
            switchToText: translate('voice_input_switch_to_text', 'Switch to text input'),
            cancelRecording: translate('voice_input_cancel_recording', 'Cancel recording'),
            recordingAria: translate('voice_input_recording_aria', 'Voice input in progress'),
            recognizingAria: translate('voice_input_recognizing_aria', 'Recognizing voice input'),
            recognizingText: translate('voice_input_recognizing', 'Recognizing...'),
            holdToRecord: translate('voice_input_hold_to_record', 'Hold to record voice'),
            releaseToFinish: translate('voice_input_release_to_finish', 'Release to finish voice input'),
            permissionTitle: translate('voice_input_permission_title', 'Microphone permission required'),
            permissionIntro: translate(
                'voice_input_permission_intro',
                'Voice input needs microphone access. Please choose Allow in the browser permission prompt.',
            ),
            permissionConfirm: translate('voice_input_permission_confirm', 'Continue'),
            permissionCancel: translate('voice_input_permission_cancel', 'Not now'),
            permissionDeniedTitle: translate('voice_input_permission_denied_title', 'Microphone access failed'),
            permissionDeniedMessage: translate(
                'voice_input_permission_denied_message',
                'Could not access the microphone. Please allow microphone access in your browser settings and try again.',
            ),
            permissionDeniedConfirm: translate('voice_input_permission_denied_confirm', 'Got it'),
            microphoneUnsupported: translate(
                'voice_input_microphone_unsupported',
                'This browser does not support microphone recording.',
            ),
            recordingFailed: translate(
                'voice_input_record_failed',
                'Could not process the recording. Please try again.',
            ),
        };
    }, [t]);
    const isMobileDevice = useIsMobile();
    const highZClass = isWindowMode ? 'z-[100000]' : '';

    // ========== 状态管理 ==========
    const [messageContent, setMessageContent] = useState(
        () => readComposerDraft({ conversationId, mode: 'normal' })?.content || '',
    );
    const [toolsStatus, setToolsStatus] = useState({});
    const [toolCatalogRevision, setToolCatalogRevision] = useState(0);
    const configuredToolsConversationRef = useRef(null);
    const toolConfigurationRequestRef = useRef(null);
    const toolConfigurationFingerprintRef = useRef(null);
    const settingsRefreshRevisionRef = useRef(settingsRefreshRevision);
    const [runtimeToolPermissions, setRuntimeToolPermissions] = useState({});
    const [conversationToolDefaults, setConversationToolDefaults] = useState({});
    const [conversationToolsDialogOpen, setConversationToolsDialogOpen] = useState(false);
    const [pendingToolPermissionNames, setPendingToolPermissionNames] = useState(() => new Set());
    const [conversationToolSyncCount, setConversationToolSyncCount] = useState(0);
    const [workspaceSettingsDialogOpen, setWorkspaceSettingsDialogOpen] = useState(false);
    const [attachmentLibraryRequest, setAttachmentLibraryRequest] = useState(null);
    // Workspace selection is persisted through a dedicated HTTP endpoint. Keep the
    // mutation serialized and expose a completion barrier to message submission so a
    // freshly selected remote Workspace cannot lose a race against turn.start.
    const workspaceSelectionSyncQueueRef = useRef(Promise.resolve());

    // 全屏编辑器
    const [isModalOpen, setIsModalOpen] = useState(false);

    // 是否只读
    const [serverReadOnly, setIsReadOnly] = useState(readOnly);
    const conversationFreeze = useConversationMutationGuard(conversationId);
    const canMutateConversation = conversationFreeze.canMutate;
    const isReadOnly = serverReadOnly || conversationFreeze.blocked || controlsLoading;

    // 提示相关
    const [showTipMessage, setShowTipMessage] = useState(true);
    const [tipMessage, setTipMessage] = useState(t('shift_enter_newline'));
    const [tipMessageIsForNewLine, setTipMessageIsForNewLine] = useState(true);

    // 工具按钮相关
    const [tools, setTools] = useState([]);
    const builtinToolStateByModelRef = useRef({});
    const [extraTools, setExtraTools] = useState([]);
    const [attachmentTools, setAttachmentTools] = useState([]);

    // 是否为小屏幕
    const [isSmallScreen, setIsSmallScreen] = useState(false);
    const [mobileOpenMenuSections, setMobileOpenMenuSections] = useState({});

    // 快捷选项相关
    const [quickOptions, setQuickOptions] = useState([]);
    const [currentPageIndex, setCurrentPageIndex] = useState(0);
    const [selectedQuickOption, setSelectedQuickOption] = useState(null);

    // 动画/加载相关
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [toolsLoadedStatus, setToolsLoadedStatus] = useState(0);

    // 按钮
    const [sendButtonStatus, setSendButtonStatus] = useState('normal');
    const [isTurnSubmitting, setIsTurnSubmitting] = useState(false);
    const [isMessageSaving, setIsMessageSaving] = useState(false);
    const turnSubmissionRef = useRef(null);
    const turnSubmissionPhaseRef = useRef(turnSubmissionPhase);
    turnSubmissionPhaseRef.current = turnSubmissionPhase;
    const submissionPending = isTurnSubmitting || ['pending', 'recovering'].includes(turnSubmissionPhase);
    const effectiveSendButtonStatus = isMessageSaving || turnSubmissionPhase === 'saving'
        ? 'disabled'
        : submissionPending ? 'loading'
        : turnSubmissionPhase === 'running' && sendButtonStatus === 'normal'
          ? 'generating'
          : sendButtonStatus;
    const [realtimeVoiceCapability, setRealtimeVoiceCapability] = useState({
        available: false,
        reason: 'not_loaded',
        protocol: null,
    });
    const [activeExecution, setActiveExecution] = useState(null);
    const [isExecutionGuidancePending, setIsExecutionGuidancePending] = useState(false);
    const [, refreshGuidanceSubmission] = useState(0);
    const executionSession = useExecutionStore((state) => state.sessions[conversationId]);
    const pendingGuidance = useMemo(() => collectPendingGuidance(executionSession?.executions), [executionSession?.executions]);

    // 语音输入相关
    const [isVoiceRecording, setIsVoiceRecording] = useState(false);
    const [isVoiceRecognizing, setIsVoiceRecognizing] = useState(false);
    const [isMobileVoiceMode, setIsMobileVoiceMode] = useState(false);
    const [voiceActionPending, setVoiceActionPending] = useState(false);
    const [voiceWaveformLevels, setVoiceWaveformLevels] = useState(() =>
        createSilentWaveformLevels(VOICE_WAVEFORM_BARS),
    );
    const [voicePermissionDialog, setVoicePermissionDialog] = useState({ open: false });

    // 固件相关
    const [attachmentHeight, setAttachmentHeight] = useState(0);
    const [ignoreAttachmentTools, setIgnoreAttachmentTools] = useState(false);

    // 编辑消息和 Fork 消息
    const [isEditMessage, setIsEditMessage] = useState(false);
    const [editMessageId, setEditMessageId] = useState(null);
    const [isForkMode, setIsForkMode] = useState(false);

    // ========== 引用 ==========
    const quickOptionsRef = useRef(null);
    const textareaRef = useRef(null);
    const attachmentRef = useRef(null);
    const rootRef = useRef(null);
    const voiceRecorderRef = useRef(null);
    const voicePointerPressedRef = useRef(false);
    const voicePointerEmitPcmOnReleaseRef = useRef(true);
    const activeVoicePointerIdRef = useRef(null);
    const voicePermissionDialogResolverRef = useRef(null);
    const onVoiceRecordingCancelRef = useRef(onVoiceRecordingCancel);
    const draftConversationIdRef = useRef(conversationId);
    const editDraftRef = useRef(null);
    const pendingEditCommitRef = useRef(null);
    const pendingNormalCommitRef = useRef(null);
    const suppressAttachmentDraftPersistRef = useRef(true);
    const isEditMessageRef = useRef(false);
    const pendingEditClearRef = useRef(false);
    const hasHydratedDraftRef = useRef(false);
    const previousConversationIdRef = useRef(conversationId);
    const toolPermissionRevisionRef = useRef(0);
    const toolPermissionSyncQueueRef = useRef(Promise.resolve());
    const toolPermissionPendingCountsRef = useRef(new Map());
    const conversationToolPermissionsRef = useRef({});
    const pendingConversationToolPermissionsRef = useRef({});
    const pendingConversationConversationIdRef = useRef(null);
    const runtimeToolPermissionRevisionRef = useRef(0);
    const runtimeToolPermissionRunIdRef = useRef(null);
    const [containerWidth, setContainerWidth] = useState(0);

    // 使用 useRef 缓存频繁变化的值，避免触发重新渲染
    const messageContentRef = useRef(messageContent);
    const sendButtonStatusRef = useRef(sendButtonStatus);
    const activeExecutionRef = useRef(activeExecution);
    const latestExecutionStateRef = useRef(null);
    const executionGuidancePendingRef = useRef(false);
    const guidanceSubmissionRef = useRef(null);
    const uncertainGuidanceRef = useRef(new Map());
    const uncertainGuidance = uncertainGuidanceRef.current.get(conversationId);
    // Read the render identity, rather than waiting for a passive draft effect,
    // so an ACK arriving during navigation never clears the next conversation.
    const renderedConversationIdRef = useRef(conversationId);
    renderedConversationIdRef.current = conversationId;

    // 发送消息角色身份相关
    const [roles, setRoles] = useState([]);
    const [currentRole, setCurrentRole] = useState(null);

    // ========== 回调函数（使用 useCallback 缓存）==========
    const currentRoleRef = useRef(currentRole);
    const rolesRef = useRef(roles);
    const attachmentsMetaRef = useRef(attachmentsMeta);

    const getActiveDraftIdentity = useCallback(() => {
        const editDraft = editDraftRef.current;
        if (editDraft) {
            return {
                conversationId: draftConversationIdRef.current,
                mode: editDraft.mode,
                messageId: editDraft.messageId,
            };
        }
        return { conversationId: draftConversationIdRef.current, mode: 'normal', messageId: null };
    }, []);

    const persistActiveDraft = useCallback(
        (overrides = {}) => {
            const identity = getActiveDraftIdentity();
            const savedDraft = saveComposerSnapshot({
                ...identity,
                content: overrides.content ?? messageContentRef.current,
                attachments: overrides.attachments ?? attachmentsMetaRef.current,
                roleName: overrides.roleName ?? currentRoleRef.current?.name ?? null,
                defer: overrides.defer === true,
            });

            // Edit/Fork drafts have two browser-only layers:
            // 1) the durable local Draft Store for refresh recovery;
            // 2) the message mount point for immediate per-message recovery while the
            //    current message object stays alive. Neither layer is synchronized to
            //    the backend before the user actually sends the edited/forked Turn.
            const editDraft = editDraftRef.current;
            if (
                savedDraft &&
                identity.mode !== 'normal' &&
                editDraft?.message &&
                editDraft.mode === identity.mode &&
                String(editDraft.messageId ?? '') === String(identity.messageId ?? '')
            ) {
                mountComposerDraft(editDraft.message, editDraft.mode, savedDraft);
            }
            return savedDraft;
        },
        [getActiveDraftIdentity],
    );

    const resolveDraftRole = useCallback((roleName) => {
        const availableRoles = rolesRef.current || [];
        if (roleName) {
            const matched = availableRoles.find((item) => item.name === roleName);
            if (matched) return matched;
            return { name: roleName, text: '?' };
        }
        return availableRoles.find((item) => item.default) || availableRoles[0] || null;
    }, []);

    const updateMessageContent = useCallback(
        (valueOrUpdater, { persist = true } = {}) => {
            const nextValue =
                typeof valueOrUpdater === 'function' ? valueOrUpdater(messageContentRef.current) : valueOrUpdater;
            const normalizedValue = nextValue == null ? '' : String(nextValue);

            messageContentRef.current = normalizedValue;
            setMessageContent(normalizedValue);

            if (persist) persistActiveDraft({ content: normalizedValue, defer: true });
            return normalizedValue;
        },
        [persistActiveDraft],
    );

    const restoreNormalDraft = useCallback(() => {
        const draft = readComposerDraft({
            conversationId: draftConversationIdRef.current,
            mode: 'normal',
        }) || { content: '', attachments: [], roleName: null };

        suppressAttachmentDraftPersistRef.current = true;
        editDraftRef.current = null;
        isEditMessageRef.current = false;
        setIsEditMessage(false);
        setIsForkMode(false);
        setEditMessageId(null);
        setAttachments(draft.attachments || []);
        const nextRole = resolveDraftRole(draft.roleName);
        currentRoleRef.current = nextRole;
        setCurrentRole(nextRole);
        updateMessageContent(draft.content || '', { persist: false });
    }, [resolveDraftRole, setAttachments, updateMessageContent]);

    const restorePendingGuidanceDraft = useCallback((guidance, execution) => {
        const sourceConversationId = execution.conversationId;
        const isCurrentComposer = renderedConversationIdRef.current === sourceConversationId && !isEditMessageRef.current;
        const current = isCurrentComposer
            ? { content: messageContentRef.current, attachments: attachmentsMetaRef.current, roleName: currentRoleRef.current?.name }
            : readComposerDraft({ conversationId: sourceConversationId, mode: 'normal' }) || {};
        const merged = mergePendingGuidanceDraft(current, guidance);
        saveComposerSnapshot({ conversationId: sourceConversationId, mode: 'normal', ...merged });
        if (!isCurrentComposer) return;
        attachmentsMetaRef.current = merged.attachments;
        setAttachments(merged.attachments);
        updateMessageContent(merged.content, { persist: false });
        textareaRef.current?.focus();
    }, [setAttachments, updateMessageContent]);

    const commitAcceptedGuidanceDraft = useCallback((targetConversationId, submitted) => {
        const isCurrentComposer = renderedConversationIdRef.current === targetConversationId && !isEditMessageRef.current;
        const current = isCurrentComposer
            ? { content: messageContentRef.current, attachments: attachmentsMetaRef.current, roleName: currentRoleRef.current?.name }
            : readComposerDraft({ conversationId: targetConversationId, mode: 'normal' }) || {};
        const remaining = clearAcceptedGuidanceDraft(current, submitted);
        if (remaining.content.trim() || remaining.attachments.length) {
            saveComposerSnapshot({ conversationId: targetConversationId, mode: 'normal', ...remaining });
        } else {
            clearComposerDraft({ conversationId: targetConversationId, mode: 'normal' });
        }
        if (isCurrentComposer) {
            attachmentsMetaRef.current = remaining.attachments;
            setAttachments(remaining.attachments);
            updateMessageContent(remaining.content, { persist: false });
        }
    }, [setAttachments, updateMessageContent]);

    const leaveEditMode = useCallback(() => {
        // Archive/stash the current Edit/Fork draft in both browser-local layers
        // before restoring the independent normal composer draft.
        if (editDraftRef.current) persistActiveDraft();
        restoreNormalDraft();
    }, [persistActiveDraft, restoreNormalDraft]);

    // ×：不保存“本次进入 Edit/Fork 之后”的修改。输入过程中工作副本仍会
    // 持续写入 local Draft Store 与 Message runtime mount，用于刷新/中断恢复；
    // 因此取消时不能简单清空草稿，而要回滚到进入本次编辑会话时捕获的 baseline。
    // 如果进入前没有任何草稿，baseline 就是服务器消息本身，此时清理两层工作副本
    // 即可；如果进入前已有存档/中断草稿，则把两层都恢复到那份进入前快照。
    const handleCancelEdit = useCallback(() => {
        const editDraft = editDraftRef.current;
        if (editDraft) {
            if (editDraft.baselineWasDraft && editDraft.baselineSnapshot) {
                const restoredBaseline = saveComposerSnapshot({
                    conversationId: draftConversationIdRef.current,
                    mode: editDraft.mode,
                    messageId: editDraft.messageId,
                    content: editDraft.baselineSnapshot.content,
                    attachments: editDraft.baselineSnapshot.attachments,
                    roleName: editDraft.baselineSnapshot.roleName,
                });
                if (restoredBaseline && editDraft.message) {
                    mountComposerDraft(editDraft.message, editDraft.mode, restoredBaseline);
                }
            } else {
                clearComposerDraft({
                    conversationId: draftConversationIdRef.current,
                    mode: editDraft.mode,
                    messageId: editDraft.messageId,
                });
                clearMountedComposerDraft(editDraft.message, editDraft.mode);
            }
        }
        restoreNormalDraft();
    }, [restoreNormalDraft]);

    // 存档按钮：保留当前 Edit/Fork 工作副本并退出。下次进入同一 Message + mode
    // 时，这份存档会成为新的 session baseline；之后再修改并点击 ×，只回滚到这里。
    const handleClearEdit = useCallback(() => {
        leaveEditMode();
    }, [leaveEditMode]);

    const openFullscreenEditor = useCallback(() => setIsModalOpen(true), []);
    const closeFullscreenEditor = useCallback(() => setIsModalOpen(false), []);

    const selectedModelId = selectedModel?.id || '';
    const selectedModelSupportsVision = modelSupportsVision(selectedModel);
    const handleAttachmentVisionToggle = useCallback(
        (attachment, enabled) => {
            const attachmentId = getAttachmentId(attachment);
            if (!attachmentId) return;

            setAttachments((current) =>
                current.map((item) => {
                    const currentId = getAttachmentId(item);
                    return currentId === attachmentId ? { ...item, visionEnabled: Boolean(enabled) } : item;
                }),
            );
        },
        [setAttachments],
    );
    const availableBuiltinToolNames = useMemo(
        () =>
            new Set(Array.isArray(selectedModel?.available_builtin_tools) ? selectedModel.available_builtin_tools : []),
        [selectedModel?.available_builtin_tools],
    );
    const visibleBuiltinTools = useMemo(
        () =>
            tools
                .filter((tool) => availableBuiltinToolNames.has(tool.name))
                .map((tool) => ({
                    ...tool,
                    ...(selectedModel?.builtin_tools?.find((item) => item.name === tool.name) || {}),
                })),
        [availableBuiltinToolNames, selectedModel?.builtin_tools, tools],
    );
    const activeBuiltinToolStatus = useMemo(() => {
        const saved = selectedModelId ? builtinToolStateByModelRef.current[selectedModelId] || {} : {};
        const status = {};
        visibleBuiltinTools.forEach((tool) => {
            status[tool.name] = normalizeBuiltinToolValue(tool, saved[tool.name]);
        });
        return status;
    }, [selectedModelId, visibleBuiltinTools, toolsStatus.builtin_tools]);
    const activeToolsStatus = useMemo(
        () => ({
            ...toolsStatus,
            builtin_tools: activeBuiltinToolStatus,
        }),
        [activeBuiltinToolStatus, toolsStatus],
    );

    const handleBuiltinToolToggle = useCallback(
        (toolName, newIsActive) => {
            if (!availableBuiltinToolNames.has(toolName)) return;
            const nextValue = normalizeBuiltinToolValue(
                visibleBuiltinTools.find((tool) => tool.name === toolName),
                newIsActive,
            );
            if (selectedModelId) {
                builtinToolStateByModelRef.current[selectedModelId] = {
                    ...(builtinToolStateByModelRef.current[selectedModelId] || {}),
                    [toolName]: nextValue,
                };
            }
            setToolsStatus((prev) => ({
                ...prev,
                builtin_tools: { ...(prev.builtin_tools || {}), [toolName]: nextValue },
            }));
        },
        [availableBuiltinToolNames, selectedModelId, visibleBuiltinTools],
    );

    const buildOutboundToolsStatus = useCallback(() => {
        const builtinTools = {};
        visibleBuiltinTools.forEach((tool) => {
            builtinTools[tool.name] = normalizeBuiltinToolValue(tool, activeBuiltinToolStatus[tool.name]);
        });
        const localPermissions = collectToolPermissions(extraTools, toolsStatus.extra_tools || {});
        const authoritativePermissions = conversationId || Object.keys(localPermissions).length === 0
            ? conversationToolPermissionsRef.current : localPermissions;
        return {
            ...toolsStatus,
            builtin_tools: builtinTools,
            // Existing conversations always send the last server-confirmed permission
            // snapshot.  `handleSendMessage` waits for the mutation queue first, so a
            // failed optimistic toggle can never leak into turn.start through a stale
            // React render closure. New conversations have no server snapshot yet and
            // therefore submit their browser-local selection with the first Turn.
            tool_permissions:
                Object.keys(authoritativePermissions || {}).length > 0
                    ? { ...authoritativePermissions }
                    : localPermissions,
        };
    }, [activeBuiltinToolStatus, conversationId, extraTools, toolsStatus, visibleBuiltinTools]);

    const applyConversationToolPermissions = useCallback(
        (permissions, revision = 0, { preservePending = true } = {}) => {
            const normalizedRevision = Number(revision) || 0;
            if (normalizedRevision < toolPermissionRevisionRef.current) return;
            toolPermissionRevisionRef.current = normalizedRevision;
            conversationToolPermissionsRef.current = { ...(permissions || {}) };
            setToolsStatus((prev) => {
                const displayedPermissions = { ...(permissions || {}) };
                if (preservePending && toolPermissionPendingCountsRef.current.size > 0) {
                    const optimisticPermissions = collectToolPermissions(extraTools, prev.extra_tools || {});
                    toolPermissionPendingCountsRef.current.forEach((count, toolName) => {
                        if (count > 0 && optimisticPermissions[toolName] !== undefined) {
                            displayedPermissions[toolName] = optimisticPermissions[toolName];
                        }
                    });
                }
                return {
                    ...prev,
                    extra_tools: applyToolPermissionsToStatus(extraTools, prev.extra_tools || {}, displayedPermissions),
                };
            });
        },
        [extraTools],
    );

    const setToolPermissionPending = useCallback((toolNames, pending) => {
        const names = [...new Set((toolNames || []).filter(Boolean))];
        if (names.length === 0) return;
        const counts = toolPermissionPendingCountsRef.current;
        names.forEach((name) => {
            const current = counts.get(name) || 0;
            const next = pending ? current + 1 : Math.max(0, current - 1);
            if (next > 0) counts.set(name, next);
            else counts.delete(name);
        });
        setPendingToolPermissionNames(new Set(counts.keys()));
    }, []);

    const enqueueConversationToolSync = useCallback(
        (toolNames, operation) => {
            const names = [...new Set((toolNames || []).filter(Boolean))];
            setToolPermissionPending(names, true);
            setConversationToolSyncCount((previous) => previous + 1);

            const runPromise = toolPermissionSyncQueueRef.current.catch(() => undefined).then(operation);
            toolPermissionSyncQueueRef.current = runPromise.then(
                () => undefined,
                () => undefined,
            );

            return runPromise.finally(() => {
                setToolPermissionPending(names, false);
                setConversationToolSyncCount((previous) => Math.max(0, previous - 1));
            });
        },
        [setToolPermissionPending],
    );

    const waitForConversationToolSync = useCallback(async () => {
        await toolPermissionSyncQueueRef.current.catch(() => undefined);
    }, []);

    const waitForToolConfiguration = useCallback(async () => {
        if (!apiEndpoint.CHATBOX_ENDPOINT.trim()) return;
        const key = `${chatboxResourceScope()}:${conversationId || '__new_conversation__'}`;
        const request = toolConfigurationRequestRef.current;
        try {
            if (!request || request.key !== key) throw new Error(t('tool_load_failed'));
            const data = await request.promise;
            if (request !== toolConfigurationRequestRef.current || key !== `${chatboxResourceScope()}:${conversationId || '__new_conversation__'}`) {
                throw new Error(t('tool_load_failed'));
            }
            if (data.readOnly) throw new Error(t('conversation_read_only', '当前会话为只读模式。'));
        } catch (error) {
            toast.error(error?.message || t('tool_load_failed'));
            throw error;
        }
    }, [conversationId, t]);

    const runWorkspaceSelectionMutation = useCallback((operation) => {
        const runPromise = workspaceSelectionSyncQueueRef.current.catch(() => undefined).then(() => operation());
        workspaceSelectionSyncQueueRef.current = runPromise.then(
            () => undefined,
            () => undefined,
        );
        return runPromise;
    }, []);

    const waitForWorkspaceSelectionSync = useCallback(async () => {
        await workspaceSelectionSyncQueueRef.current.catch(() => undefined);
    }, []);

    const handleRealtimeVoiceStartWithWorkspaceSync = useCallback(
        async (payload) => {
            const isBusy = () => Boolean(!canMutateConversation() || turnSubmissionRef.current || turnSubmissionPhaseRef.current || sendButtonStatusRef.current !== 'normal');
            if (isBusy()) return;
            const targetConversationId = draftConversationIdRef.current;
            await waitForToolConfiguration();
            await waitForConversationToolSync();
            await waitForWorkspaceSelectionSync();
            if (isBusy() || targetConversationId !== draftConversationIdRef.current) return;
            if (typeof onRealtimeVoiceStart === 'function') {
                return onRealtimeVoiceStart({ ...payload, composerStatus: sendButtonStatusRef.current });
            }
            return undefined;
        },
        [onRealtimeVoiceStart, waitForWorkspaceSelectionSync, waitForToolConfiguration, waitForConversationToolSync, canMutateConversation],
    );

    const restoreAuthoritativeToolPermissions = useCallback(
        ({ preservePending = false } = {}) => {
            applyConversationToolPermissions(
                conversationToolPermissionsRef.current,
                toolPermissionRevisionRef.current,
                { preservePending },
            );
        },
        [applyConversationToolPermissions],
    );

    const syncToolPermission = useCallback(
        (toolName, mode) => {
            const permissionItem = collectToolPermissionGroups(extraTools)
                .flatMap(group => group.tools)
                .find(tool => getToolPermissionKey(tool) === toolName);
            const runtimeKeys = [toolName, ...getToolPermissionAliases(permissionItem)];
            setRuntimeToolPermissions((prev) => {
                if (!runtimeKeys.some(key => Object.prototype.hasOwnProperty.call(prev, key))) return prev;
                const next = { ...prev };
                runtimeKeys.forEach(key => delete next[key]);
                return next;
            });

            if (!conversationId) return Promise.resolve(true);
            const requestConversationId = conversationId;
            return enqueueConversationToolSync([toolName], async () => {
                try {
                    const response = await emitEvent({
                        event: 'tool.permission.set',
                        conversationId: requestConversationId,
                        payload: {
                            toolName,
                            mode,
                            scope: 'conversation',
                            applyToPending: true,
                            revision: toolPermissionRevisionRef.current,
                        },
                    });
                    if (response?.success === false) {
                        throw new Error(response?.value || t('conversation_tools_save_failed', '保存本对话工具失败。'));
                    }
                    const value = response?.value;
                    if (draftConversationIdRef.current === requestConversationId && value?.permissions) {
                        applyConversationToolPermissions(value.permissions, value.revision);
                    }
                    return true;
                } catch (error) {
                    console.error('Set tool permission failed:', error);
                    if (draftConversationIdRef.current === requestConversationId) {
                        const hasNewerPendingMutation = (toolPermissionPendingCountsRef.current.get(toolName) || 0) > 1;
                        restoreAuthoritativeToolPermissions({ preservePending: hasNewerPendingMutation });
                        toast.error(error?.message || t('conversation_tools_save_failed', '保存本对话工具失败。'));
                    }
                    return false;
                }
            });
        },
        [
            applyConversationToolPermissions,
            conversationId,
            enqueueConversationToolSync,
            extraTools,
            restoreAuthoritativeToolPermissions,
            t,
        ],
    );

    const syncToolPermissions = useCallback(
        async (updates) => {
            if (!updates || Object.keys(updates).length === 0) return true;

            // 新建对话尚未分配 conversationId 时，先把权限保存在当前 ChatBox 状态中。
            // 首条消息会通过 toolsStatus 一并提交，后端据此创建会话级工具权限。
            if (!conversationId) {
                const nextPermissions = {
                    ...collectToolPermissions(extraTools, toolsStatus.extra_tools || {}),
                    ...updates,
                };
                pendingConversationToolPermissionsRef.current = { ...nextPermissions };
                applyConversationToolPermissions(nextPermissions, toolPermissionRevisionRef.current);
                toast.success(t('conversation_tools_pending_saved', '已设置新对话工具，将在发送首条消息时生效。'));
                return true;
            }

            const requestConversationId = conversationId;
            const toolNames = Object.keys(updates);
            return await enqueueConversationToolSync(toolNames, async () => {
                try {
                    const response = await emitEvent({
                        event: 'tool.permissions.set',
                        conversationId: requestConversationId,
                        payload: {
                            permissions: updates,
                            scope: 'conversation',
                            applyToPending: true,
                            revision: toolPermissionRevisionRef.current,
                        },
                    });
                    if (response?.success === false) {
                        throw new Error(response?.value || t('conversation_tools_save_failed', '保存本对话工具失败。'));
                    }
                    const value = response?.value;
                    if (draftConversationIdRef.current === requestConversationId && value?.permissions) {
                        applyConversationToolPermissions(value.permissions, value.revision);
                    }
                    if (draftConversationIdRef.current === requestConversationId) {
                        toast.success(t('conversation_tools_saved', '已更新本对话工具。'));
                    }
                    return true;
                } catch (error) {
                    console.error('Set conversation tool permissions failed:', error);
                    if (draftConversationIdRef.current === requestConversationId) {
                        const hasNewerPendingMutation = toolNames.some(
                            (name) => (toolPermissionPendingCountsRef.current.get(name) || 0) > 1,
                        );
                        restoreAuthoritativeToolPermissions({ preservePending: hasNewerPendingMutation });
                        toast.error(error?.message || t('conversation_tools_save_failed', '保存本对话工具失败。'));
                    }
                    return false;
                }
            });
        },
        [
            applyConversationToolPermissions,
            conversationId,
            enqueueConversationToolSync,
            extraTools,
            restoreAuthoritativeToolPermissions,
            t,
            toolsStatus.extra_tools,
        ],
    );

    const currentConversationToolPermissions = useMemo(
        () => collectToolPermissions(extraTools, toolsStatus.extra_tools || {}),
        [extraTools, toolsStatus.extra_tools],
    );

    const handleSendMessage = useCallback(async (options = {}) => {
        if (!canMutateConversation()) return;
        if (turnSubmissionRef.current || ['saving', 'pending', 'recovering'].includes(turnSubmissionPhaseRef.current)) return;
        const submittedRoleName = currentRoleRef.current?.name;
        const activeEditDraft = editDraftRef.current;
        const wasEditing = isEditMessageRef.current;
        const retry = options?.retryGuidance === true ? uncertainGuidanceRef.current.get(conversationId) : null;
        const currentContent = retry?.submitted.content ?? messageContentRef.current;
        const submittedAttachments = retry?.submitted.attachments ?? attachmentsMetaRef.current;
        const execution = retry
            ? useExecutionStore.getState().sessions[conversationId]?.executions[retry.execution.executionId] || retry.execution
            : activeExecutionRef.current;
        const buttonStatus = turnSubmissionPhaseRef.current === 'running' && sendButtonStatusRef.current === 'normal'
            ? 'generating'
            : sendButtonStatusRef.current;
        // A late task status must never turn an edit into an empty stop request.
        const initialSendButtonStatus = wasEditing && buttonStatus === 'generating' ? 'normal' : buttonStatus;
        const executionStatus = String(execution?.status || '').toLowerCase();
        const executionAcceptsGuidance = Boolean(
            execution?.active && executionStatus !== 'cancelling' && executionStatus !== 'cancelled',
        );
        // Execution steering is keyed by the durable Execution state, not by the
        // Composer's transient button status.  Stream bootstrap/reconciliation may
        // briefly report `normal` while the Execution is still active; tying steering
        // to `generating` used to misroute the supplement as a new Turn.
        const isExecutionGuidance = (Boolean(retry) || executionAcceptsGuidance) && !wasEditing
            && (Boolean(currentContent.trim()) || submittedAttachments.length > 0);

        if (['disabled', 'loading'].includes(initialSendButtonStatus) && !isExecutionGuidance) return;
        const submission = !retry && (wasEditing || (!execution?.active && initialSendButtonStatus !== 'generating')) ? {} : null;
        if (submission && !currentContent.trim() && attachmentsMeta.length === 0) return;
        const targetConversationId = draftConversationIdRef.current;
        if (submission) {
            turnSubmissionRef.current = submission;
            // Manual system/assistant messages and forks only persist a message.
            // Keep the submission lock, but reserve the spinner for model generation.
            const generatesReply = !isForkMode && (submittedRoleName || 'user') === 'user';
            setIsMessageSaving(!generatesReply);
            setIsTurnSubmitting(generatesReply);
        }
        try {

            if (!wasEditing && !isForkMode && (submittedRoleName || 'user') === 'user') {
                await waitForToolConfiguration();
            }

            // Conversation tool permissions are server-authoritative.  Do not race a
            // new Turn ahead of a pending permission mutation; the UI remains optimistic
            // while this short synchronization finishes in the background.
            await waitForConversationToolSync();
            // Workspace selection is also server-authoritative. A Workspace checkbox is
            // optimistic in the UI, so never admit a Turn while its persistence request is
            // still in flight; otherwise the Gateway can read the previous empty selection.
            await waitForWorkspaceSelectionSync();
            if (draftConversationIdRef.current !== targetConversationId || !canMutateConversation()) return;

            if (isExecutionGuidance) {
                if (executionGuidancePendingRef.current || uploadFiles.length > 0) return;
                const draftToSubmit = retry?.submitted || {
                    content: currentContent,
                    attachments: [...submittedAttachments],
                    roleName: currentRoleRef.current?.name,
                };
                const persistedDraft = !retry ? persistActiveDraft(draftToSubmit) : null;
                const draftSnapshot = retry?.submitted || persistedDraft || draftToSubmit;
                const fingerprint = guidanceDraftFingerprint(draftSnapshot);
                const previousRequest = uncertainGuidanceRef.current.get(targetConversationId);
                if (previousRequest && (previousRequest.execution.executionId !== execution.executionId
                    || previousRequest.fingerprint !== fingerprint)) {
                    toast.warning(t('execution_guidance_confirm_previous', '上一条补充尚未确认，请先点击“重试确认”，当前草稿会保留。'));
                    return;
                }
                const guidanceRequest = previousRequest || saveComposerGuidanceSubmission(targetConversationId, {
                    conversationId: targetConversationId, execution, submitted: draftSnapshot,
                    guidanceId: createExecutionGuidanceId(),
                });
                if (!guidanceRequest) throw new Error(t('execution_guidance_failed', '无法追加到当前执行。'));
                guidanceRequest.fingerprint = guidanceDraftFingerprint(guidanceRequest.submitted);
                const submitted = guidanceRequest.submitted;
                const guidanceId = guidanceRequest.guidanceId;
                uncertainGuidanceRef.current.set(targetConversationId, guidanceRequest);
                guidanceSubmissionRef.current = guidanceRequest;
                executionGuidancePendingRef.current = true;
                setIsExecutionGuidancePending(true);
                // Admission uncertainty freezes the ID and full attachment body. Retrying
                // confirms this exact supplement instead of silently enqueueing a copy.
                try {
                    const response = await emitEvent({
                        event: 'execution.guidance.add',
                        conversationId: targetConversationId,
                        runId: execution.runId || null,
                        turnId: execution.turnId || null,
                        payload: {
                            executionId: execution.executionId,
                            guidanceId,
                            anchorStatusId: guidanceRequest.execution.continuationStatusId || guidanceRequest.execution.statusId || null,
                            content: submitted.content,
                            attachments: submitted.attachments,
                            visionAttachmentIds: getVisionAttachmentIds(submitted.attachments),
                        },
                    });
                    const snapshot = acceptGuidanceSnapshot(response, execution, upsertExecution);
                    if (response?.success === false) {
                        if (uncertainGuidanceRef.current.get(targetConversationId) === guidanceRequest) uncertainGuidanceRef.current.delete(targetConversationId);
                        clearComposerGuidanceSubmission(targetConversationId, guidanceId);
                        throw new Error(guidanceActionError(response, t('execution_guidance_failed', '无法追加到当前执行。')));
                    }
                    const receiptId = response?.value?.guidance?.id;
                    if (response?.success !== true || (!snapshot && receiptId !== guidanceId)) {
                        throw new Error(t('execution_guidance_unconfirmed', '未收到补充内容的确认，请重试确认。'));
                    }
                    if (uncertainGuidanceRef.current.get(targetConversationId) === guidanceRequest) uncertainGuidanceRef.current.delete(targetConversationId);
                    clearComposerGuidanceSubmission(targetConversationId, guidanceId);
                    if (!guidanceRequest.committed) {
                        guidanceRequest.committed = true;
                        commitAcceptedGuidanceDraft(targetConversationId, submitted);
                    }
                } catch (error) {
                    console.error('Execution guidance failed:', error);
                    if (!guidanceRequest.committed && renderedConversationIdRef.current === targetConversationId) {
                        toast.error(error?.message || t('execution_guidance_failed', '无法追加到当前执行。'));
                    }
                } finally {
                    if (renderedConversationIdRef.current === targetConversationId) refreshGuidanceSubmission((value) => value + 1);
                    // An older conversation's ACK must not unlock a newer submission.
                    if (guidanceSubmissionRef.current === guidanceRequest) {
                        guidanceSubmissionRef.current = null;
                        executionGuidancePendingRef.current = false;
                        setIsExecutionGuidancePending(false);
                        textareaRef.current?.focus();
                    }
                }
                return;
            }

            // An active Execution owns the Composer even if a transient status sync says
            // `normal`. Empty-submit is the explicit stop action; text submit is handled
            // above as guidance, including attachment-only supplements.
            if (execution?.active && !wasEditing) {
                if (executionStatus === 'cancelling') {
                    toast.warning(t('execution_stopping', '当前执行正在停止，请稍候。'));
                    return;
                }
                if (!currentContent.trim()) {
                    try {
                        const response = await emitEvent({
                            event: 'execution.cancel',
                            conversationId,
                            runId: execution.runId || null,
                            turnId: execution.turnId || null,
                            payload: { executionId: execution.executionId },
                        });
                        if (response?.success === false) {
                            throw new Error(
                                realtimeActionErrorMessage(response, t('execution_cancel_failed', '无法停止当前执行。')),
                            );
                        }
                        upsertExecution({
                            ...execution,
                            active: true,
                            status: 'cancelling',
                            label: '正在停止执行',
                            recoverable: false,
                        });
                    } catch (error) {
                        console.error('Execution cancel failed:', error);
                        toast.error(error?.message || t('execution_cancel_failed', '无法停止当前执行。'));
                    }
                    textareaRef.current?.focus();
                    return;
                }
            }

            // During an ordinary non-Execution generation the composer may keep a local
            // draft, but it cannot supersede the active Turn.  The primary button remains
            // a pure stop action; only an active durable Execution accepts guidance.
            if (initialSendButtonStatus === 'generating') {
                await Promise.resolve(
                    onSendMessage({
                        messageContent: '',
                        toolsStatus: buildOutboundToolsStatus(),
                        isEditMessage: false,
                        editMessageId: null,
                        attachments: [],
                        sendButtonStatus: 'generating',
                        admissionPolicy: 'auto',
                        inputSource: 'chat',
                        isRegenerate: false,
                        role: submittedRoleName ?? currentRoleRef.current?.name,
                        isFork: false,
                    }),
                );
                textareaRef.current?.focus();
                return;
            }

            // All submit entry points must reject empty turns, independently of button state.
            if (!currentContent.trim() && attachmentsMeta.length === 0) return;

            runtimeToolPermissionRevisionRef.current = 0;
            runtimeToolPermissionRunIdRef.current = null;
            setRuntimeToolPermissions({});

            let submittedEditCommit = null;
            let submittedNormalCommit = null;

            if (wasEditing && activeEditDraft) {
                persistActiveDraft();
                submittedEditCommit = {
                    conversationId: draftConversationIdRef.current,
                    messageId: activeEditDraft.messageId,
                    mode: activeEditDraft.mode,
                    message: activeEditDraft.message || null,
                };
                pendingEditCommitRef.current = submittedEditCommit;
                pendingEditClearRef.current = true;
            } else {
                // Freeze the exact browser-local draft revision being submitted.  The
                // user may start changing the composer again before protocol.reply /
                // composer.clear arrives; those newer edits must never be committed by
                // the older Turn.
                persistActiveDraft();
                const submittedDraft = readComposerDraft({
                    conversationId: draftConversationIdRef.current,
                    mode: 'normal',
                });
                submittedNormalCommit = {
                    conversationId: draftConversationIdRef.current,
                    content: currentContent,
                    draftUpdatedAt: submittedDraft?.updatedAt || 0,
                    serverAccepted: false,
                };
                pendingNormalCommitRef.current = submittedNormalCommit;
            }

            const sendPromise = Promise.resolve(
                onSendMessage({
                    messageContent: currentContent,
                    toolsStatus: buildOutboundToolsStatus(),
                    isEditMessage: wasEditing,
                    editMessageId: activeEditDraft?.messageId ?? editMessageId,
                    attachments: attachmentsMeta,
                    sendButtonStatus: initialSendButtonStatus,
                    admissionPolicy: 'auto',
                    inputSource: 'chat',
                    isRegenerate: false,
                    role: submittedRoleName ?? currentRoleRef.current?.name,
                    isFork: isForkMode,
                }),
            );
            textareaRef.current?.focus();

            // Leave Edit/Fork immediately for a responsive composer, but do not delete
            // its local draft until the authoritative composer.clear arrives.  Failed
            // admissions therefore remain recoverable when the user edits the message again.
            // Do this before awaiting protocol.reply: composer.clear can legally arrive very
            // soon afterwards, and leaving later would accidentally persist the committed
            // Edit draft again.
            if (wasEditing) leaveEditMode();

            try {
                const sendResult = await sendPromise;
                if (sendResult?.success === false) {
                    pendingEditClearRef.current = false;
                    pendingEditCommitRef.current = null;
                    pendingNormalCommitRef.current = null;
                } else if (sendResult?.success === true) {
                    // protocol.reply success is the durable admission/commit boundary.
                    // Remove only the exact submitted browser draft here so switching
                    // conversations before composer.clear cannot resurrect an already
                    // sent message.  composer.clear remains responsible for the visible
                    // input reset in the currently mounted ChatBox.
                    if (wasEditing && submittedEditCommit) {
                        clearComposerDraft(submittedEditCommit);
                        clearMountedComposerDraft(submittedEditCommit.message, submittedEditCommit.mode);
                    } else if (submittedNormalCommit) {
                        // For the first Turn of a brand-new conversation, ChatBox was
                        // submitted while its prop-level conversationId was still null.
                        // ChatPage now returns the authoritative ID actually used for
                        // turn.start, so commit the migrated draft against that ID instead
                        // of mutating pending refs from a later React effect.
                        const committedConversationId = sendResult?.conversationId ?? submittedNormalCommit.conversationId;
                        const persistedDraft = readComposerDraft({
                            conversationId: committedConversationId,
                            mode: 'normal',
                        });
                        const sameDraftRevision = (persistedDraft?.updatedAt || 0) === submittedNormalCommit.draftUpdatedAt;
                        if (sameDraftRevision) {
                            clearComposerDraft({ conversationId: committedConversationId, mode: 'normal' });
                            submittedNormalCommit.serverAccepted = true;
                        }
                    }
                }
            } catch (error) {
                pendingEditClearRef.current = false;
                pendingEditCommitRef.current = null;
                pendingNormalCommitRef.current = null;
                console.error('Send message admission failed:', error);
            }
        } finally {
            if (submission && turnSubmissionRef.current === submission) {
                turnSubmissionRef.current = null;
                setIsTurnSubmitting(false);
                setIsMessageSaving(false);
            }
        }
    }, [
        onSendMessage,
        canMutateConversation,
        buildOutboundToolsStatus,
        editMessageId,
        attachmentsMeta,
        isForkMode,
        leaveEditMode,
        conversationId,
        persistActiveDraft,
        t,
        waitForConversationToolSync,
        waitForToolConfiguration,
        waitForWorkspaceSelectionSync,
        commitAcceptedGuidanceDraft,
        uploadFiles.length,
    ]);

    const handleKeyDown = useCallback(
        (e) => {
            if (e.key !== 'Enter') return;

            // 移动端 Enter 始终作为普通换行处理，不拦截默认行为，也不触发发送。
            // 这样软键盘/外接键盘在小屏幕上都能正常输入多行文本。
            if (isSmallScreen) return;

            // 输入法组合过程中不要发送消息，避免中文/日文等候选确认时误触发发送。
            if (e.isComposing || e.nativeEvent?.isComposing) return;

            if (e.shiftKey) {
                if (tipMessageIsForNewLine) {
                    chatboxSetup({ tipMessage: null });
                    setLocalSetting('ShowShiftEnterNewlineTip', false);
                }
                return;
            }

            e.preventDefault();
            const keyboardExecution = activeExecutionRef.current;
            const keyboardExecutionStatus = String(keyboardExecution?.status || '').toLowerCase();
            const canSteerExecution =
                keyboardExecution?.active &&
                keyboardExecutionStatus !== 'cancelling' &&
                (Boolean(messageContentRef.current.trim()) || attachmentsMetaRef.current.length > 0) &&
                !executionGuidancePendingRef.current;
            if (sendButtonStatusRef.current !== 'normal' && !canSteerExecution && !isEditMessageRef.current) {
                toast.warning(t('is_generating_try_later'));
                return;
            }
            handleSendMessage();
        },
        [attachmentsMeta.length, handleSendMessage, isSmallScreen, t, tipMessageIsForNewLine],
    );

    const handleRoleChange = useCallback(
        (role) => {
            currentRoleRef.current = role || null;
            setCurrentRole(role || null);
            persistActiveDraft({ roleName: role?.name || null });
        },
        [persistActiveDraft],
    );

    const handleInputChange = useCallback(
        (newValue) => {
            if (isReadOnly) return;

            updateMessageContent(newValue);

            // 防抖处理快捷选项状态更新
            if (selectedQuickOption !== null) {
                const selectedOption = quickOptions.find((opt) => opt.id === selectedQuickOption);
                if (selectedOption && newValue !== selectedOption.value) {
                    setSelectedQuickOption(null);
                }
            }
        },
        [isReadOnly, selectedQuickOption, quickOptions, updateMessageContent],
    );

    const handlePaste = useCallback(
        (e) => {
            const clipboardData = e.clipboardData || window.clipboardData;
            const items = clipboardData.items;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf('image') !== -1) {
                    const file = items[i].getAsFile();
                    if (onImagePaste && typeof onImagePaste === 'function') {
                        e.preventDefault();
                        if (!ignoreAttachmentTools && !isReadOnly) {
                            onImagePaste(file);
                        }
                    }
                    return;
                }
            }
        },
        [onImagePaste, ignoreAttachmentTools, isReadOnly],
    );

    const handleOptionClick = useCallback(
        (option) => {
            if (selectedQuickOption === option.id) {
                if (messageContentRef.current === option.value) {
                    updateMessageContent('');
                    setSelectedQuickOption(null);
                } else {
                    setSelectedQuickOption(null);
                }
            } else {
                updateMessageContent(option.value);
                setSelectedQuickOption(option.id);
                textareaRef.current?.focus();
            }
        },
        [selectedQuickOption, updateMessageContent],
    );

    const closeVoicePermissionDialog = useCallback((result = false) => {
        const resolver = voicePermissionDialogResolverRef.current;
        voicePermissionDialogResolverRef.current = null;
        setVoicePermissionDialog((prev) => (prev?.open ? { ...prev, open: false } : { open: false }));

        // Resolver 只允许触发一次，避免点击取消关闭 Dialog 时又被 onOpenChange 二次触发。
        resolver?.(result);
    }, []);

    const showVoicePermissionDialog = useCallback(
        ({
            title = voiceText.input,
            description,
            confirmText = voiceText.permissionDeniedConfirm,
            cancelText = voiceText.permissionCancel,
            showCancel = false,
        }) => {
            return new Promise((resolve) => {
                // 如果极端情况下前一个权限弹窗尚未结算，先按取消处理，避免多个流程互相串扰。
                voicePermissionDialogResolverRef.current?.(false);
                voicePermissionDialogResolverRef.current = resolve;
                setVoicePermissionDialog({
                    open: true,
                    title,
                    description,
                    confirmText,
                    cancelText,
                    showCancel,
                });
            });
        },
        [voiceText.input, voiceText.permissionCancel, voiceText.permissionDeniedConfirm],
    );

    const getMicrophoneRequestOptions = useCallback(
        () => ({
            permissionIntroMessage: voiceText.permissionIntro,
            permissionDeniedMessage: voiceText.permissionDeniedMessage,
            permissionUnsupportedMessage: voiceText.microphoneUnsupported,
            onPermissionIntro: async (message) =>
                showVoicePermissionDialog({
                    title: voiceText.permissionTitle,
                    description: message,
                    confirmText: voiceText.permissionConfirm,
                    cancelText: voiceText.permissionCancel,
                    showCancel: true,
                }),
            onPermissionDenied: async (error, message) => {
                if (isVoicePermissionFlowCancelled(error)) return;
                console.error('Microphone permission failed:', error);
                await showVoicePermissionDialog({
                    title: voiceText.permissionDeniedTitle,
                    description: message,
                    confirmText: voiceText.permissionDeniedConfirm,
                });
            },
        }),
        [showVoicePermissionDialog, voiceText],
    );

    const blurTextInputOnMobile = useCallback(() => {
        if (!isSmallScreen) return;

        requestAnimationFrame(() => {
            const textarea = textareaRef.current;
            if (!textarea) return;

            textarea.blur?.();
        });
    }, [isSmallScreen]);

    const appendVoiceRecognitionText = useCallback(
        (text) => {
            const normalizedText = String(text || '').trim();
            if (!normalizedText) return;

            updateMessageContent((previousValue) => {
                const separator = previousValue && !/\s$/.test(previousValue) ? ' ' : '';
                return `${previousValue || ''}${separator}${normalizedText}`;
            });

            // 语音识别回填文本时不要主动 focus 输入框。
            // 移动端主动 blur，避免识别完成后软键盘被唤起。
            blurTextInputOnMobile();
        },
        [blurTextInputOnMobile, updateMessageContent],
    );

    const getVoiceRecognitionText = useCallback((result) => {
        if (typeof result === 'string') return result;
        if (!result) return '';
        return result.text || result.transcript || result.messageContent || '';
    }, []);

    // 最终音频处理由 ChatPage 传入；ChatBox 只负责把采集到的 16k PCM 交出去，并接收可选识别文本回填输入框。
    const handleVoicePcmReady = useCallback(
        async (payload) => {
            if (!payload?.pcm16k?.length) return null;

            const voicePayload = {
                ...payload,
                conversationId,
            };

            if (typeof onVoicePcmReady === 'function') {
                const result = await onVoicePcmReady(voicePayload);
                appendVoiceRecognitionText(getVoiceRecognitionText(result));
                return result;
            }

            console.debug('[ChatBox] voice pcm16k ready:', voicePayload);
            return null;
        },
        [appendVoiceRecognitionText, getVoiceRecognitionText, conversationId, onVoicePcmReady],
    );

    const startVoiceRecording = useCallback(async () => {
        if (!canMutateConversation()) return false;
        if (isReadOnly || voiceActionPending || isVoiceRecognizing || voiceRecorderRef.current) return false;

        setVoiceActionPending(true);

        try {
            setVoiceWaveformLevels(createSilentWaveformLevels(VOICE_WAVEFORM_BARS));
            const stream = await requestMicrophoneStream(getMicrophoneRequestOptions());
            if (!canMutateConversation()) { stream.getTracks().forEach(track => track.stop()); return false; }
            const recorder = await createPcm16kRecorder(stream, {
                waveformBars: VOICE_WAVEFORM_BARS,
                onWaveform: setVoiceWaveformLevels,
            });
            if (!canMutateConversation()) { await recorder.cancel(); return false; }
            voiceRecorderRef.current = recorder;
            setIsVoiceRecording(true);

            if (typeof onVoiceRecordingStart === 'function') {
                await onVoiceRecordingStart({
                    conversationId,
                    isMobile: isSmallScreen,
                    sampleRate: 16000,
                    channels: 1,
                    bitDepth: 16,
                });
            }

            return true;
        } catch (error) {
            const recorderToCancel = voiceRecorderRef.current;
            voiceRecorderRef.current = null;
            if (recorderToCancel) {
                try {
                    await recorderToCancel.cancel();
                } catch (cancelError) {
                    console.error('Failed to cancel voice recorder after start error:', cancelError);
                }
            }

            if (!isVoicePermissionFlowCancelled(error)) {
                console.error('Failed to start voice recording:', error);
            }
            setIsVoiceRecording(false);
            setIsVoiceRecognizing(false);
            setVoiceWaveformLevels(createSilentWaveformLevels(VOICE_WAVEFORM_BARS));
            return false;
        } finally {
            setVoiceActionPending(false);
        }
    }, [
        getMicrophoneRequestOptions,
        isReadOnly,
        isSmallScreen,
        isVoiceRecognizing,
        canMutateConversation,
        conversationId,
        onVoiceRecordingStart,
        voiceActionPending,
    ]);

    const stopVoiceRecording = useCallback(
        async ({ emitPcm = true } = {}) => {
            const recorder = voiceRecorderRef.current;
            if (!recorder) {
                setIsVoiceRecording(false);
                return null;
            }

            voiceRecorderRef.current = null;
            setIsVoiceRecording(false);
            setVoiceWaveformLevels(createSilentWaveformLevels(VOICE_WAVEFORM_BARS));
            setVoiceActionPending(true);
            setIsVoiceRecognizing(Boolean(emitPcm));

            try {
                if (!emitPcm) {
                    await recorder.cancel();
                    await onVoiceRecordingCancel?.({ conversationId });
                    return null;
                }

                const payload = await recorder.stop();
                await handleVoicePcmReady(payload);
                return payload;
            } catch (error) {
                await onVoiceRecordingCancel?.({ conversationId });
                console.error('Failed to stop voice recording:', error);
                toast.error(voiceText.recordingFailed);
                return null;
            } finally {
                setIsVoiceRecognizing(false);
                setVoiceActionPending(false);
                blurTextInputOnMobile();
            }
        },
        [blurTextInputOnMobile, handleVoicePcmReady, conversationId, onVoiceRecordingCancel, voiceText.recordingFailed],
    );

    const handleVoiceButtonClick = useCallback(async () => {
        if (isReadOnly || voiceActionPending || isVoiceRecognizing) return;

        if (isSmallScreen) {
            if (isMobileVoiceMode) {
                if (isVoiceRecording || voiceRecorderRef.current) {
                    await stopVoiceRecording({ emitPcm: true });
                }
                setIsMobileVoiceMode(false);
                requestAnimationFrame(() => textareaRef.current?.focus());
                return;
            }

            setVoiceActionPending(true);
            try {
                await ensureMicrophonePermission(getMicrophoneRequestOptions());
                setIsMobileVoiceMode(true);
            } catch (error) {
                if (!isVoicePermissionFlowCancelled(error)) {
                    // requestMicrophoneStream 已负责弹窗告知失败。
                    console.error('Failed to enable mobile voice input:', error);
                }
            } finally {
                setVoiceActionPending(false);
            }
            return;
        }

        if (isVoiceRecording || voiceRecorderRef.current) {
            await stopVoiceRecording({ emitPcm: true });
            return;
        }

        await startVoiceRecording();
    }, [
        getMicrophoneRequestOptions,
        isMobileVoiceMode,
        isReadOnly,
        isSmallScreen,
        isVoiceRecognizing,
        isVoiceRecording,
        startVoiceRecording,
        stopVoiceRecording,
        voiceActionPending,
    ]);

    const handleMobileVoicePointerDown = useCallback(
        async (event) => {
            if (isReadOnly || voiceActionPending || isVoiceRecognizing || isVoiceRecording || voiceRecorderRef.current)
                return;
            if (event.pointerType === 'mouse' && event.button !== 0) return;

            event.preventDefault();
            activeVoicePointerIdRef.current = event.pointerId;
            voicePointerPressedRef.current = true;
            voicePointerEmitPcmOnReleaseRef.current = true;
            event.currentTarget.setPointerCapture?.(event.pointerId);

            const started = await startVoiceRecording();
            if (started && !voicePointerPressedRef.current) {
                await stopVoiceRecording({ emitPcm: voicePointerEmitPcmOnReleaseRef.current });
            }
        },
        [isReadOnly, isVoiceRecognizing, isVoiceRecording, startVoiceRecording, stopVoiceRecording, voiceActionPending],
    );

    const finishMobileVoicePointer = useCallback(
        async (event, emitPcm = true) => {
            if (activeVoicePointerIdRef.current !== event.pointerId) return;

            event.preventDefault();
            voicePointerPressedRef.current = false;
            voicePointerEmitPcmOnReleaseRef.current = emitPcm;
            activeVoicePointerIdRef.current = null;
            event.currentTarget.releasePointerCapture?.(event.pointerId);

            if (voiceRecorderRef.current) {
                await stopVoiceRecording({ emitPcm });
            }
        },
        [stopVoiceRecording],
    );

    // ========== 工具初始化函数 ==========

    const initializeExtraTools = useCallback((toolsConfig) => {
        const processItems = (items) => {
            const status = {};
            items.forEach((item) => {
                if (!item) return;
                if (item.type === 'tool-region') {
                    Object.assign(status, processItems(item.children || []));
                    return;
                }
                if (!item.name) return;
                if (item.type === 'toggle') {
                    status[item.name] = !!item.default;
                } else if (item.type === 'tool') {
                    const defaultMode =
                        typeof item.default === 'boolean'
                            ? item.default
                                ? 'allow'
                                : 'deny'
                            : String(item.default || 'ask').toLowerCase();
                    status[getToolPermissionKey(item)] = ['allow', 'deny', 'ask'].includes(defaultMode) ? defaultMode : 'ask';
                } else if (item.type === 'radio' && item.children?.length > 0) {
                    let defaultValue;
                    if (item.default) {
                        const defaultChild = item.children.find((child) => child.name === item.default);
                        defaultValue = defaultChild ? defaultChild.name : item.children[0]?.name || undefined;
                    } else {
                        defaultValue = item.children[0]?.name || undefined;
                    }
                    if (defaultValue !== undefined) {
                        status[item.name] = defaultValue;
                    }
                } else if (item.type === 'group' && item.children) {
                    const childStatus = processItems(item.children);
                    status[item.name] = Object.keys(childStatus).length > 0 ? childStatus : {};
                }
            });
            return status;
        };
        return processItems(toolsConfig);
    }, []);

    // ========== 聊天框配置函数 ==========

    const chatboxSetup = useCallback(
        (data, { preserveLocalPermissions = false } = {}) => {
            const newBuiltinStatus = {};

            // 默认附件工具配置
            let defaultAttachmentTools = data.ignoreAttachmentTools
                ? []
                : [
                      { type: 'label', text: 'attachment_options' },
                      {
                          type: 'button',
                          text: 'add_image',
                          iconType: 'svg',
                          iconData:
                              '<svg t="1759404220982" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4746" width="20" height="20"><path d="M247.04 373.333333a74.666667 74.666667 0 1 1 149.333333 0 74.666667 74.666667 0 0 1-149.333333 0zM321.706667 384a10.666667 10.666667 0 1 0 0-21.333333 10.666667 10.666667 0 0 0 0 21.333333z" fill="#666666" p-id="4747"></path><path d="M938.666667 796.074667c0 43.050667-33.834667 72.106667-70.4 77.653333a83.925333 83.925333 0 0 1-12.672 0.938667H168.405333a83.072 83.072 0 0 1-12.672-0.981334c-36.565333-5.546667-70.4-34.56-70.4-77.653333V232.021333C85.333333 185.898667 122.965333 149.333333 168.405333 149.333333h687.189334C901.034667 149.333333 938.666667 185.941333 938.666667 232.021333v564.053334zM170.666667 743.381333V789.333333h682.666666v-42.538666l-252.885333-250.666667-138.581333 149.930667a42.666667 42.666667 0 0 1-55.466667 5.12L333.098667 599.04 170.666667 743.424z m682.666666-99.754666V234.666667H170.666667v394.538666l131.072-116.522666a42.666667 42.666667 0 0 1 53.077333-2.901334l71.125333 50.56 138.026667-149.333333A42.666667 42.666667 0 0 1 618.666667 405.333333l234.666666 238.293334z" fill="#666666" p-id="4748"></path></svg>',
                          onClick: PicPickerCallback,
                          autoClose: true,
                      },
                      {
                          type: 'button',
                          text: 'add_file',
                          iconType: 'svg',
                          iconData:
                              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>',
                          onClick: FilePickerCallback,
                          autoClose: true,
                      },
                      {
                          type: 'button',
                          text: 'attachment_library_select',
                          iconType: 'svg',
                          iconData:
                              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13h8M8 17h5"/></svg>',
                          onClick: () => setAttachmentLibraryRequest({ conversationId }),
                          autoClose: true,
                      },
                  ];

            if (data.ignoreAttachmentTools !== null && data.ignoreAttachmentTools !== undefined) {
                setIgnoreAttachmentTools(Boolean(data.ignoreAttachmentTools));
            }

            const configuredExtraTools = data.extra_tools ? [...data.extra_tools] : [];
            const allExtraTools = [...configuredExtraTools, ...defaultAttachmentTools];
            const defaultExtraStatus = initializeExtraTools(allExtraTools);

            let savedExtraStatus = {};
            try {
                const saved = localStorage.getItem(backendStorageKey('extraToolsConfig'));
                if (saved) {
                    savedExtraStatus = extractLocalOnlyExtraToolStatus(allExtraTools, JSON.parse(saved));
                }
            } catch (error) {
                console.error('Failed to parse saved extra_tools status:', error);
            }

            let mergedExtraStatus = applyLocalSettingBackedExtraToolStatus(
                deepMerge(defaultExtraStatus, savedExtraStatus),
                allExtraTools,
            );

            const incomingPermissionRevision = Number(data.toolPermissions?.revision) || 0;
            const serverToolPermissions = incomingPermissionRevision < toolPermissionRevisionRef.current
                ? conversationToolPermissionsRef.current
                : data.toolPermissions?.values || {};
            const permissionSource = data.toolPermissions?.source || 'default';
            const pendingMatchesConversation = Boolean(
                conversationId &&
                pendingConversationConversationIdRef.current === conversationId &&
                Object.keys(pendingConversationToolPermissionsRef.current).length > 0,
            );
            const effectiveToolPermissions =
                pendingMatchesConversation && permissionSource !== 'conversation'
                    ? pendingConversationToolPermissionsRef.current
                    : serverToolPermissions;

            setConversationToolDefaults({ ...(data.toolPermissions?.defaultValues || {}) });
            if (Object.keys(effectiveToolPermissions).length > 0) {
                mergedExtraStatus = applyToolPermissionsToStatus(
                    configuredExtraTools,
                    mergedExtraStatus,
                    effectiveToolPermissions,
                );
                toolPermissionRevisionRef.current = Math.max(toolPermissionRevisionRef.current, incomingPermissionRevision);
                conversationToolPermissionsRef.current = { ...effectiveToolPermissions };
            }
            if (pendingMatchesConversation && permissionSource === 'conversation') {
                pendingConversationToolPermissionsRef.current = {};
                pendingConversationConversationIdRef.current = null;
            }

            if (data.builtin_tools) {
                data.builtin_tools.forEach((tool) => {
                    newBuiltinStatus[tool.name] = tool?.isActive ?? false;
                });
                setTools(data.builtin_tools);
            }

            setToolsStatus((prev) => {
                let nextExtraStatus = mergedExtraStatus;
                if (preserveLocalPermissions) {
                    const local = collectToolPermissions(configuredExtraTools, prev.extra_tools || {});
                    const pending = {};
                    if (!conversationId) Object.assign(pending, local);
                    else toolPermissionPendingCountsRef.current.forEach((count, name) => {
                        if (count > 0 && local[name] !== undefined) pending[name] = local[name];
                    });
                    nextExtraStatus = applyToolPermissionsToStatus(configuredExtraTools, nextExtraStatus, pending);
                }
                return {
                    ...prev,
                    builtin_tools: { ...prev.builtin_tools, ...newBuiltinStatus },
                    extra_tools: nextExtraStatus,
                };
            });

            setExtraTools(configuredExtraTools);
            setAttachmentTools(defaultAttachmentTools);

            if (data.readOnly !== undefined) {
                setIsReadOnly(Boolean(data.readOnly));
            }

            if (data.capabilities && Object.prototype.hasOwnProperty.call(data.capabilities, 'realtimeVoice')) {
                const capability = data.capabilities.realtimeVoice || {};
                setRealtimeVoiceCapability({
                    available: capability.available === true,
                    reason: capability.reason || null,
                    protocol: capability.protocol || null,
                });
            }

            if (data.tipMessage !== undefined) {
                setTipMessageIsForNewLine(false);
                if (data.tipMessage === null) {
                    setShowTipMessage(false);
                } else {
                    setShowTipMessage(false);
                    setTimeout(() => {
                        setTipMessage(data.tipMessage || '');
                        setShowTipMessage(true);
                        if (data.tipMessageFadeOutDelay) {
                            setTimeout(() => setShowTipMessage(false), parseInt(data.tipMessageFadeOutDelay));
                        }
                    }, 300);
                }
            }

            if (data.isEditMessage !== undefined) {
                setIsEditMessage(Boolean(data.isEditMessage));
            }

            if (data.roles) {
                // 设置角色列表，并优先恢复当前 browser-local Composer Draft 的角色。
                setRoles(data.roles);
                rolesRef.current = data.roles;

                const activeIdentity = getActiveDraftIdentity();
                const activeDraft = readComposerDraft(activeIdentity);
                const draftRole = activeDraft?.roleName
                    ? data.roles.find((role) => role.name === activeDraft.roleName)
                    : null;
                const defaultRole = data.roles.find((role) => role.default) || data.roles[0] || null;
                const nextRole = draftRole || defaultRole;
                currentRoleRef.current = nextRole;
                setCurrentRole(nextRole);
            }
        },
        [FilePickerCallback, PicPickerCallback, getActiveDraftIdentity, initializeExtraTools, conversationId],
    );

    // ========== 事件处理函数 ==========

    const handleEventBroadcast = useCallback(
        ({ event, payload, reply }) => {
            switch (event) {
                case 'composer.status.changed': {
                    const validStates = ['disabled', 'normal', 'loading', 'generating'];
                    if (validStates.includes(payload.value)) {
                        sendButtonStatusRef.current = payload.value;
                        setSendButtonStatus(payload.value);
                        if (payload.value === 'normal') {
                            runtimeToolPermissionRevisionRef.current = 0;
                            runtimeToolPermissionRunIdRef.current = null;
                            setRuntimeToolPermissions({});
                        }
                        if (payload.reply) reply({ value: payload.value });
                    } else if (payload.reply) {
                        reply({ value: sendButtonStatusRef.current });
                    }
                    if (payload.readOnly !== undefined) {
                        setIsReadOnly(Boolean(payload.readOnly));
                    }
                    break;
                }
                case 'execution.state.changed': {
                    const value = payload?.value && typeof payload.value === 'object' ? payload.value : payload;
                    if (shouldIgnoreExecutionUpdate(latestExecutionStateRef.current || {}, value)) break;
                    latestExecutionStateRef.current = value;
                    const selected = value?.active ? value : null;
                    activeExecutionRef.current = selected;
                    setActiveExecution(selected);
                    if (!selected) {
                        executionGuidancePendingRef.current = false;
                        setIsExecutionGuidancePending(false);
                    }
                    if (payload?.reply) reply({ value });
                    break;
                }
                case 'composer.content.set':
                    updateMessageContent(payload.value);
                    break;
                case 'composer.content.get':
                    reply({ value: messageContentRef.current });
                    break;
                case 'composer.setup':
                    // 原子替换工具配置，保持上一帧工具栏高度，避免发送瞬间出现额外一行。
                    chatboxResources.invalidate({ catalog: Boolean(payload.value?.extra_tools) });
                    toolConfigurationFingerprintRef.current = null;
                    chatboxSetup(payload.value);
                    setToolsLoadedStatus(2);
                    break;
                case 'composer.quick_options.set':
                    setIsTransitioning(true);
                    setTimeout(() => {
                        setQuickOptions(payload.value);
                        setIsTransitioning(false);
                    }, 500);
                    break;

                case 'composer.edit.set':
                    if (!canMutateConversation()) break;
                    if (payload.immediate) {
                        if (turnSubmissionRef.current || ['saving', 'pending', 'recovering'].includes(turnSubmissionPhaseRef.current)) break;
                        const currentStatus = turnSubmissionPhaseRef.current === 'running' && sendButtonStatusRef.current === 'normal'
                            ? 'generating'
                            : sendButtonStatusRef.current;
                        // 马上发送的逻辑
                        onSendMessage({
                            messageContent: payload.content,
                            toolsStatus: buildOutboundToolsStatus(),
                            isEditMessage: true,
                            editMessageId: payload.msgId,
                            attachments: payload.attachments,
                            sendButtonStatus:
                                currentStatus === 'generating' ? 'normal' : currentStatus,
                            admissionPolicy: currentStatus === 'generating' ? 'interrupt' : 'auto',
                            inputSource: 'chat',
                            isRegenerate: payload.isRegenerate,
                            isProgenerate: payload.isProgenerate,
                            role: payload.role,
                            isFork: payload.isFork,
                        });
                    } else if (!payload.isEdit) {
                        // Branch switching and other message actions may explicitly ask the
                        // composer to leave Edit/Fork mode. Never replace the normal draft
                        // with an empty payload in that path.
                        if (editDraftRef.current) leaveEditMode();
                    } else {
                        // Save whichever draft is active before switching sessions. Normal,
                        // Edit and Fork drafts are independent browser-local records.
                        persistActiveDraft();

                        const draftMode = payload.isFork ? 'fork' : 'edit';
                        const targetMessage = payload.message || null;
                        const messageId = payload.msgId || targetMessage?.id || targetMessage?.msgId || null;
                        const persistedDraft = readComposerDraft({
                            conversationId: draftConversationIdRef.current,
                            mode: draftMode,
                            messageId,
                        });
                        const mountedDraft = readMountedComposerDraft(targetMessage, draftMode);
                        const restoredDraft = newestComposerDraft(mountedDraft, persistedDraft);
                        const nextContent = restoredDraft?.content ?? payload.content ?? '';
                        const nextAttachments = restoredDraft
                            ? restoredDraft.attachments || []
                            : payload.attachments || [];
                        const nextRoleName = restoredDraft?.roleName || payload.role || null;
                        const nextRole = resolveDraftRole(nextRoleName);

                        // Capture the value visible *before this editing session starts*.
                        // This is deliberately separate from the continuously persisted working
                        // copy. A prior archive/stash or interrupted draft is therefore treated
                        // as the baseline, while a first-time edit falls back to the server seed.
                        editDraftRef.current = {
                            messageId,
                            mode: draftMode,
                            message: targetMessage,
                            baselineWasDraft: Boolean(restoredDraft),
                            baselineSnapshot: {
                                content: nextContent,
                                attachments: nextAttachments,
                                roleName: nextRole?.name || nextRoleName || null,
                            },
                        };
                        isEditMessageRef.current = true;
                        pendingEditClearRef.current = false;

                        setIsEditMessage(true);
                        setIsForkMode(Boolean(payload.isFork));
                        setEditMessageId(messageId);
                        suppressAttachmentDraftPersistRef.current = true;
                        setAttachments(nextAttachments);
                        currentRoleRef.current = nextRole;
                        setCurrentRole(nextRole);
                        updateMessageContent(nextContent, { persist: false });
                        const seededDraft = saveComposerSnapshot({
                            conversationId: draftConversationIdRef.current,
                            mode: draftMode,
                            messageId,
                            content: nextContent,
                            attachments: nextAttachments,
                            roleName: nextRole?.name || nextRoleName,
                        });
                        if (seededDraft && targetMessage) {
                            mountComposerDraft(targetMessage, draftMode, seededDraft);
                        }
                        requestAnimationFrame(() => textareaRef.current?.focus({ preventScroll: true }));
                    }

                    break;

                case 'composer.clear': {
                    if (pendingEditClearRef.current && pendingEditCommitRef.current) {
                        const committed = pendingEditCommitRef.current;
                        pendingEditClearRef.current = false;
                        pendingEditCommitRef.current = null;
                        clearComposerDraft(committed);
                        clearMountedComposerDraft(committed.message, committed.mode);
                        break;
                    }

                    const normalCommit = pendingNormalCommitRef.current;
                    pendingNormalCommitRef.current = null;
                    if (normalCommit) {
                        const persistedDraft = readComposerDraft({
                            conversationId: normalCommit.conversationId,
                            mode: 'normal',
                        });
                        const currentStillSubmitted = messageContentRef.current === normalCommit.content;
                        const persistedStillSubmitted =
                            normalCommit.serverAccepted ||
                            (persistedDraft?.updatedAt || 0) === normalCommit.draftUpdatedAt;
                        if (!currentStillSubmitted || !persistedStillSubmitted) break;
                        clearComposerDraft({ conversationId: normalCommit.conversationId, mode: 'normal' });
                    } else {
                        clearComposerDraft({ conversationId: draftConversationIdRef.current, mode: 'normal' });
                    }

                    suppressAttachmentDraftPersistRef.current = true;
                    setAttachments([]);
                    updateMessageContent('', { persist: false });
                    break;
                }

                case 'composer.message.seeded': // 原地发送消息
                    if (payload.msgId && payload.value && payload.value.name) {
                        emitEvent({
                            event: 'message.order.changed',
                            payload: {},
                            conversationId: conversationId,
                            localOnly: true,
                        }).then((messagesOrder) => {
                            messagesOrder = messagesOrder.value;

                            if (payload.value.content === undefined) payload.value.content = messageContentRef.current;
                            if (!payload.value.attachments) payload.value.attachments = attachmentsMeta;
                            if (!payload.value.allowRegenerate) payload.value.allowRegenerate = false;
                            if (!payload.value.prevMessage)
                                payload.value.prevMessage = messagesOrder[messagesOrder.length - 1];
                            if (!payload.value.position) payload.value.position = 'right';
                            if (!payload.value.nextMessage) payload.value.nextMessage = null;
                            if (!payload.value.messages) payload.value.messages = [];

                            emitEvent({
                                event: 'message.created',
                                payload: {
                                    value: {
                                        [payload.msgId]: payload.value,
                                    },
                                    isEdit: payload.isEdit,
                                },
                                conversationId: conversationId,
                                localOnly: true,
                            }).then((data) => {
                                if (!data.success) {
                                    reply({ success: false });
                                    return;
                                }

                                if (payload.autoAddOrder) {
                                    const prevIndex = messagesOrder.indexOf(payload.value.prevMessage);

                                    let newMessagesOrder;

                                    if (prevIndex !== -1) {
                                        if (payload.orderReplace) {
                                            // 是否是替换模式
                                            newMessagesOrder = [
                                                ...messagesOrder.slice(0, prevIndex + 1),
                                                payload.msgId,
                                                ...messagesOrder.slice(prevIndex + 2),
                                            ];
                                        } else {
                                            newMessagesOrder = [
                                                ...messagesOrder.slice(0, prevIndex + 1),
                                                payload.msgId,
                                            ];
                                        }
                                    } else {
                                        // 找不到 prevMessage，直接追加
                                        newMessagesOrder = [...messagesOrder, payload.msgId];
                                    }

                                    emitEvent({
                                        event: 'message.order.changed',
                                        payload: {
                                            value: newMessagesOrder,
                                        },
                                        conversationId: conversationId,
                                        localOnly: true,
                                    }).then(() => {
                                        // 修改消息链
                                        emitEvent({
                                            event: 'message.children.changed',
                                            payload: {
                                                msgId: payload.value.prevMessage,
                                                value: payload.msgId,
                                                switch: true,
                                            },
                                            conversationId: conversationId,
                                            localOnly: true,
                                        }).then(() => {
                                            // Composer clearing is an explicit server event (`composer.clear`).
                                            // `composer.message.seeded` only materializes the optimistic/user message.
                                            // Keeping those responsibilities separate prevents an out-of-order seeded
                                            // event from erasing a newer normal draft typed after the submitted Turn.
                                            reply(data);
                                        });
                                    });
                                }
                            });
                        });
                    } else {
                        console.error('Shot-Message Failed. Need msgId, value, value.name in payload at least.');
                        reply({ success: false });
                    }

                    break;
            }
        },
        [canMutateConversation,
            attachmentsMeta,
            buildOutboundToolsStatus,
            chatboxSetup,
            leaveEditMode,
            conversationId,
            onSendMessage,
            persistActiveDraft,
            resolveDraftRole,
            setAttachments,
            t,
            toolsStatus,
            updateMessageContent,
        ],
    );

    const renderMenuItems = useExtraToolsMenuItems({
        toolsStatus,
        setToolsStatus,
        runtimeToolPermissions,
        pendingToolPermissionNames,
        onToolPermissionChange: syncToolPermission,
        highZClass,
        t,
        isMobileMenu: isSmallScreen,
        mobileOpenSections: mobileOpenMenuSections,
        setMobileOpenSections: setMobileOpenMenuSections,
    });

    // ========== 副作用 ==========

    useEffect(() => {
        renderedConversationIdRef.current = conversationId;
        return () => {
            if (renderedConversationIdRef.current === conversationId) renderedConversationIdRef.current = undefined;
        };
    }, [conversationId]);

    useEffect(() => {
        const saved = readComposerGuidanceSubmission(conversationId);
        let request = uncertainGuidanceRef.current.get(conversationId);
        if (!request && saved) {
            request = { ...saved, fingerprint: guidanceDraftFingerprint(saved.submitted) };
            uncertainGuidanceRef.current.set(conversationId, request);
            refreshGuidanceSubmission((value) => value + 1);
        }
        if (!request) return;
        const knownExecution = executionSession?.executions?.[request.execution.executionId];
        const received = knownExecution?.pendingGuidance?.some((item) => item.id === request.guidanceId)
            || knownExecution?.activities?.some((item) => item.kind === 'guidance' && item.id === request.guidanceId);
        if (!received) return;
        uncertainGuidanceRef.current.delete(conversationId);
        clearComposerGuidanceSubmission(conversationId, request.guidanceId);
        if (!request.committed) {
            request.committed = true;
            commitAcceptedGuidanceDraft(conversationId, request.submitted);
        }
        if (guidanceSubmissionRef.current === request) {
            guidanceSubmissionRef.current = null;
            executionGuidancePendingRef.current = false;
            setIsExecutionGuidancePending(false);
        }
        refreshGuidanceSubmission((value) => value + 1);
    }, [conversationId, executionSession, commitAcceptedGuidanceDraft]);

    useEffect(() => {
        const previousConversationId = previousConversationIdRef.current;
        const isNewConversationAssigned = !previousConversationId && Boolean(conversationId);
        if (!isNewConversationAssigned) {
            turnSubmissionRef.current = null;
            setIsTurnSubmitting(false);
            setIsMessageSaving(false);
        }
        const pendingPermissions = pendingConversationToolPermissionsRef.current;

        toolPermissionRevisionRef.current = 0;
        toolPermissionSyncQueueRef.current = Promise.resolve();
        toolPermissionPendingCountsRef.current.clear();
        setPendingToolPermissionNames(new Set());
        setConversationToolSyncCount(0);
        if (isNewConversationAssigned && Object.keys(pendingPermissions).length > 0) {
            // conversation.create runs before the first turn.start is persisted. Keep
            // the new-conversation tool selection attached to the assigned ID
            // so an early ChatBox setup response cannot replace it with defaults.
            pendingConversationConversationIdRef.current = conversationId;
            conversationToolPermissionsRef.current = { ...pendingPermissions };
        } else {
            conversationToolPermissionsRef.current = {};
            pendingConversationToolPermissionsRef.current = {};
            pendingConversationConversationIdRef.current = null;
        }
        runtimeToolPermissionRevisionRef.current = 0;
        runtimeToolPermissionRunIdRef.current = null;
        setRuntimeToolPermissions({});
        setConversationToolDefaults({});
        if (!isNewConversationAssigned) setConversationToolsDialogOpen(false);
        activeExecutionRef.current = null;
        latestExecutionStateRef.current = null;
        setActiveExecution(null);
        guidanceSubmissionRef.current = null;
        executionGuidancePendingRef.current = false;
        setIsExecutionGuidancePending(false);
    }, [conversationId]);

    useEffect(() => {
        if (Object.keys(conversationToolPermissionsRef.current).length === 0) return;
        setToolsStatus((prev) => ({
            ...prev,
            extra_tools: applyToolPermissionsToStatus(
                extraTools,
                prev.extra_tools || {},
                conversationToolPermissionsRef.current,
            ),
        }));
    }, [extraTools]);

    useEffect(
        () =>
            onEvent({
                event: 'tool.permission.changed',
                conversationId,
            }).then(({ payload, eventRunId }) => {
                if (payload.scope === 'conversation') {
                    applyConversationToolPermissions(payload.permissions || {}, payload.revision);
                    return;
                }

                if (payload.scope === 'run') {
                    const revision = Number(payload.revision) || 0;
                    const runId = eventRunId || payload.runId || null;
                    if (payload.cleared) {
                        if (
                            runtimeToolPermissionRunIdRef.current &&
                            runId &&
                            runtimeToolPermissionRunIdRef.current !== runId
                        )
                            return;
                        runtimeToolPermissionRevisionRef.current = 0;
                        runtimeToolPermissionRunIdRef.current = null;
                        setRuntimeToolPermissions({});
                        return;
                    }
                    if (
                        runtimeToolPermissionRunIdRef.current === runId &&
                        revision < runtimeToolPermissionRevisionRef.current
                    )
                        return;
                    runtimeToolPermissionRevisionRef.current = revision;
                    runtimeToolPermissionRunIdRef.current = runId;
                    setRuntimeToolPermissions(payload.permissions || {});
                }
            }),
        [applyConversationToolPermissions, conversationId],
    );

    // 更新引用值
    useEffect(() => {
        sendButtonStatusRef.current = sendButtonStatus;
        messageContentRef.current = messageContent;
        isEditMessageRef.current = isEditMessage;
        onVoiceRecordingCancelRef.current = onVoiceRecordingCancel;
    }, [sendButtonStatus, messageContent, isEditMessage, onVoiceRecordingCancel]);

    // 响应式屏幕检测：复用 useIsMobile，保持桌面/移动端语音交互分支一致。
    useEffect(() => {
        const isSmall = Boolean(isMobileDevice);
        setIsSmallScreen(isSmall);
        if ((isSmall && tipMessageIsForNewLine) || !getLocalSetting('ShowShiftEnterNewlineTip', true)) {
            setTipMessage(null);
            setTipMessageIsForNewLine(false);
            setShowTipMessage(false);
        }
    }, [isMobileDevice, tipMessageIsForNewLine]);

    // 切换到桌面端时关闭移动端语音模式，避免残留“长按录音”按钮。
    useEffect(() => {
        if (!isSmallScreen) {
            setIsMobileVoiceMode(false);
        }
    }, [isSmallScreen]);

    // 只读/卸载时停止录音并释放麦克风。
    useEffect(() => {
        if (isReadOnly) {
            setIsMobileVoiceMode(false);
            setIsVoiceRecognizing(false);
            stopVoiceRecording({ emitPcm: false });
        }
    }, [isReadOnly, stopVoiceRecording]);

    useEffect(() => {
        return () => {
            voiceRecorderRef.current?.cancel?.();
            voiceRecorderRef.current = null;
            onVoiceRecordingCancelRef.current?.({ conversationId });
        };
    }, [conversationId]);

    const reloadTools = useCallback(() => {
        chatboxResources.invalidate({ catalog: true });
        setToolsLoadedStatus(0);
        setToolCatalogRevision((value) => value + 1);
    }, []);

    useEffect(() => {
        if (settingsRefreshRevisionRef.current === settingsRefreshRevision) return;
        settingsRefreshRevisionRef.current = settingsRefreshRevision;
        chatboxResources.invalidate({ setup: true });
        setToolCatalogRevision((value) => value + 1);
    }, [settingsRefreshRevision]);

    useEffect(() => {
        let timer = null;
        const scheduleRefresh = () => {
            if (timer !== null) return;
            timer = window.setTimeout(() => {
                timer = null;
                setToolCatalogRevision((value) => value + 1);
            }, 100);
        };
        const changed = () => { chatboxResources.invalidate({ catalog: true }); scheduleRefresh(); };
        const focused = () => {
            if (!document.hidden && !chatboxResources.isFresh(conversationId)) {
                chatboxResources.invalidate({ setup: true });
                scheduleRefresh();
            }
        };
        const unsubscribe = onEvent({ event: ['tool.catalog.changed', 'tool.default_permissions.changed'] }).then(changed);
        window.addEventListener('focus', focused);
        return () => { unsubscribe(); clearTimeout(timer); window.removeEventListener('focus', focused); };
    }, [conversationId]);

    // 加载工具配置。conversationId 变化时重新读取服务器权威的会话工具权限；
    // 新对话尚无 conversationId 时读取用户级默认权限。
    useEffect(() => {
        if (apiEndpoint.CHATBOX_ENDPOINT.trim() === '') {
            setToolsLoadedStatus(-1);
            return undefined;
        }

        let cancelled = false;
        const conversationKey = `${chatboxResourceScope()}:${conversationId || '__new_conversation__'}`;
        const catalogOnly = configuredToolsConversationRef.current === conversationKey;
        if (!catalogOnly) setToolsLoadedStatus(0);
        const request = chatboxResources.acquire({ conversationId });
        const configurationPromise = request.promise
            .then((data) => {
                if (cancelled || conversationKey !== `${chatboxResourceScope()}:${conversationId || '__new_conversation__'}`) {
                    throw new DOMException('ChatBox request retired', 'AbortError');
                }
                const fingerprint = chatboxConfigurationFingerprint(data);
                const previous = toolConfigurationFingerprintRef.current;
                if (!catalogOnly || previous?.value !== fingerprint) {
                    const sameCatalog = catalogOnly && data.catalogRevision && previous?.catalogRevision === data.catalogRevision;
                    if (sameCatalog && !data.setupChanged) {
                        if (conversationId) applyConversationToolPermissions(data.toolPermissions?.values || {}, data.toolPermissions?.revision);
                        setConversationToolDefaults((current) => JSON.stringify(current) === JSON.stringify(data.toolPermissions?.defaultValues || {})
                            ? current : { ...(data.toolPermissions?.defaultValues || {}) });
                        if (data.ignoreAttachmentTools !== undefined) setIgnoreAttachmentTools(Boolean(data.ignoreAttachmentTools));
                        if (data.readOnly !== undefined) setIsReadOnly(Boolean(data.readOnly));
                    } else {
                        chatboxSetup(data, { preserveLocalPermissions: catalogOnly });
                    }
                    toolConfigurationFingerprintRef.current = { key: conversationKey, value: fingerprint, catalogRevision: data.catalogRevision };
                }
                configuredToolsConversationRef.current = conversationKey;
                setToolsLoadedStatus(2);
                return data;
            })
            .catch((error) => {
                if (!cancelled) setToolsLoadedStatus(catalogOnly ? 4 : 3);
                throw error;
            });
        // Sending awaits this exact applying promise; input and draft editing remain usable.
        toolConfigurationRequestRef.current = { key: conversationKey, promise: configurationPromise };
        void configurationPromise.catch(() => undefined);

        return () => {
            cancelled = true;
            request.release();
        };
    }, [applyConversationToolPermissions, chatboxSetup, conversationId, toolCatalogRevision]);

    // 监听事件广播
    useEffect(() => {
        const unsubscribe = onEvent({
            event: ['composer.*', 'execution.state.changed'],
            conversationId,
            onlyWithoutConversation: Boolean(!conversationId),
        }).then(handleEventBroadcast);
        return () => unsubscribe();
    }, [handleEventBroadcast, conversationId]);

    // 草稿完全属于浏览器。切换 Conversation 时保存当前 Session，并恢复目标
    // Conversation 的 normal draft；Edit/Fork 草稿按 messageId+mode 独立持久化。
    useEffect(() => {
        const previousConversationId = previousConversationIdRef.current;
        const isInitialHydration = !hasHydratedDraftRef.current;
        const isNewConversationAssigned = !previousConversationId && Boolean(conversationId);

        if (!isInitialHydration && previousConversationId === conversationId) return;

        if (!isInitialHydration) persistActiveDraft();
        hasHydratedDraftRef.current = true;
        previousConversationIdRef.current = conversationId;

        if (isNewConversationAssigned) {
            moveComposerConversationDrafts(previousConversationId, conversationId);
            draftConversationIdRef.current = conversationId;
            // Do not mutate an in-flight pending commit here. protocol.reply and
            // composer.clear can legitimately clear that ref before this passive
            // effect runs. The send result carries the authoritative conversationId
            // used by turn.start and owns draft commit resolution instead.
            return;
        }

        draftConversationIdRef.current = conversationId;
        editDraftRef.current = null;
        pendingEditClearRef.current = false;
        pendingEditCommitRef.current = null;
        pendingNormalCommitRef.current = null;
        isEditMessageRef.current = false;
        setIsEditMessage(false);
        setIsForkMode(false);
        setEditMessageId(null);
        restoreNormalDraft();
    }, [conversationId, persistActiveDraft, restoreNormalDraft]);

    // Persist uploaded attachment metadata with the active browser-local draft. Local
    // File/Blob objects are intentionally excluded by draftStore; only server-backed
    // attachment metadata survives a refresh.
    useEffect(() => {
        attachmentsMetaRef.current = attachmentsMeta;
        if (suppressAttachmentDraftPersistRef.current) {
            suppressAttachmentDraftPersistRef.current = false;
            return;
        }
        if (!hasHydratedDraftRef.current) return;
        persistActiveDraft({ attachments: attachmentsMeta });
    }, [attachmentsMeta, persistActiveDraft]);

    useEffect(() => {
        rolesRef.current = roles;
    }, [roles]);

    useEffect(() => {
        currentRoleRef.current = currentRole;
        if (!currentRole || !hasHydratedDraftRef.current) return;
        persistActiveDraft({ roleName: currentRole.name });
    }, [currentRole, persistActiveDraft]);

    // 更新附件高度。附件数量、容器宽度和过渡动画都会改变实际高度，
    // 使用 ResizeObserver 避免 rootMaxHeight 沿用旧值而裁掉附件滚动按钮。
    useLayoutEffect(() => {
        const container = attachmentRef.current;
        if (!container) return undefined;

        let frameId = 0;
        const updateHeight = () => {
            window.cancelAnimationFrame(frameId);
            frameId = window.requestAnimationFrame(() => {
                setAttachmentHeight(container.scrollHeight || 0);
            });
        };

        updateHeight();
        window.addEventListener('resize', updateHeight);
        const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateHeight) : null;
        resizeObserver?.observe(container);

        return () => {
            window.cancelAnimationFrame(frameId);
            window.removeEventListener('resize', updateHeight);
            resizeObserver?.disconnect();
        };
    }, [attachmentsMeta]);

    // ChatBox 宽
    useLayoutEffect(() => {
        const el = rootRef.current;
        if (!el) return;

        const observer = new ResizeObserver((entries) => {
            setContainerWidth(entries[0]?.contentRect?.width ?? 0);
        });

        observer.observe(el);
        setContainerWidth(el.getBoundingClientRect().width); // 立即设置初始宽度

        return () => observer.disconnect();
    }, []);

    // 响应式宽度更新
    useLayoutEffect(() => {
        const updateWidth = () => {
            if (quickOptions.length > 0 && quickOptionsRef.current?.firstElementChild) {
                // 触发布局更新
            }
        };
        const timeoutId = setTimeout(updateWidth, 100);
        window.addEventListener('resize', updateWidth);
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', updateWidth);
        };
    }, [quickOptions]);

    // 根元素高度观察
    useEffect(() => {
        const resizeObserver = new ResizeObserver((entries) => {
            for (let entry of entries) {
                const newHeight = entry.contentRect.height;
                if (onHeightChange) {
                    onHeightChange(newHeight);
                }
            }
        });
        const currentRoot = rootRef.current;
        if (currentRoot) {
            resizeObserver.observe(currentRoot);
        }
        return () => {
            if (currentRoot) {
                resizeObserver.unobserve(currentRoot);
            }
        };
    }, [onHeightChange]);

    useEffect(() => {
        if (!onHeightChange) return;

        const currentHeight = rootRef.current?.getBoundingClientRect?.().height;
        if (currentHeight) {
            onHeightChange(currentHeight);
        }
    }, [onHeightChange]);

    // Keep the complete pending permission map while the conversation has no
    // conversationId yet. This includes direct toggles as well as dialog-based changes.
    useEffect(() => {
        if (conversationId) return;
        pendingConversationToolPermissionsRef.current = collectToolPermissions(
            extraTools,
            toolsStatus.extra_tools || {},
        );
    }, [extraTools, conversationId, toolsStatus.extra_tools]);

    // 保存额外工具状态到本地存储
    useEffect(() => {
        const localOnlyStatus = extractLocalOnlyExtraToolStatus(
            [...extraTools, ...attachmentTools],
            toolsStatus.extra_tools || {},
        );
        try {
            localStorage.setItem(backendStorageKey('extraToolsConfig'), JSON.stringify(localOnlyStatus));
        } catch (error) {
            console.error('Failed to save extra_tools status to localStorage:', error);
        }
    }, [attachmentTools, extraTools, toolsStatus.extra_tools]);

    // ========== 使用 useMemo 缓存不需要频繁计算的 props ==========

    const chatBoxHeaderProps = useMemo(
        () => ({
            quickOptions: controlsLoading ? [] : quickOptions,
            isSmallScreen,
            showTipMessage,
            tipMessage,
            isReadOnly: serverReadOnly || conversationFreeze.blocked,
            controlsLoading,
            onOptionClick: handleOptionClick,
            currentPageIndex,
            setCurrentPageIndex,
            quickOptionsRef,
            selectedOption: selectedQuickOption,
            isTransitioning,
        }),
        [
            quickOptions,
            isSmallScreen,
            showTipMessage,
            tipMessage,
            serverReadOnly,
            conversationFreeze.blocked,
            controlsLoading,
            handleOptionClick,
            currentPageIndex,
            selectedQuickOption,
            isTransitioning,
        ],
    );

    const voiceInputNode = useMemo(
        () => (
            <VoiceInputButton
                isMobile={isSmallScreen}
                isMobileVoiceMode={isMobileVoiceMode}
                isRecording={isVoiceRecording}
                isPending={voiceActionPending}
                disabled={isReadOnly}
                onClick={handleVoiceButtonClick}
                labels={{
                    input: voiceText.input,
                    switchToText: voiceText.switchToText,
                    cancelRecording: voiceText.cancelRecording,
                }}
            />
        ),
        [
            handleVoiceButtonClick,
            isMobileVoiceMode,
            isReadOnly,
            isSmallScreen,
            isVoiceRecording,
            voiceActionPending,
            voiceText.cancelRecording,
            voiceText.input,
            voiceText.switchToText,
        ],
    );

    const toolButtonsProps = useMemo(
        () => ({
            toolsLoadedStatus,
            extraTools,
            attachmentTools: isReadOnly || ignoreAttachmentTools ? [] : attachmentTools,
            tools: visibleBuiltinTools.filter((tool) => tool.name !== 'enable_thinking'),
            toolsStatus: activeToolsStatus,
            setToolsStatus,
            onBuiltinToolToggle: handleBuiltinToolToggle,
            onReloadTools: reloadTools,
            renderMenuItems, // 传递函数
            t,
            isWindowMode,
            containerWidth,
            voiceInputNode,
            isMobileMenu: isSmallScreen,
            mobileOpenSections: mobileOpenMenuSections,
            setMobileOpenSections: setMobileOpenMenuSections,
            onManageConversationTools: () => setConversationToolsDialogOpen(true),
            conversationToolsDisabled: isReadOnly,
            conversationToolsSyncing: conversationToolSyncCount > 0,
            onManageWorkspace: () => setWorkspaceSettingsDialogOpen(true),
            workspaceSettingsDisabled: isReadOnly,
        }),
        [
            toolsLoadedStatus,
            extraTools,
            attachmentTools,
            ignoreAttachmentTools,
            visibleBuiltinTools,
            activeToolsStatus,
            setToolsStatus,
            handleBuiltinToolToggle,
            reloadTools,
            renderMenuItems,
            t,
            isWindowMode,
            containerWidth,
            voiceInputNode,
            isSmallScreen,
            mobileOpenMenuSections,
            isReadOnly,
            conversationToolSyncCount,
        ],
    );

    const rootMaxHeightStyle = attachmentHeight > 0 ? `calc(100% + ${attachmentHeight}px)` : '100%';

    const attachmentLibraryVisible = Boolean(
        attachmentLibraryRequest && attachmentLibraryRequest.conversationId === conversationId,
    );

    const handleLibraryAttachmentsSelected = (records) => {
        if (attachmentLibraryVisible && !isReadOnly && !ignoreAttachmentTools) {
            setAttachments((current) => appendLibraryAttachments(current, records));
        }
        setAttachmentLibraryRequest(null);
    };

    useEffect(() => {
        setAttachmentLibraryRequest(null);
    }, [conversationId]);

    return (
        <>
            {attachmentLibraryVisible && (
                <ChatAttachmentLibraryDialog
                    attachments={attachmentsMeta}
                    onClose={() => setAttachmentLibraryRequest(null)}
                    onConfirm={handleLibraryAttachmentsSelected}
                />
            )}
            <ConversationToolsDialog
                open={conversationToolsDialogOpen}
                onOpenChange={setConversationToolsDialogOpen}
                toolsConfig={extraTools}
                currentPermissions={currentConversationToolPermissions}
                defaultPermissions={conversationToolDefaults}
                onApply={syncToolPermissions}
                disabled={isReadOnly}
                syncing={conversationToolSyncCount > 0}
                t={t}
            />
            <WorkspaceSettingsDialog
                open={workspaceSettingsDialogOpen}
                onOpenChange={setWorkspaceSettingsDialogOpen}
                conversationId={conversationId}
                selectedWorkspaceIds={selectedWorkspaceIds}
                onWorkspaceChange={onWorkspaceChange}
                runWorkspaceSelectionMutation={runWorkspaceSelectionMutation}
                t={t}
            />
            <DropFileLayer
                onDropFiles={(files, items) => {
                    if (!canMutateConversation()) return;
                    if (ignoreAttachmentTools) {
                        toast.error(t('upload_files_disable'));
                        return;
                    }
                    onDropFiles(files, items);
                }}
                onFolderDetected={onFolderDetected}
                targetRef={dropTargetRef}
            />
            <ChatBoxInteractionHost conversationId={conversationId} />
            <div
                ref={rootRef}
                inert={conversationFreeze.blocked ? true : undefined}
                data-composer-frozen={conversationFreeze.blocked || undefined}
                className={`pointer-events-none relative isolate mx-auto flex w-full max-w-225 flex-col overflow-hidden px-4 pb-4 ${immersive ? 'pt-4' : 'pt-0'}`}
                style={{ maxHeight: rootMaxHeightStyle }}
            >
                <ChatBoxHeader {...chatBoxHeaderProps} />
                <PendingExecutionGuidanceQueue
                    key={conversationId || 'new-conversation'}
                    conversationId={conversationId}
                    items={pendingGuidance}
                    onEdit={restorePendingGuidanceDraft}
                    disabled={isReadOnly || isEditMessage || isExecutionGuidancePending}
                    submitting={isExecutionGuidancePending}
                    uncertain={uncertainGuidance && !isExecutionGuidancePending}
                    onRetry={() => handleSendMessage({ retryGuidance: true })}
                />
                <div className="border-1 relative flex min-h-0 flex-col overflow-hidden rounded-2xl bg-white transition-shadow duration-200 ease-in-out hover:shadow-lg focus-within:shadow-lg pointer-events-auto">
                    {/* 文件上传进度 */}
                    <div
                        className="relative z-[1] shrink-0 overflow-hidden transition-all duration-300 ease-in-out"
                        style={{ height: uploadFiles.length > 0 ? 'auto' : 0, minHeight: 0 }}
                    >
                        <FileUploadProgress
                            uploadFiles={uploadFiles}
                            onRetry={onRetryUpload}
                            onCancel={onCancelUpload}
                        />
                    </div>

                    {/* 附件展示 */}
                    <div
                        ref={attachmentRef}
                        className="shrink-0 overflow-hidden transition-all duration-300 ease-in-out"
                        style={{
                            height: attachmentsMeta.length > 0 ? 'auto' : 0,
                            opacity: attachmentsMeta.length > 0 ? 1 : 0,
                            paddingTop: attachmentsMeta.length > 0 ? '0.375rem' : 0,
                            paddingBottom: attachmentsMeta.length > 0 ? '0.375rem' : 0,
                        }}
                    >
                        <AttachmentShowcase
                            attachmentsMeta={attachmentsMeta}
                            onRemove={onAttachmentRemove}
                            onVisionToggle={handleAttachmentVisionToggle}
                            visionSupported={selectedModelSupportsVision}
                        />
                    </div>

                    {/* 消息编辑状态提示 */}
                    <div className="pt-2 pl-2 pr-2">
                        <EditMessageIndicator
                            isForkMode={isForkMode}
                            isEditMessage={isEditMessage}
                            onCancel={handleCancelEdit}
                            onClear={handleClearEdit}
                            t={t}
                        />

                        {/* 消息输入组件 */}
                        <MessageInput
                            value={messageContent}
                            onChange={handleInputChange}
                            onPaste={handlePaste}
                            onKeyDown={handleKeyDown}
                            isReadOnly={isReadOnly}
                            placeholder={t('input_placeholder')}
                            textareaRef={textareaRef}
                            isEditMessage={isEditMessage}
                            isSmallScreen={isSmallScreen}
                            isVoiceRecording={isVoiceRecording}
                            isVoiceRecognizing={isVoiceRecognizing}
                            voiceWaveformLevels={voiceWaveformLevels}
                            voiceRecordingLabel={voiceText.recordingAria}
                            voiceRecognizingLabel={voiceText.recognizingAria}
                            voiceRecognizingText={voiceText.recognizingText}
                        />

                        {isSmallScreen && isMobileVoiceMode && (
                            <button
                                type="button"
                                className="mt-2 mb-4 flex w-full select-none items-center justify-center rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                                disabled={isReadOnly || voiceActionPending || isVoiceRecognizing}
                                onPointerDown={handleMobileVoicePointerDown}
                                onPointerUp={(event) => finishMobileVoicePointer(event, true)}
                                onPointerCancel={(event) => finishMobileVoicePointer(event, false)}
                                onContextMenu={(event) => event.preventDefault()}
                                aria-label={voiceText.holdToRecord}
                            >
                                {isVoiceRecording ? voiceText.releaseToFinish : voiceText.holdToRecord}
                            </button>
                        )}
                    </div>

                    {/* 工具按钮和发送按钮 */}
                    <div className="flex min-h-10 shrink-0 flex-nowrap items-center justify-between gap-2 px-4 pb-3">
                        <div className="h-7 min-w-0 flex-1 overflow-hidden">
                            <ToolButtons {...toolButtonsProps} />
                        </div>
                        <div className={`flex shrink-0 items-center ${isSmallScreen ? 'space-x-1' : 'space-x-2'}`}>
                            {visibleBuiltinTools
                                .filter((tool) => tool.name === 'enable_thinking')
                                .map((tool) => (
                                    <BuiltinToolButton
                                        key={tool.name}
                                        tool={tool}
                                        isActive={activeToolsStatus.builtin_tools?.[tool.name] ?? false}
                                        onToggle={(_event, value) => handleBuiltinToolToggle(tool.name, value)}
                                        compact={isSmallScreen || (containerWidth > 0 && containerWidth < 480)}
                                        fixedWidth
                                    />
                                ))}
                            {/* 放大按钮 */}
                            <button
                                type="button"
                                aria-label={t('zoom_in_input_box')}
                                className={`${isSmallScreen ? 'p-1.5' : 'p-2.5'} rounded-full hover:bg-gray-200 focus:outline-none focus:ring-offset-2 transition-colors cursor-pointer`}
                                onClick={openFullscreenEditor}
                            >
                                <svg
                                    t="1758849161791"
                                    className="icon"
                                    viewBox="0 0 1024 1024"
                                    version="1.1"
                                    xmlns="http://www.w3.org/2000/svg"
                                    p-id="18774"
                                    width={isSmallScreen ? 24 : 26}
                                    height={isSmallScreen ? 24 : 26}
                                >
                                    <path
                                        d="M463.04 896H169.152A41.152 41.152 0 0 1 128 854.848V560.96a41.152 41.152 0 1 1 82.304 0v252.8h252.736a41.152 41.152 0 1 1 0 82.24z m391.808-391.808a41.152 41.152 0 0 1-41.152-41.152v-252.8H560.96a41.152 41.152 0 1 1 0-82.24h293.888c22.72 0 41.152 18.432 41.152 41.152v293.888a41.152 41.152 0 0 1-41.152 41.152z"
                                        fill="#000000"
                                        p-id="18775"
                                    ></path>
                                </svg>
                            </button>

                            {/* 角色选择按钮 */}
                            <div
                                className={
                                    isSmallScreen
                                        ? 'flex size-9 items-center justify-center [&_[data-slot=avatar]]:size-9'
                                        : 'flex items-center'
                                }
                            >
                                <RoleSelector
                                    roles={roles}
                                    currentRole={currentRole}
                                    selectedModel={selectedModel}
                                    highZClass={highZClass}
                                    onRoleChange={handleRoleChange}
                                />
                            </div>

                            {/* 主操作：空输入且后端声明支持时，实时语音替换禁用的发送按钮。 */}
                            <div
                                className={
                                    isSmallScreen
                                        ? 'flex size-9 items-center justify-center [&_button]:inline-flex [&_button]:size-9 [&_button]:items-center [&_button]:justify-center [&_button]:p-1.5 [&_button>svg]:size-5 [&_button>div]:scale-75'
                                        : 'flex items-center'
                                }
                            >
                                <ComposerPrimaryAction
                                    status={isEditMessage && effectiveSendButtonStatus === 'generating' ? 'normal' : effectiveSendButtonStatus}
                                    submissionPending={submissionPending}
                                    messageContent={messageContent}
                                    attachmentsMeta={attachmentsMeta}
                                    onSend={handleSendMessage}
                                    executionActive={!isEditMessage && Boolean(activeExecution?.active)}
                                    executionStatus={activeExecution?.status || ''}
                                    executionGuidancePending={isExecutionGuidancePending}
                                    isEditMessage={isEditMessage}
                                    isForkMode={isForkMode}
                                    isReadOnly={isReadOnly}
                                    selectedModel={selectedModel}
                                    realtimeVoiceCapability={realtimeVoiceCapability}
                                    onRealtimeVoiceStart={handleRealtimeVoiceStartWithWorkspaceSync}
                                    realtimeVoicePayload={{
                                        toolsStatus: activeToolsStatus,
                                        composerStatus: effectiveSendButtonStatus,
                                    }}
                                    voiceInputBusy={
                                        isMobileVoiceMode ||
                                        isVoiceRecording ||
                                        isVoiceRecognizing ||
                                        voiceActionPending
                                    }
                                    uploadPending={uploadFiles.length > 0}
                                    t={t}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <FullscreenEditorModal
                isOpen={isModalOpen}
                portalTargetRef={editorHostRef}
                messageContent={messageContent}
                setMessageContent={updateMessageContent}
                isReadOnly={isReadOnly}
                onClose={closeFullscreenEditor}
                t={t}
            />
            <VoicePermissionDialog
                dialog={voicePermissionDialog}
                onConfirm={() => closeVoicePermissionDialog(true)}
                onCancel={() => closeVoicePermissionDialog(false)}
            />
        </>
    );
}

// 使用 React.memo 包裹主组件，并提供自定义比较函数
export default memo(ChatBox, (prevProps, nextProps) => {
    // 自定义比较函数，排除频繁变化的 props
    const prevAttachmentsMeta = prevProps.attachmentsMeta || [];
    const nextAttachmentsMeta = nextProps.attachmentsMeta || [];

    // 检查附件数组是否变化
    if (prevAttachmentsMeta.length !== nextAttachmentsMeta.length) {
        return false;
    }

    for (let i = 0; i < prevAttachmentsMeta.length; i++) {
        const prevAttachment = prevAttachmentsMeta[i];
        const nextAttachment = nextAttachmentsMeta[i];
        if (
            getAttachmentId(prevAttachment) !== getAttachmentId(nextAttachment) ||
            prevAttachment.name !== nextAttachment.name ||
            prevAttachment.preview !== nextAttachment.preview ||
            prevAttachment.downloadUrl !== nextAttachment.downloadUrl ||
            prevAttachment.fileType !== nextAttachment.fileType ||
            prevAttachment.mimeType !== nextAttachment.mimeType ||
            prevAttachment.visionEnabled !== nextAttachment.visionEnabled ||
            prevAttachment.artifactStatus !== nextAttachment.artifactStatus
        ) {
            return false;
        }
    }

    // 检查其他 props
    return (
        prevProps.readOnly === nextProps.readOnly &&
        prevProps.controlsLoading === nextProps.controlsLoading &&
        prevProps.settingsRefreshRevision === nextProps.settingsRefreshRevision &&
        prevProps.conversationId === nextProps.conversationId &&
        prevProps.turnSubmissionPhase === nextProps.turnSubmissionPhase &&
        prevProps.uploadFiles === nextProps.uploadFiles &&
        prevProps.onSendMessage === nextProps.onSendMessage &&
        prevProps.FilePickerCallback === nextProps.FilePickerCallback &&
        prevProps.PicPickerCallback === nextProps.PicPickerCallback &&
        prevProps.onAttachmentRemove === nextProps.onAttachmentRemove &&
        prevProps.onImagePaste === nextProps.onImagePaste &&
        prevProps.onRetryUpload === nextProps.onRetryUpload &&
        prevProps.onCancelUpload === nextProps.onCancelUpload &&
        prevProps.onDropFiles === nextProps.onDropFiles &&
        prevProps.onFolderDetected === nextProps.onFolderDetected &&
        prevProps.onHeightChange === nextProps.onHeightChange &&
        prevProps.dropTargetRef === nextProps.dropTargetRef &&
        prevProps.editorHostRef === nextProps.editorHostRef &&
        prevProps.selectedModel === nextProps.selectedModel &&
        JSON.stringify(prevProps.selectedWorkspaceIds || []) === JSON.stringify(nextProps.selectedWorkspaceIds || []) &&
        prevProps.isWindowMode === nextProps.isWindowMode &&
        prevProps.immersive === nextProps.immersive &&
        prevProps.onVoicePcmReady === nextProps.onVoicePcmReady &&
        prevProps.onVoiceRecordingStart === nextProps.onVoiceRecordingStart &&
        prevProps.onVoiceRecordingCancel === nextProps.onVoiceRecordingCancel &&
        prevProps.onRealtimeVoiceStart === nextProps.onRealtimeVoiceStart
    );
});
