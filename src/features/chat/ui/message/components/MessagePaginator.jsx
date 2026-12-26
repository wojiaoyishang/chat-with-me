import React, {memo, useCallback, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {toast} from 'sonner';
import {Button} from '@/components/ui/button';
import {Popover, PopoverTrigger} from '@/components/ui/popover';
import BranchMessageSelectorDialog from './BranchMessageSelectorDialog.jsx';
import {useConversationMutationGuard} from '../../../freeze/ConversationFreezeContext.jsx';

const EMPTY_BRANCH = [];

const MessagePaginator = memo(({
                                   msg,
                                   msgId,
                                   conversationId,
                                   messages,
                                   isRight,
                                   compact = false,
                                   onSwitchMessage,
                                   switchingMessageId,
                                   setSwitchingMessageId,
                                   setFadeMessages,
                                   t
                               }) => {
    const [selectorOpen, setSelectorOpen] = useState(false);
    const freeze = useConversationMutationGuard(conversationId);
    const prevMsgId = msg?.prevMessage;
    const msgPrev = messages?.[prevMsgId];
    const branchMessages = Array.isArray(msgPrev?.messages) ? msgPrev.messages : EMPTY_BRANCH;
    const activeMessageId = branchMessages.includes(msgPrev?.nextMessage)
        ? msgPrev.nextMessage
        : msgId;
    const activeIndex = branchMessages.indexOf(activeMessageId);
    const msgIdIndex = Math.max(0, activeIndex);
    const totalPages = branchMessages.length;
    const disabledNext = totalPages === 0 || msgIdIndex >= totalPages - 1;
    const disabledPrev = totalPages === 0 || msgIdIndex <= 0;

    const switchToMessage = useCallback(async (nextMessageId, options = {}) => {
        if (!freeze.canMutate()) return false;
        if (!msgPrev || !prevMsgId || !onSwitchMessage || !nextMessageId || nextMessageId === activeMessageId) {
            return true;
        }

        setSwitchingMessageId(activeMessageId);
        setFadeMessages(prev => new Set([...prev, nextMessageId]));

        try {
            const result = await onSwitchMessage(msgPrev, prevMsgId, nextMessageId, options);
            if (result === false) {
                setFadeMessages(prev => {
                    const next = new Set(prev);
                    next.delete(nextMessageId);
                    return next;
                });
            }
            return result;
        } catch (error) {
            setFadeMessages(prev => {
                const next = new Set(prev);
                next.delete(nextMessageId);
                return next;
            });
            throw error;
        } finally {
            setSwitchingMessageId(null);
        }
    }, [activeMessageId, msgPrev, onSwitchMessage, prevMsgId, setFadeMessages, setSwitchingMessageId, freeze]);

    const handleSwitch = useCallback(async (direction) => {
        const nextIndex = direction === 'next' ? msgIdIndex + 1 : msgIdIndex - 1;
        const nextMessageId = branchMessages[nextIndex];
        if (!nextMessageId) return;

        try {
            await switchToMessage(nextMessageId);
        } catch (error) {
            toast.error(error?.message || t('switch_message_failed') || '切换消息失败');
        }
    }, [branchMessages, msgIdIndex, switchToMessage, t]);

    if (totalPages === 0) return null;

    return (
        <div className={`flex items-center gap-0.5 text-sm transition-opacity duration-300 ${isRight ? 'justify-end' : 'justify-start'}`}>
            <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => handleSwitch('prev')}
                disabled={freeze.blocked || disabledPrev || switchingMessageId !== null}
                className={`size-6 rounded-full ${compact ? 'max-[400px]:hidden' : ''}`}
                aria-label={t('prev_page')}
            >
                <ChevronLeft className="size-3"/>
            </Button>

            <Popover
                open={selectorOpen && !freeze.blocked}
                onOpenChange={(nextOpen) => {
                    if (!nextOpen || (!freeze.blocked && switchingMessageId === null)) setSelectorOpen(nextOpen);
                }}
            >
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={freeze.blocked || switchingMessageId !== null}
                        className={`h-6 ${compact ? 'min-w-10' : 'min-w-12'} px-1.5 text-xs font-normal tabular-nums text-muted-foreground hover:text-foreground`}
                        aria-label={t('open_message_branch_selector') || '打开消息分支选择器'}
                        title={t('open_message_branch_selector') || '打开消息分支选择器'}
                    >
                        <span className={compact ? 'max-w-16 truncate' : undefined}>{msgIdIndex + 1} / {totalPages}</span>
                    </Button>
                </PopoverTrigger>

                <BranchMessageSelectorDialog
                    open={selectorOpen && !freeze.blocked}
                    conversationId={conversationId}
                    parentMessageId={prevMsgId}
                    currentMessageId={activeMessageId}
                    onClose={() => setSelectorOpen(false)}
                    onSelect={switchToMessage}
                    t={t}
                />
            </Popover>

            <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => handleSwitch('next')}
                disabled={freeze.blocked || disabledNext || switchingMessageId !== null}
                className={`size-6 rounded-full ${compact ? 'max-[400px]:hidden' : ''}`}
                aria-label={t('next_page')}
            >
                <ChevronRight className="size-3"/>
            </Button>
        </div>
    );
});

MessagePaginator.displayName = 'MessagePaginator';

export default MessagePaginator;
