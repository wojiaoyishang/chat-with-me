import {useEffect, useRef, useState} from 'react';
import {Loader2, MoreHorizontal, ShieldCheck, ShieldOff, Minimize2, EyeOff, Undo2} from 'lucide-react';
import {useTranslation} from 'react-i18next';
import {toast} from 'sonner';
import apiClient from '@/lib/apiClient.js';
import {apiEndpoint} from '@/config.js';
import {emitEvent} from '@/context/useEventStore.jsx';
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger} from '@/components/ui/dropdown-menu';
import {useConversationMutationGuard} from '../../../freeze/ConversationFreezeContext.jsx';
import useMessageConfigCatalog from '../hooks/useMessageConfigCatalog.js';
import useMessageContextAction from '../hooks/useMessageContextAction.js';
import MessageCompactionDialog from './MessageCompactionDialog.jsx';

export default function MessageSettingsMenu({msg, msgId, conversationId, readonly = false, onOpenChange, overflowActions = []}) {
    const {t} = useTranslation();
    const freeze = useConversationMutationGuard(conversationId);
    const [open, setOpen] = useState(false);
    const [compactionOpen, setCompactionOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');
    const inFlight = useRef(false);
    const mounted = useRef(false);
    const identity = `${conversationId}:${msgId}`;
    const currentIdentity = useRef(identity);
    currentIdentity.current = identity;
    const configurable = Boolean(conversationId && msgId && !String(msgId).startsWith('<') && !readonly && msg?.readonly !== true && msg?.messageConfig?.canConfigure !== false);
    const {items, loading, error, retry} = useMessageConfigCatalog(open && configurable);
    const contextAction = useMessageContextAction({conversationId, messageId: msgId});
    const busy = saving || Boolean(contextAction.pending);
    const forgotten = Boolean(msg?.contextState?.forgotten);
    const compacted = Boolean(msg?.contextState?.compactions?.length);
    const contextChange = async action => {
        if (busy) return;
        if (await contextAction.run(action)) changeOpen(false);
    };
    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);
    useEffect(() => () => onOpenChange?.(false), [onOpenChange]);
    const changeOpen = (next) => {
        setOpen(next);
        onOpenChange?.(next || compactionOpen);
        if (next) setSaveError('');
    };
    const save = async (definition) => {
        if (!freeze.canMutate() || !configurable || inFlight.current || contextAction.pending) return;
        const previous = typeof msg?.messageConfig?.[definition.key] === 'boolean' ? msg.messageConfig[definition.key] : definition.default !== false;
        const requestIdentity = identity;
        inFlight.current = true;
        setSaving(true);
        setSaveError('');
        try {
            const response = await apiClient.patch(`${apiEndpoint.CHAT_MESSAGES_ENDPOINT}/${encodeURIComponent(msgId)}/config`, {
                conversationId,
                [definition.key]: !previous,
            });
            if (response?.messageId !== msgId || typeof response?.messageConfig?.[definition.key] !== 'boolean') throw new Error(t('messageConfig.invalidResponse'));
            if (!mounted.current || currentIdentity.current !== requestIdentity) return;
            emitEvent({event: 'message.updated', payload: response, conversationId, localOnly: true});
            changeOpen(false);
            toast.success(t(response.messageConfig.compressible === false ? 'messageConfig.savedProtected' : 'messageConfig.savedCompressible'), {
                description: t(response.restoredArtifactIds?.length ? 'messageConfig.restoredHint' : 'messageConfig.nextTurnHint'),
            });
        } catch (cause) {
            if (mounted.current && currentIdentity.current === requestIdentity) setSaveError(cause?.message || t('unknown_error'));
        } finally {
            inFlight.current = false;
            if (mounted.current && currentIdentity.current === requestIdentity) setSaving(false);
        }
    };

    if (!configurable && !overflowActions.length) return null;
    return (
        <><DropdownMenu open={open} onOpenChange={changeOpen}>
            <DropdownMenuTrigger asChild>
                <button type="button" disabled={busy || freeze.blocked} className="shrink-0 cursor-pointer rounded-sm p-1.5 transition-colors hover:bg-gray-200 disabled:cursor-wait" aria-label={t('more')} title={t('more')} onClick={event => event.stopPropagation()}>
                    {busy ? <Loader2 size={16} className="animate-spin text-gray-600"/> : <MoreHorizontal size={16} className="text-gray-600 hover:text-gray-800"/>}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" sideOffset={6} collisionPadding={12} className="max-h-[min(75dvh,var(--radix-dropdown-menu-content-available-height))] w-64 max-w-[calc(100vw-1.5rem)] overflow-y-auto" data-message-settings="true" onClick={event => event.stopPropagation()} onPointerDown={event => event.stopPropagation()}
                onCloseAutoFocus={event => {if (compactionOpen) event.preventDefault();}}>
                {overflowActions.map(action => (
                    <DropdownMenuItem key={action.id} disabled={busy || action.disabled} className={action.id === 'delete' ? 'text-destructive' : undefined}
                        onSelect={() => {changeOpen(false); action.run();}}>
                        <action.Icon className="size-4"/><span>{action.label}</span>
                    </DropdownMenuItem>
                ))}
                {configurable && <>
                {!!overflowActions.length && <DropdownMenuSeparator/>}
                <DropdownMenuLabel>{t('messageConfig.title')}</DropdownMenuLabel>
                <DropdownMenuSeparator/>
                {loading && <div role="status" className="flex items-center gap-2 px-2 py-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin"/>{t('loading')}</div>}
                {error && <>
                    <p role="alert" className="break-words px-2 py-2 text-xs text-destructive">{t('messageConfig.catalogError')} {error}</p>
                    <DropdownMenuItem onSelect={event => { event.preventDefault(); retry(); }}>{t('retry')}</DropdownMenuItem>
                </>}
                {!loading && !error && items?.map((definition) => {
                    const enabled = typeof msg?.messageConfig?.[definition.key] === 'boolean' ? msg.messageConfig[definition.key] : definition.default !== false;
                    return (
                            <DropdownMenuItem key={definition.key} disabled={busy || freeze.blocked} onSelect={event => { event.preventDefault(); void save(definition); }}>
                            {enabled ? <ShieldCheck className="h-4 w-4"/> : <ShieldOff className="h-4 w-4"/>}
                            <span>{enabled ? definition.disableLabel || definition.label : definition.enableLabel || definition.label}</span>
                        </DropdownMenuItem>
                    );
                })}
                {!loading && !error && items?.length === 0 && <p className="px-2 py-2 text-xs text-muted-foreground">{t('messageConfig.empty')}</p>}
                <DropdownMenuSeparator/>
                <DropdownMenuItem disabled={busy || freeze.blocked || forgotten || compacted || msg?.messageConfig?.compressible === false}
                    onSelect={event => {
                        event.preventDefault();
                        changeOpen(false);
                        setCompactionOpen(true);
                        onOpenChange?.(true);
                    }}>
                    {contextAction.pending === 'compress' ? <Loader2 className="h-4 w-4 animate-spin"/> : <Minimize2 className="h-4 w-4"/>}
                    <span>{t(contextAction.pending === 'compress' ? 'messageContext.compressing' : 'messageContext.compress')}</span>
                </DropdownMenuItem>
                <DropdownMenuItem disabled={busy || freeze.blocked} onSelect={event => { event.preventDefault(); void contextChange(forgotten ? 'restore' : 'forget'); }}>
                    {forgotten ? <Undo2 className="h-4 w-4"/> : <EyeOff className="h-4 w-4"/>}
                    <span>{t(forgotten ? 'messageContext.unforget' : 'messageContext.forget')}</span>
                </DropdownMenuItem>
                {compacted && !forgotten && <DropdownMenuItem disabled={busy || freeze.blocked} onSelect={event => { event.preventDefault(); void contextChange('restore'); }}>
                    <Undo2 className="h-4 w-4"/><span>{t('messageContext.restore')}</span>
                </DropdownMenuItem>}
                <p className="px-2 py-1.5 text-xs leading-relaxed text-muted-foreground">{t('messageContext.hint')}</p>
                {contextAction.error && <p role="alert" className="break-words px-2 py-2 text-xs text-destructive">{contextAction.error}</p>}
                {saveError && <p role="alert" className="break-words px-2 py-2 text-xs text-destructive">{saveError}</p>}
                </>}
            </DropdownMenuContent>
        </DropdownMenu>
        <MessageCompactionDialog open={compactionOpen} pending={contextAction.pending} error={contextAction.error} blocked={freeze.blocked}
            conversationId={conversationId} jobId={contextAction.jobId}
            onOpenChange={next => {setCompactionOpen(next); onOpenChange?.(open || next);}}
            onSubmit={async options => {
                if (await contextAction.run('compress', options)) {
                    setCompactionOpen(false);
                    onOpenChange?.(false);
                }
            }}/>
        </>
    );
}
