import { widgetNotificationChannel } from './widgetNotificationPolicy.js';
import {
    isNotificationConversationOpen,
    requestSystemNotificationPermission,
    updateNotificationPresence,
    hasForegroundNotificationTab,
    systemNotificationState,
    removeNotificationPresence,
    showWidgetSystemNotification,
} from './systemNotifications.js';
import NotificationCenter from './NotificationCenter.jsx';
import TaskCenter from '@/features/tasks/TaskCenter.jsx';
import CompactionRunHost from '@/features/chat/context/CompactionRunHost.jsx';
import { useTaskStore } from '@/features/tasks/useTaskStore.js';
import { emitEvent } from '@/context/useEventStore.jsx';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import apiClient, { isAuthRedirectError } from '@/lib/apiClient.js';
import { backendAccountKey, loadBootstrapResource } from '@/runtime/backend/bootstrapRequests.js';
import { apiEndpoint } from '@/config.js';
import { onEvent } from '@/context/useEventStore.jsx';
import { useIsMobile } from '@/lib/tools.jsx';
import NotificationToast from './NotificationToast.jsx';
import { getNotificationRenderer, registerNotificationRenderer } from './notificationRegistry.js';
import { useNotificationStore } from './useNotificationStore.js';

registerNotificationRenderer('tool.approval.required', NotificationToast);
registerNotificationRenderer('task.finished', NotificationToast);
registerNotificationRenderer('widget.available', NotificationToast);

const EMPTY_NOTIFICATIONS = Object.freeze({});
const toastIdFor = (notificationId, mobile) => `notification:${notificationId}:${mobile ? 'mobile' : 'desktop'}`;

const toastIdsFor = (notificationId) => [toastIdFor(notificationId, false), toastIdFor(notificationId, true)];

const notificationTimestamp = (notification) =>
    Number(
        notification?.updatedAtTimestamp ||
            notification?.createdAtTimestamp ||
            (notification?.updatedAt ? Date.parse(notification.updatedAt) / 1000 : 0) ||
            (notification?.createdAt ? Date.parse(notification.createdAt) / 1000 : 0) ||
            0,
    );

