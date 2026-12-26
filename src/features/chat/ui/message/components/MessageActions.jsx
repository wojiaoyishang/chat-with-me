import React, {memo} from 'react';
import MessagePaginator from './MessagePaginator.jsx';
import MessageTools from './MessageTools.jsx';
import IgnoredContextIndicator from './IgnoredContextIndicator.jsx';
import {normalizeMessageBadges} from '../utils/messageBadgesModel.js';

const MessageActions = memo(({
                                 msg,
                                 msgId,
                                 conversationId,
                                 messages,
                                 onSwitchMessage,
                                 switchingMessageId,
                                 setSwitchingMessageId,
                                 setFadeMessages,
                                 isActionActive = true,
                                 isMobile = false,
                                 readonly,
                                 speechState,
                                 onSettingsOpenChange,
                                 t,
                                 leadingContent = null,
                                 automatic = false
                             }) => {
    const isRight = msg.position === 'right';
    const isMid = msg.position === 'mid';
    const showPaginator = messages?.[msg?.prevMessage]?.messages?.length > 1;
    const ignoredIndicator = isRight && msg?.contextState?.forgotten === true ? (
        <IgnoredContextIndicator conversationId={conversationId} messageId={msgId} label={t('context_state_forgotten')}
            className={isMobile ? 'w-6 !px-1' : ''} />
    ) : null;
    const readonlyCompactions = Array.isArray(msg?.contextState?.compactions) ? msg.contextState.compactions : [];
    const hasReadonlyContextSummary = readonly && (isRight || isMid) && readonlyCompactions.length > 0;
    const shouldShowTools = !readonly || hasReadonlyContextSummary || normalizeMessageBadges(msg?.messageConfig?.badges).length > 0;
    const revealOnInteraction = isRight || isMid;
    const toolVisibilityClassName = revealOnInteraction
        ? (isActionActive ? 'opacity-100 visible pointer-events-auto' : 'opacity-0 invisible pointer-events-none')
        : 'opacity-100 visible pointer-events-auto';

    const renderPaginator = () => {
        if (!showPaginator || readonly) return null;

        return (
            <div className="shrink-0">
                <MessagePaginator
                    msg={msg}
                    msgId={msgId}
                    conversationId={conversationId}
                    messages={messages}
                    isRight={isRight}
                    compact={isMobile}
                    onSwitchMessage={onSwitchMessage}
                    switchingMessageId={switchingMessageId}
                    setSwitchingMessageId={setSwitchingMessageId}
                    setFadeMessages={setFadeMessages}
                    t={t}
                />
            </div>
        );
    };

    const renderTools = (extraClassName = '') => {
        if (!shouldShowTools && !ignoredIndicator) return null;

        return (
            <div
                data-message-tools="true"
                className={`flex min-w-0 max-w-full items-center gap-1 pb-1 transition-opacity duration-200 ${toolVisibilityClassName} ${isMobile
                    ? 'flex-nowrap' : `overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] ${extraClassName}`}`}
            >
                {ignoredIndicator}
                {shouldShowTools && <MessageTools
                    msg={msg}
                    msgId={msgId}
                    conversationId={conversationId}
                    readonly={readonly}
                    singleLine={isRight || isMobile}
                    isMobile={isMobile}
                    speechState={speechState}
                    onSettingsOpenChange={onSettingsOpenChange}
                />}
            </div>
        );
    };

    if (isMid) {
        return (
            <div
                data-message-action-area="true"
                className="flex w-full min-w-0 items-center justify-between gap-3 mt-1 min-h-[2rem] transition-all duration-300"
            >
                <div className="flex min-w-0 shrink-0 items-center justify-start gap-2">
                    {leadingContent}
                </div>

                <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1">
                    {renderTools('ml-auto max-w-full')}
                    {renderPaginator()}
                </div>
            </div>
        );
    }

    if (isRight && !automatic) {
        return (
            <div
                data-message-action-area="true"
                className={`flex w-full min-w-0 items-center justify-end mt-1 min-h-[2rem] transition-all duration-300 ${isMobile ? 'min-[400px]:pr-12' : 'pr-12'}`}
            >
                <div className="ml-auto flex min-w-0 max-w-full items-center justify-end gap-1">
                    {renderTools('max-w-[calc(100vw-7rem)] sm:max-w-full')}
                    {renderPaginator()}
                </div>
            </div>
        );
    }

    return (
        <div
            data-message-action-area="true"
            className={`flex w-full min-w-0 items-center justify-start mt-1 min-h-[2rem] ${automatic ? '' : 'pl-2 lg:pl-10'} transition-all duration-300`}
        >
            <div className="flex min-w-0 max-w-full items-center justify-start gap-1">
                {renderPaginator()}
                {renderTools('max-w-[calc(100vw-4rem)] sm:max-w-full')}
            </div>
        </div>
    );
});

MessageActions.displayName = 'MessageActions';

export default MessageActions;
