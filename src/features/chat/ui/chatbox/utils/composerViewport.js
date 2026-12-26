// The software keyboard may resize the visual viewport without changing 100dvh.
// Resize only the active chat column; dialogs and neighbouring documents stay put.
export function watchComposerViewport(textarea, setAvailableHeight) {
    const chat = textarea.closest('[data-chat-page-root]');
    const composer = textarea.closest('[data-chat-composer]');
    if (!chat || !composer) return;
    const viewport = window.visualViewport;
    const initialMax = chat.style.maxHeight;
    let frame = null;
    const fit = () => {
        frame = null;
        if (document.activeElement !== textarea) {
            chat.style.maxHeight = initialMax;
            setAvailableHeight(Infinity);
            return;
        }
        const top = chat.getBoundingClientRect().top;
        const height = viewport?.height || window.innerHeight;
        const bottom = height + (viewport?.offsetTop || 0);
        const room = Math.floor(bottom - top);
        if (room <= 0) return;
        const controls = composer.getBoundingClientRect().height - textarea.getBoundingClientRect().height;
        const header = chat.querySelector('header')?.getBoundingClientRect().height || 0;
        chat.style.maxHeight = `${room}px`;
        // Preserve the edit banner, attachment strip and send controls even when
        // the edited message is much taller than the newly visible viewport.
        setAvailableHeight(Math.floor(Math.min(height / 2, Math.min(height, room) - controls - header)));
    };
    const schedule = () => { if (frame === null) frame = requestAnimationFrame(fit); };
    const events = [[textarea, 'focus'], [textarea, 'blur'], [window, 'resize'],
        [viewport, 'resize'], [viewport, 'scroll']];
    for (const [target, name] of events) target?.addEventListener(name, schedule);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
        if (document.activeElement === textarea) schedule();
    }) : null;
    observer?.observe(composer);
    if (document.activeElement === textarea) fit();
    return () => {
        if (frame !== null) cancelAnimationFrame(frame);
        for (const [target, name] of events) target?.removeEventListener(name, schedule);
        observer?.disconnect();
        chat.style.maxHeight = initialMax;
        setAvailableHeight(Infinity);
    };
}
