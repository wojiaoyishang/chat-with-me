import React, {memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {motion as Motion} from 'framer-motion';
import {LoaderCircle, X} from 'lucide-react';
import DynamicSettings from '@/components/setting/DynamicSettings.jsx';

const DEFAULT_DESKTOP_WIDTH = 360;
const MIN_DESKTOP_WIDTH = 256;
const MAX_DESKTOP_WIDTH = 720;
const MIN_CHAT_CONTENT_WIDTH = 420;
const SIDEBAR_WIDTH_STORAGE_KEY = 'chat-with-me:conversation-settings-sidebar-width';

function loadStoredDesktopWidth() {
    if (typeof window === 'undefined') return DEFAULT_DESKTOP_WIDTH;

    try {
        const storedValue = Number(window.localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY));
        return Number.isFinite(storedValue) && storedValue >= MIN_DESKTOP_WIDTH
            ? storedValue
            : DEFAULT_DESKTOP_WIDTH;
    } catch {
        return DEFAULT_DESKTOP_WIDTH;
    }
}

function storeDesktopWidth(width) {
    try {
        window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(Math.round(width)));
    } catch {
        // Browsers may deny localStorage in restricted/private contexts; resizing still works for this session.
    }
}

function SettingsApplyBar({writer, onApply}) {
    const {count, applying, failed} = React.useSyncExternalStore(writer.subscribe, writer.snapshot);
    if (!count && !applying) return null;
    return (
        <div className="cwm-settings-reveal relative shrink-0 border-t bg-background px-4 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgb(0_0_0/0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span role="status" className={`text-sm font-medium ${failed ? 'text-destructive' : ''}`}>
                    {applying ? '正在应用…' : failed ? '保存失败，请重试' : `${count} 项待应用`}
                </span>
                <div className="ml-auto flex items-center gap-1">
                    {!failed && !applying && <button type="button" className="rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted"
                        onClick={() => writer.discard()}>撤销</button>}
                    <button type="button" disabled={applying} onClick={onApply}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60">
                        {applying && <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />}
                        应用
                    </button>
                </div>
            </div>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">从下一次模型请求起生效，不打断当前输出。</p>
        </div>
    );
}