const NotificationHost = ({ currentConversationId, isConversationVisible = true, isTaskPageVisible = false, onOpenConversation }) => {
    const ownerKey = backendAccountKey();
    const taskCenterOpen = useTaskStore((state) => state.open);
    const types = useNotificationStore((state) => state.types);
    const notificationsMap = useNotificationStore((state) => state.ownerKey === ownerKey ? state.notifications : EMPTY_NOTIFICATIONS);
    const subscriptions = useNotificationStore((state) => state.subscriptions);
    const setTypes = useNotificationStore((state) => state.setTypes);
    const replaceNotifications = useNotificationStore((state) => state.replaceNotifications);
    const mergeNotifications = useNotificationStore((state) => state.mergeNotifications);
    const upsertNotification = useNotificationStore((state) => state.upsertNotification);
    const resolveNotification = useNotificationStore((state) => state.resolveNotification);
    const removeNotification = useNotificationStore((state) => state.removeNotification);
    const reloadSubscriptions = useNotificationStore((state) => state.reloadSubscriptions);
    const isMobile = useIsMobile();
    const [presenceRevision, setPresenceRevision] = useState(0);
    const previousPresenceRef = useRef('');
    const [focused, setFocused] = useState(() => document.hasFocus());
    const [visibilityState, setVisibilityState] = useState(() => document.visibilityState);

    useEffect(() => {
        void requestSystemNotificationPermission({ automatic: true });
    }, []);
    useEffect(() => {
        const update = () => {
            const focus = document.hasFocus();
            setFocused(focus);
            updateNotificationPresence({
                visible: document.visibilityState === 'visible',
                focused: focus,
                conversationId: currentConversationId,
                conversationVisible: isConversationVisible && isNotificationConversationOpen(currentConversationId),
            });
            const key = JSON.stringify([focus, document.visibilityState, hasForegroundNotificationTab(), systemNotificationState()]);
            if (previousPresenceRef.current !== key) {
                previousPresenceRef.current = key;
                setPresenceRevision((revision) => revision + 1);
            }
        };
        update();
        const timer = setInterval(update, 2000);
        window.addEventListener('focus', update);
        window.addEventListener('blur', update);
        window.addEventListener('system-notification-settings-changed', update);
        document.addEventListener('visibilitychange', update);
        return () => {
            clearInterval(timer);
            window.removeEventListener('focus', update);
            window.removeEventListener('blur', update);
            window.removeEventListener('system-notification-settings-changed', update);
            document.removeEventListener('visibilitychange', update);
            removeNotificationPresence();
        };
    }, [currentConversationId, isConversationVisible]);

    const shownRef = useRef(new Map());
    const shownContentRef = useRef(new Map());
    const hiddenRevisionRef = useRef(new Map());
    const backgroundRevisionRef = useRef(new Map());
    const hiddenSinceRef = useRef(document.hidden ? Date.now() / 1000 : null);
    const hiddenBaselineRef = useRef(new Map());
    const baseTitleRef = useRef(document.title.replace(/^\(\d+\)\s*/, ''));
    const syncPromiseRef = useRef(null);
    useEffect(() => { useNotificationStore.getState().bindOwner(ownerKey); }, [ownerKey]);

    const notifications = useMemo(() => Object.values(notificationsMap), [notificationsMap]);

    const isToastEnabled = useCallback(
        (notification) => {
            const explicit = subscriptions[notification.typeId]?.toast;
            if (typeof explicit === 'boolean') return explicit;
            const spec = types.find((item) => item.typeId === notification.typeId);
            return spec?.defaultSubscribed !== false;
        },
        [subscriptions, types],
    );

    const hideToast = useCallback((notificationId) => {
        toastIdsFor(notificationId).forEach((toastId) => toast.dismiss(toastId));
        shownRef.current.delete(notificationId);
        shownContentRef.current.delete(notificationId);
    }, []);

    const dismissToast = useCallback(
        (notificationId, revision = null) => {
            hideToast(notificationId);
            backgroundRevisionRef.current.delete(notificationId);
            if (revision !== null) hiddenRevisionRef.current.set(notificationId, Number(revision || 0));
        },
        [hideToast],
    );

    const markRead = useCallback(
        async (notification) => {
            try {
                const result = await apiClient.post(`/notification/${encodeURIComponent(notification.id)}/close`);
                resolveNotification(result.id, result.revision);
                dismissToast(notification.id, notification.revision);
            } catch (error) {
                toast.error(error.message);
            }
        },
        [dismissToast, resolveNotification],
    );

    const rememberBackgroundNotifications = useCallback((items, since = null, baseline = null) => {
        for (const notification of items || []) {
            if (!notification?.id) continue;
            const arrivedWhileHidden = document.visibilityState !== 'visible';
            const changedSinceHidden = since !== null && notificationTimestamp(notification) >= Number(since || 0);
            const baselineRevision = Number(baseline?.get(notification.id) || 0);
            const changedSinceBaseline =
                baseline instanceof Map && Number(notification.revision || 0) > baselineRevision;
            if (arrivedWhileHidden || changedSinceHidden || changedSinceBaseline) {
                backgroundRevisionRef.current.set(notification.id, Number(notification.revision || 0));
            }
        }
    }, []);

    const syncPendingNotifications = useCallback(
        ({ backgroundSince = null, backgroundBaseline = null } = {}) => {
            if (syncPromiseRef.current) {
                return syncPromiseRef.current.then((items) => {
                    rememberBackgroundNotifications(items, backgroundSince, backgroundBaseline);
                    return items;
                });
            }
            const promise = apiClient
                .get(apiEndpoint.NOTIFICATION_PENDING_ENDPOINT)
                .then((response) => {
                    const items = response?.notifications || [];
                    rememberBackgroundNotifications(items, backgroundSince, backgroundBaseline);
                    // Initial/reconnect HTTP snapshots can race with a newer websocket upsert.
                    // Merge here; authoritative Notification-Sync broadcasts still replace.
                    mergeNotifications(items);
                    return items;
                })
                .finally(() => {
                    if (syncPromiseRef.current === promise) syncPromiseRef.current = null;
                });
            syncPromiseRef.current = promise;
            return promise;
        },
        [mergeNotifications, rememberBackgroundNotifications],
    );

    const openNotification = useCallback(
        (notification) => {
            const taskAction = (notification.actions || []).find((item) => item.type === 'open-tasks');
            if (taskAction) {
                emitEvent({ event: 'task.center.open', payload: { taskId: taskAction.taskId }, localOnly: true });
                void apiClient
                    .post(`${apiEndpoint.TASKS_ENDPOINT}/${encodeURIComponent(taskAction.taskId)}/acknowledge`)
                    .catch((error) => console.warn('Failed to acknowledge task notification', error));
                dismissToast(notification.id, notification.revision);
                return;
            }
            const action = (notification.actions || []).find((item) => item.type === 'open-conversation');
            const conversationId = action?.conversationId || notification.source?.conversationId;
            if (conversationId) onOpenConversation?.(conversationId, notification);
            dismissToast(notification.id, notification.revision);
        },
        [dismissToast, onOpenConversation],
    );

    useEffect(() => {
        let active = true;
        Promise.all([
            loadBootstrapResource(apiEndpoint.NOTIFICATION_TYPES_ENDPOINT),
            syncPendingNotifications({ backgroundSince: document.hidden ? hiddenSinceRef.current : null }),
        ])
            .then(([typeResponse]) => {
                if (!active) return;
                setTypes(typeResponse?.types || []);
            })
            .catch((error) => {
                if (!isAuthRedirectError(error)) {
                    console.warn('Failed to initialize notifications:', error);
                }
            });
        return () => {
            active = false;
        };
    }, [setTypes, syncPendingNotifications]);

    useEffect(() => {
        const unsubscribe = onEvent({ event: 'notification.*', keepAlive: true }).then(({ event, payload }) => {
            switch (event) {
                case 'notification.upsert':
                    rememberBackgroundNotifications([payload.notification], hiddenSinceRef.current);
                    upsertNotification(payload.notification);
                    break;
                case 'notification.resolve':
                    hiddenRevisionRef.current.delete(payload.notificationId);
                    backgroundRevisionRef.current.delete(payload.notificationId);
                    hideToast(payload.notificationId);
                    resolveNotification(payload.notificationId, payload.revision);
                    break;
                case 'notification.remove':
                    hiddenRevisionRef.current.delete(payload.notificationId);
                    backgroundRevisionRef.current.delete(payload.notificationId);
                    hideToast(payload.notificationId);
                    removeNotification(payload.notificationId, payload.revision);
                    break;
                case 'notification.sync': {
                    const items = payload.notifications || [];
                    rememberBackgroundNotifications(items, hiddenSinceRef.current);
                    replaceNotifications(items);
                    break;
                }
                default:
                    break;
            }
        });
        return () => unsubscribe();
    }, [
        hideToast,
        rememberBackgroundNotifications,
        removeNotification,
        replaceNotifications,
        resolveNotification,
        upsertNotification,
    ]);

    useEffect(() => {
        const unsubscribe = onEvent({ event: 'transport.connected' }).then(() => {
            syncPendingNotifications({ backgroundSince: hiddenSinceRef.current }).catch((error) => {
                console.warn('Failed to reconcile notifications after websocket reconnect:', error);
            });
        });
        return () => unsubscribe();
    }, [syncPendingNotifications]);

    useEffect(() => {
        const handleChange = (event) => {
            if (event.key?.includes('widgetNotificationTabPresence:')) return;
            reloadSubscriptions();
        };
        window.addEventListener('notification-subscriptions-changed', handleChange);
        window.addEventListener('chat-local-setting-change', handleChange);
        window.addEventListener('storage', handleChange);
        return () => {
            window.removeEventListener('notification-subscriptions-changed', handleChange);
            window.removeEventListener('chat-local-setting-change', handleChange);
            window.removeEventListener('storage', handleChange);
        };
    }, [reloadSubscriptions]);

    useEffect(() => {
        const handleVisibility = () => {
            const nextState = document.visibilityState;
            setVisibilityState(nextState);
            if (nextState !== 'visible') {
                hiddenSinceRef.current = Date.now() / 1000;
                hiddenBaselineRef.current = new Map(
                    Object.values(useNotificationStore.getState().notifications)
                        .filter((item) => item?.id)
                        .map((item) => [item.id, Number(item.revision || 0)]),
                );
                return;
            }

            const backgroundSince = hiddenSinceRef.current;
            const backgroundBaseline = hiddenBaselineRef.current;
            hiddenSinceRef.current = null;
            hiddenBaselineRef.current = new Map();
            reloadSubscriptions();
            syncPendingNotifications({ backgroundSince, backgroundBaseline }).catch((error) => {
                console.warn('Failed to reconcile notifications after returning to foreground:', error);
            });
        };
        const handleFocus = () => {
            if (document.visibilityState !== 'visible') return;
            syncPendingNotifications().catch((error) => {
                console.warn('Failed to reconcile notifications on focus:', error);
            });
        };
        document.addEventListener('visibilitychange', handleVisibility);
        window.addEventListener('focus', handleFocus);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibility);
            window.removeEventListener('focus', handleFocus);
        };
    }, [reloadSubscriptions, syncPendingNotifications]);

    useEffect(() => {
        const liveIds = new Set(notifications.map((item) => item.id));
        for (const shownId of [...shownRef.current.keys()]) {
            if (!liveIds.has(shownId)) hideToast(shownId);
        }

        for (const notification of notifications) {
            const revision = Number(notification.revision || 0);
            const hiddenRevision = hiddenRevisionRef.current.get(notification.id);
            if (hiddenRevision !== undefined && hiddenRevision >= revision) {
                hideToast(notification.id);
                continue;
            }

            if (
                notification.typeId === 'task.finished' &&
                notification.level !== 'error' &&
                (isTaskPageVisible || taskCenterOpen) &&
                visibilityState === 'visible'
            ) {
                // The result is already visible in the task view. Keep the
                // record, but do not replay this revision after navigating away.
                hiddenRevisionRef.current.set(notification.id, revision);
                hideToast(notification.id);
                continue;
            }

            if (notification.typeId === 'widget.available') {
                const channel = widgetNotificationChannel({
                    visible: visibilityState === 'visible',
                    focused,
                    currentConversationId,
                    targetConversationId: notification.source?.conversationId,
                    conversationVisible: isConversationVisible && isNotificationConversationOpen(currentConversationId),
                });
                if (!isToastEnabled(notification)) {
                    hideToast(notification.id);
                    continue;
                }
                if (channel === 'none') {
                    hiddenRevisionRef.current.set(notification.id, revision);
                    hideToast(notification.id);
                    continue;
                }
                if (channel === 'system') {
                    hideToast(notification.id);
                    void showWidgetSystemNotification(notification, openNotification);
                    continue;
                }
            }

            const backgroundRevision = Number(backgroundRevisionRef.current.get(notification.id) || 0);
            const needsBackgroundAttention = backgroundRevision >= revision;
            const sourceConversationId = notification.source?.conversationId;
            const isCurrentVisibleConversation =
                notification.typeId !== 'widget.available' &&
                isConversationVisible &&
                sourceConversationId &&
                sourceConversationId === currentConversationId &&
                visibilityState === 'visible' &&
                !needsBackgroundAttention;
            if (!isToastEnabled(notification) || isCurrentVisibleConversation) {
                hideToast(notification.id);
                continue;
            }

            const mobile = Boolean(isMobile);
            const mode = mobile ? 'mobile' : 'desktop';
            const previousMode = shownRef.current.get(notification.id);
            if (previousMode && previousMode !== mode) hideToast(notification.id);

            const Renderer = getNotificationRenderer(notification.typeId) || NotificationToast;
            const previousContent = shownContentRef.current.get(notification.id);
            if (shownRef.current.get(notification.id) === mode && previousContent?.notification === notification
                && previousContent.Renderer === Renderer && previousContent.onOpen === openNotification
                && previousContent.onRead === markRead) continue;
            shownContentRef.current.set(notification.id, {notification, Renderer, onOpen: openNotification, onRead: markRead});
            shownRef.current.set(notification.id, mode);
            toast.custom(
                () => (
                    <Renderer
                        notification={notification}
                        mobile={mobile}
                        onOpen={() => openNotification(notification)}
                        onDismiss={() => void markRead(notification)}
                    />
                ),
                {
                    id: toastIdFor(notification.id, mobile),
                    duration: Infinity,
                    toasterId: mobile ? 'notifications-mobile' : 'notifications-desktop',
                    position: mobile ? 'top-center' : 'bottom-right',
                },
            );
        }
    }, [
        currentConversationId,
        focused,
        presenceRevision,
        dismissToast,
        markRead,
        hideToast,
        isConversationVisible,
        isTaskPageVisible,
        taskCenterOpen,
        isMobile,
        isToastEnabled,
        notifications,
        openNotification,
        subscriptions,
        visibilityState,
    ]);

    useEffect(() => {
        const baseTitle = baseTitleRef.current;
        const attentionCount = notifications.filter(isToastEnabled).length;
        if (visibilityState !== 'visible' && attentionCount > 0) {
            document.title = `(${attentionCount}) ${baseTitle}`;
        } else {
            document.title = baseTitle;
        }

        try {
            if (attentionCount > 0 && typeof navigator.setAppBadge === 'function') {
                Promise.resolve(navigator.setAppBadge(attentionCount)).catch(() => {});
            } else if (typeof navigator.clearAppBadge === 'function') {
                Promise.resolve(navigator.clearAppBadge()).catch(() => {});
            }
        } catch (error) {
            console.debug('App badge is unavailable:', error);
        }

        return () => {
            if (visibilityState === 'visible') document.title = baseTitle;
        };
    }, [isToastEnabled, notifications, visibilityState]);

    useEffect(
        () => () => {
            document.title = baseTitleRef.current;
            if (typeof navigator.clearAppBadge === 'function') {
                Promise.resolve(navigator.clearAppBadge()).catch(() => {});
            }
        },
        [],
    );

    return (
        <>
            <TaskCenter />
            <CompactionRunHost />
            <NotificationCenter onOpenNotification={openNotification} />
        </>
    );
};

export default NotificationHost;
