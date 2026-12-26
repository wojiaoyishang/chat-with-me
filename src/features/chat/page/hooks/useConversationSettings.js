import {useCallback, useEffect, useRef, useState} from 'react';
import {toast} from 'sonner';
import {emitEvent} from '@/context/useEventStore.jsx';
import {validateSettingsScope} from '@/features/settings-runtime/validation.js';
import apiClient from '@/lib/apiClient.js';
import {getBackendConnection, isCurrentConnection} from '@/runtime/backend/connection.js';
import {conversationOptionPatch, ConversationOptionsWriter} from '../utils/conversationOptions.js';

// Keep one form value and one writer per connection/conversation. Agent sessions
// and role selection retain their dedicated endpoints and authorization checks.
export default function useConversationSettings({conversationId, activeConversationIdRef, models, setSelectedModel}) {
    const [advancedSettings, setAdvancedSettings] = useState([]);
    const [advancedSettingsValues, setAdvancedSettingsValues] = useState({});
    const [conversationMeta, setConversationMeta] = useState(null);
    const generationRef = useRef(null);
    const validationRef = useRef(null);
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
                    setAdvancedSettingsValues((current) => {
                        const next = {...values};
                        // A delayed generic acknowledgement must not undo a dedicated edit.
                        for (const key of ['workspaceId', 'workspaceIds', 'avatarModelId']) {
                            if (Object.hasOwn(current, key)) next[key] = current[key];
                        }
                        return next;
                    });
                },
                onError: (error) => toast.error(error.message || '会话设置保存失败，请重试'),
            }));
        }
        return optionWritersRef.current.get(key);
    }, [activeConversationIdRef]);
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
        }
    }, [activeConversationIdRef, setSelectedModel]);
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
        [activeConversationIdRef, flushAgentConfiguration],
    );
    useEffect(
        () => () => {
            clearTimeout(agentConfigurationTimerRef.current);
            flushAgentConfiguration();
        },
        [conversationId, flushAgentConfiguration],
    );
    const [avatarModelRevision, setAvatarModelRevision] = useState(0);
    const avatarSelectionQueue = useRef(Promise.resolve());

    const agent = conversationMeta?.conversationKind === 'agent_session';
    const writer = conversationId && !agent ? getOptionWriter(conversationId) : null;
    const onApply = useCallback(async () => {
        try {
            validateSettingsScope(validationRef.current);
        } catch (error) {
            toast.error(error.message);
            return;
        }
        try {
            await writer.flush({applyDraft: true});
            if (activeConversationIdRef.current === conversationId) {
                toast.success('设置已应用，将用于后续请求');
            }
        } catch {
            // The writer reports the error and keeps the unsaved patch for retry.
        }
    }, [activeConversationIdRef, conversationId, writer]);
    const onSettingChange = useCallback((values, change) => {
        if (!change) return;
        if (agent) {
            const options = conversationOptionPatch(change);
            if (Object.keys(options).length) queueAgentConfiguration({options});
        } else if (writer) {
            writer.change(change, advancedSettings, generationRef.current === conversationId);
        }

        if (conversationId && change.patch?.avatarModelId && values.avatarModelId !== advancedSettingsValues.avatarModelId) {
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
                    if (activeConversationIdRef.current === targetConversation)
                        setAvatarModelRevision((revision) => revision + 1);
                })
                .catch((error) => {
                    toast.error(error.message || '角色模型保存失败');
                    if (activeConversationIdRef.current === targetConversation)
                        setAdvancedSettingsValues((current) =>
                            current.avatarModelId === values.avatarModelId
                                ? { ...current, avatarModelId: previousModel }
                                : current,
                        );
                });
        }
        setAdvancedSettingsValues(values);
    }, [activeConversationIdRef, advancedSettings, advancedSettingsValues.avatarModelId, agent,
        conversationId, queueAgentConfiguration, writer]);

    return {
        advancedSettings, setAdvancedSettings, advancedSettingsValues, setAdvancedSettingsValues,
        conversationMeta, setConversationMeta, avatarModelRevision, applyAgentConfiguration, queueAgentConfiguration,
        getOptionWriter, writer, onSettingChange, generationRef, validationRef, onApply,
    };
}
