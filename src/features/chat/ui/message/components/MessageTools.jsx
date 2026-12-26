import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { PenLine, Copy, RotateCw, GitBranch, Trash, StepForward, Volume2, Square, Bug } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { handleMessageAction } from '../utils/messageActions.js';
import { canSpeakMessage } from '../utils/speechContent.js';
import TooltipInfo from './TooltipInfo.jsx';
import { openRemoteUniversalModal } from '@/components/modal/universalModal.js';
import { apiEndpoint } from '@/config.js';
import { useUserStore } from '@/context/userContext.jsx';
import MessageSettingsMenu from './MessageSettingsMenu.jsx';
import MessageBadges from './MessageBadges.jsx';
import {useConversationMutationGuard} from '../../../freeze/ConversationFreezeContext.jsx';
import {messageHintsBeforeActions} from '../utils/messageBadgesModel.js';

const isActiveSpeechStatus = (status) => ['loading', 'playing', 'paused'].includes(status);
const toolButtonClassName = 'shrink-0 p-1.5 rounded-sm hover:bg-gray-200 transition-colors cursor-pointer';

const MessageTools = memo(({ msg, msgId, conversationId, readonly = false, singleLine = false, isMobile = false, speechState, onSettingsOpenChange }) => {
    const { t } = useTranslation();
    const showContextDebugButtons = useUserStore((state) => Boolean(state.user?.showContextDebugButtons));
    const freeze = useConversationMutationGuard(conversationId);
    const actionContext = { msgId, conversationId };
    const mutate = (action) => { if (freeze.canMutate()) handleMessageAction(action, msg, actionContext, t); };
    const canSpeak = !readonly && canSpeakMessage(msg);
    const isSpeakingThisMessage =
        canSpeak && speechState?.messageId === msgId && isActiveSpeechStatus(speechState?.status);
    const backgroundTools = msg.backgroundTools || {};
    const hasActiveBackgroundTools = Boolean(
        backgroundTools.active ||
        backgroundTools.pending > 0 ||
        backgroundTools.running > 0 ||
        backgroundTools.cancelling,
    );
    const isCancellingBackgroundTools = Boolean(backgroundTools.cancelling);
    const hintsBeforeActions = messageHintsBeforeActions(msg);
    const hints = (
        <div data-message-hints="true" className={`flex items-center gap-1 empty:hidden ${singleLine ? 'shrink-0 flex-nowrap' : 'min-w-0 max-w-full flex-wrap'}`}>
            <TooltipInfo
                tip={msg.tip}
                useTextFormat={msg.useTextFormat ?? msg.extraInfo?.useTextFormat}
                contextState={msg?.contextState}
                conversationId={conversationId}
                messageId={msgId}
                msg={msg}
                t={t}
            />
            <MessageBadges badges={msg?.messageConfig?.badges} singleLine={singleLine} compact={isMobile}/>
        </div>
    );

    // Both surfaces use the same action list so permissions, targets and labels
    // stay in sync when the secondary actions move into the mobile menu.
    const actions = [];
    if (hasActiveBackgroundTools) actions.push({
        id: 'cancelBackgroundTools', Icon: Square, label: t(isCancellingBackgroundTools ? 'cancelling_background_tools' : 'cancel_background_tools'),
        disabled: freeze.blocked || isCancellingBackgroundTools, run: () => mutate('cancelBackgroundTools'),
    });
    if (!readonly) {
        actions.push({id: 'edit', primary: true, Icon: PenLine, label: t('edit_message'), disabled: freeze.blocked, run: () => mutate('edit')});
        if (msg.allowFork) actions.push({id: 'fork', Icon: GitBranch, label: t('fork_message'), disabled: freeze.blocked, run: () => mutate('fork')});
        actions.push({id: 'copy', primary: true, Icon: Copy, label: t('copy_message'), run: () => handleMessageAction('copy', msg, actionContext, t)});
        if (canSpeak) actions.push({
            id: 'speak', Icon: isSpeakingThisMessage ? Square : Volume2,
            label: t(isSpeakingThisMessage ? 'stop_speak_message' : 'speak_message'),
            run: () => handleMessageAction(isSpeakingThisMessage ? 'stopSpeak' : 'speak', msg, actionContext, t),
        });
        actions.push({id: 'delete', Icon: Trash, label: t('delete_message'), disabled: freeze.blocked, run: () => mutate('delete')});
        if (msg.allowProgenerate) actions.push({id: 'progenerate', Icon: StepForward, label: t('progenerate_message'), disabled: freeze.blocked, run: () => mutate('progenerate')});
        if (msg.allowRegenerate) actions.push({id: 'regenerate', Icon: RotateCw, label: t('regenerate_message'), disabled: freeze.blocked, run: () => mutate('regenerate')});
        if (showContextDebugButtons) actions.push({
            id: 'debug', Icon: Bug, label: t('context_debug_button'),
            run: () => openRemoteUniversalModal(apiEndpoint.CHAT_CONTEXT_DEBUG_ENDPOINT, {conversationId, messageId: msgId, presentation: 'modal'}),
        });
    }
    const visible = isMobile ? actions.filter(item => item.primary) : actions;

    return (
        <div className={`flex items-center gap-y-1 ${isMobile ? 'gap-x-1' : 'gap-x-2'} ${singleLine ? 'w-max shrink-0 flex-nowrap' : 'min-w-0 max-w-full flex-wrap'}`}>
            {hintsBeforeActions && hints}
            <div data-message-buttons="true" className={`flex shrink-0 items-center gap-1 empty:hidden ${singleLine ? 'flex-nowrap whitespace-nowrap' : 'flex-wrap'}`}>
                {visible.map(action => (
                    <Tooltip key={action.id}>
                        <TooltipTrigger asChild>
                            <button type="button" onClick={action.run} disabled={action.disabled} aria-label={action.label}
                                className={action.id === 'cancelBackgroundTools'
                                    ? 'shrink-0 cursor-pointer rounded-sm bg-orange-500/15 px-2 py-1 text-xs font-medium text-orange-700 transition-colors hover:bg-orange-500/25 disabled:cursor-not-allowed disabled:opacity-60'
                                    : `${toolButtonClassName} ${action.id === 'delete' ? 'group hover:bg-red-200' : ''}`}>
                                {action.id === 'cancelBackgroundTools' ? action.label : <action.Icon size={16} className={action.id === 'debug'
                                    ? 'text-violet-600 hover:text-violet-800' : action.id === 'delete'
                                    ? 'text-gray-600 transition-colors group-hover:text-red-600' : 'text-gray-600 hover:text-gray-800'} />}
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>{action.label}</TooltipContent>
                    </Tooltip>
                ))}
                <MessageSettingsMenu
                    key={`${conversationId}:${msgId}`}
                    msg={msg}
                    msgId={msgId}
                    conversationId={conversationId}
                    readonly={readonly}
                    onOpenChange={onSettingsOpenChange}
                    overflowActions={isMobile ? actions.filter(item => !item.primary) : undefined}
                />
            </div>
            {!hintsBeforeActions && hints}
        </div>
    );
});

MessageTools.displayName = 'MessageTools';

export default MessageTools;