const RightSidebar = memo(({
                               isOpen,
                               onClose,
                               advancedSettings,
                               initialSettingValues,
                               settingsInstanceKey,
                               conversationId,
                               onSettingChange,
                               onApply,
                               writer,
                               validationRef,
                               t,
                               containerRef,
                               isWindowMode,
                               title,
                               children,
                           }) => {
    const [lockedMode, setLockedMode] = useState(null);
    const [desktopWidth, setDesktopWidth] = useState(loadStoredDesktopWidth);
    const [isResizing, setIsResizing] = useState(false);
    const sidebarRef = useRef(null);
    const resizeStateRef = useRef(null);
    const dynamicSettingsKey = useMemo(() => {
        const names = Array.isArray(advancedSettings)
            ? advancedSettings.map((item) => item?.name || item?.text || item?.type || '').join('|')
            : '';

        return `${settingsInstanceKey ?? 'conversationless'}:${names}`;
    }, [advancedSettings, settingsInstanceKey]);

    // On an initially open panel, the parent's host ref is assigned after
    // descendant layout effects. Measure once both ends have mounted.
    useEffect(() => {
        const container = containerRef?.current;
        if (!container) return;

        const BREAKPOINT = 920;
        if (isOpen && lockedMode === null) {
            const isDesktop = container.clientWidth > BREAKPOINT;
            setLockedMode(isDesktop);
        } else if (!isOpen && lockedMode !== null) {
            const timer = setTimeout(() => {
                setLockedMode(null);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen, containerRef, lockedMode]);

    const getMaxDesktopWidth = useCallback(() => {
        const fallbackWidth = typeof window === 'undefined'
            ? MIN_DESKTOP_WIDTH + MIN_CHAT_CONTENT_WIDTH
            : window.innerWidth;
        const containerWidth = containerRef?.current?.clientWidth || fallbackWidth;
        return Math.max(
            MIN_DESKTOP_WIDTH,
            Math.min(MAX_DESKTOP_WIDTH, containerWidth - MIN_CHAT_CONTENT_WIDTH)
        );
    }, [containerRef]);

    const clampDesktopWidth = useCallback((width) => (
        Math.min(getMaxDesktopWidth(), Math.max(MIN_DESKTOP_WIDTH, width))
    ), [getMaxDesktopWidth]);

    useLayoutEffect(() => {
        if (!lockedMode) return;

        const container = containerRef?.current;
        const syncWidth = () => {
            setDesktopWidth((currentWidth) => clampDesktopWidth(currentWidth));
        };

        syncWidth();
        const resizeObserver = container && typeof ResizeObserver !== 'undefined'
            ? new ResizeObserver(syncWidth)
            : null;
        resizeObserver?.observe(container);
        window.addEventListener('resize', syncWidth);

        return () => {
            resizeObserver?.disconnect();
            window.removeEventListener('resize', syncWidth);
        };
    }, [clampDesktopWidth, containerRef, lockedMode]);

    const handleResizePointerDown = useCallback((event) => {
        if (!isOpen || lockedMode !== true || event.button !== 0) return;

        event.preventDefault();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        resizeStateRef.current = {
            startX: event.clientX,
            startWidth: desktopWidth,
        };
        setIsResizing(true);
    }, [desktopWidth, isOpen, lockedMode]);

    const handleResizeKeyDown = useCallback((event) => {
        if (!isOpen || lockedMode !== true || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;

        event.preventDefault();
        const step = event.shiftKey ? 32 : 16;
        const direction = event.key === 'ArrowLeft' ? 1 : -1;
        setDesktopWidth((currentWidth) => {
            const nextWidth = clampDesktopWidth(currentWidth + direction * step);
            storeDesktopWidth(nextWidth);
            return nextWidth;
        });
    }, [clampDesktopWidth, isOpen, lockedMode]);

    useEffect(() => {
        if (!isResizing) return undefined;

        const previousCursor = document.body.style.cursor;
        const previousUserSelect = document.body.style.userSelect;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';

        const handlePointerMove = (event) => {
            const resizeState = resizeStateRef.current;
            if (!resizeState) return;

            const nextWidth = resizeState.startWidth + resizeState.startX - event.clientX;
            setDesktopWidth(clampDesktopWidth(nextWidth));
        };

        const stopResizing = () => {
            resizeStateRef.current = null;
            setIsResizing(false);
            setDesktopWidth((currentWidth) => {
                const nextWidth = clampDesktopWidth(currentWidth);
                storeDesktopWidth(nextWidth);
                return nextWidth;
            });
        };

        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('pointerup', stopResizing, {once: true});
        window.addEventListener('pointercancel', stopResizing, {once: true});

        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', stopResizing);
            window.removeEventListener('pointercancel', stopResizing);
            document.body.style.cursor = previousCursor;
            document.body.style.userSelect = previousUserSelect;
        };
    }, [clampDesktopWidth, isResizing]);

    const sidebarContent = useCallback(() => {
        if (children !== undefined) return children;
        const hasDynamicSettings = Array.isArray(advancedSettings) && advancedSettings.length > 0;
        return (
            <div className="min-w-0 pb-4">
                {hasDynamicSettings ? (
                    <div className="min-w-0">
                        <DynamicSettings
                            key={dynamicSettingsKey}
                            config={advancedSettings}
                            initialValues={initialSettingValues}
                            onChange={onSettingChange ?? null}
                            validationRef={validationRef}
                            collapsibleHeadings
                            runtimeContext={{surface: 'conversation', conversationId}}
                        />
                    </div>
                ) : (
                    <div className="p-4 text-gray-400 text-sm flex items-center justify-center">
                        {t('no_settings')}
                    </div>
                )}
            </div>
        );
    }, [advancedSettings, dynamicSettingsKey, initialSettingValues, conversationId, onSettingChange, t, children, validationRef]);

    if (lockedMode === null) return null;
    const panel = <>
        <div className="flex min-w-0 items-start justify-between gap-3 border-b border-border/60 px-4 py-4 shrink-0">
            <span className="min-w-0 break-words text-sm font-medium leading-6 text-gray-700">
                {title || t('advanced_conversation_settings')}
            </span>
            <button
                onClick={onClose}
                className="shrink-0 p-1 rounded hover:bg-gray-100 cursor-pointer transition-colors"
                aria-label={t('close')}
            >
                <X className="h-4 w-4 text-gray-500"/>
            </button>
        </div>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 pb-6 pt-2">
            {sidebarContent()}
        </div>
        {children === undefined && writer && <SettingsApplyBar writer={writer} onApply={onApply} />}
    </>;

    if (lockedMode) {
        return (
            <Motion.div
                ref={sidebarRef}
                initial={{width: 0}}
                animate={{width: isOpen ? desktopWidth : 0}}
                transition={{duration: isResizing ? 0 : 0.3, ease: 'easeInOut'}}
                className="relative h-full bg-white border-l overflow-hidden flex-shrink-0"
            >
                <div
                    role="separator"
                    aria-orientation="vertical"
                    aria-valuemin={MIN_DESKTOP_WIDTH}
                    aria-valuemax={getMaxDesktopWidth()}
                    aria-valuenow={Math.round(desktopWidth)}
                    tabIndex={0}
                    onPointerDown={handleResizePointerDown}
                    onKeyDown={handleResizeKeyDown}
                    className="group absolute inset-y-0 left-0 z-20 w-3 cursor-col-resize touch-none outline-none"
                    aria-label="调整会话设置宽度"
                    title="拖动调整会话设置宽度"
                >
                    <span className="absolute inset-y-0 left-0 w-px bg-transparent transition-colors group-hover:bg-blue-400 group-focus-visible:bg-blue-400 group-active:bg-blue-500"/>
                </div>
                <div className="min-h-0 min-w-0 h-full flex flex-col" style={{width: desktopWidth}}>
                    {panel}
                </div>
            </Motion.div>
        );
    }

    return (
        <>
            {isOpen && (
                <Motion.div
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    exit={{opacity: 0}}
                    transition={{duration: 0.2}}
                    className={isWindowMode
                        ? 'absolute inset-0 bg-black/20 z-[9998]'
                        : 'fixed inset-0 bg-black/20 z-40'
                    }
                    onClick={onClose}
                />
            )}
            <Motion.div
                ref={sidebarRef}
                initial={{x: '100%'}}
                animate={{x: isOpen ? 0 : '100%'}}
                transition={{duration: 0.3, ease: 'easeInOut'}}
                className={isWindowMode
                    ? 'absolute top-0 right-0 min-h-0 min-w-0 h-full w-full max-w-sm bg-white shadow-xl z-[9999] flex flex-col'
                    : 'fixed top-0 right-0 min-h-0 min-w-0 h-full w-full max-w-sm bg-white shadow-xl z-50 flex flex-col'
                }
            >
                {panel}
            </Motion.div>
        </>
    );
});

RightSidebar.displayName = 'RightSidebar';

export default RightSidebar;
