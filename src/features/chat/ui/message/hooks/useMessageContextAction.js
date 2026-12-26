import {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {toast} from 'sonner';
import apiClient from '@/lib/apiClient.js';
import {apiEndpoint} from '@/config.js';
import {emitEvent} from '@/context/useEventStore.jsx';
import {useConversationMutationGuard} from '../../../freeze/ConversationFreezeContext.jsx';
import {watchCompactionJob} from '../../../page/utils/compactionJob.js';

export default function useMessageContextAction({conversationId, messageId, toolCallId}) {
    const {t} = useTranslation();
    const freeze = useConversationMutationGuard(conversationId);
    const [pending, setPending] = useState('');
    const [jobId, setJobId] = useState(null);
    const [error, setError] = useState('');
    const request = useRef(null);
    const identity = `${conversationId}:${messageId}:${toolCallId || ''}`;
    const currentIdentity = useRef(identity);
    currentIdentity.current = identity;
    useEffect(() => {
        setPending('');
        setError('');
        return () => { request.current?.abort(); request.current = null; };
    }, [identity]);

    const run = async (action, options = {}) => {
        if (request.current || !freeze.canMutate()) return false;
        const controller = new AbortController();
        const requestIdentity = identity;
        request.current = controller;
        const active = () => !controller.signal.aborted && currentIdentity.current === requestIdentity;
        const publish = (event, payload) => emitEvent({event, payload, conversationId, localOnly: true});
        setPending(action);
        setJobId(null);
        setError('');
        try {
            const endpoint = `${apiEndpoint.CHAT_MESSAGES_ENDPOINT}/${encodeURIComponent(messageId)}/context`;
            let response = await apiClient.post(endpoint, {
                conversationId, action, ...(toolCallId ? {toolCallId} : {}),
                ...(action === 'compress' ? options : {}),
            }, {signal: controller.signal});
            if (!active()) return false;
            if (action === 'compress') {
                setJobId(response?.jobId);
                response = await watchCompactionJob({
                    initialState: response,
                    read: jobId => apiClient.get(endpoint, {params: {conversationId, jobId}, signal: controller.signal}),
                    signal: controller.signal, active,
                    onState: value => publish('context.compaction_state.changed', {value: {...value, automatic: false}}),
                    invalidResponse: t('messageConfig.invalidResponse'), failed: t('messageContext.failed'),
                });
                if (!active()) return false;
            }
            if (!response || !Number.isInteger(response.contextRevision)) throw new Error(t('messageConfig.invalidResponse'));
            publish('context.state.changed', response);
            toast.success(t(`messageContext.${action}Success`));
            return true;
        } catch (cause) {
            if (active()) {
                const message = cause?.message || t('messageContext.failed');
                setError(message);
                toast.error(message);
            }
            return false;
        } finally {
            if (active()) setPending('');
            if (request.current === controller) request.current = null;
        }
    };
    return {run, pending, error, blocked: freeze.blocked, jobId: pending ? jobId : null};
}
