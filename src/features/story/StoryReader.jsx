import { unified } from 'unified';
import remarkParse from 'remark-parse';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    BookOpen,
    Captions,
    ChevronLeft,
    ChevronRight,
    Loader2,
    LockKeyhole,
    Play,
    Settings2,
    Square,
    X,
} from 'lucide-react';
import { Button } from '@/components/ui/button.tsx';
import { Slider } from '@/components/ui/slider';
import { useLocalSetting } from '@/lib/tools.jsx';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover.tsx';
import MarkdownRenderer from '@/components/markdown/MarkdownRenderer.jsx';
import SpeechOverlayHighlighter from '@/features/chat/ui/message/components/SpeechOverlayHighlighter.jsx';
import { resolveResourceUrl } from '@/lib/virtualUrl.js';
import StoryMediaDeck from '@/features/story/media/StoryMediaDeck.jsx';
import StoryVideo from '@/features/story/media/StoryVideo.jsx';
import StoryMediaEditor from '@/features/story/media/StoryMediaEditor.jsx';
import { getStoryPartImages, normalizeVideoTiming, resolveStoryMediaLayout } from '@/features/story/media/storyMediaLayout.js';
import { releaseStoryMedia } from '@/features/story/media/storyMediaLifecycle.js';

function Pictures({ images, gallery = false }) {
    if (!images.length) return null;
    return <div data-story-image-gallery={gallery || undefined}
        className={`grid min-w-0 gap-4 ${gallery && images.length > 1 ? 'sm:grid-cols-2' : 'mx-auto w-full max-w-3xl'}`}>
        {images.map((image, index) => <img key={`${index}:${image.url}`} src={resolveResourceUrl(image.url)}
            alt={image.alt || ''} loading={gallery ? 'lazy' : 'eager'} decoding="async"
            className="block max-h-[64vh] w-full rounded-2xl object-contain shadow-sm" />)}
    </div>;
}

const carouselSpeeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3];

function Carousel({ images, speed, t }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [dragging, setDragging] = useState(false);
    const start = useRef(null);
    const bar = useRef(null);
    const progress = useRef({index: 0, fraction: 0});
    const delay = (images[index].intervalMs ?? 1000) / speed;
    const count = images.length;
    const move = useCallback(step => setIndex(i => (i + step + count) % count), [count]);
    useEffect(() => {
        const line = bar.current;
        if (!line) return;
        const fraction = progress.current.index === index ? progress.current.fraction : 0;
        progress.current = {index, fraction};
        line.style.transform = `scaleX(${fraction})`;
        if (paused || dragging) return;
        const remaining = delay * (1 - fraction);
        const started = performance.now();
        const animation = line.animate?.([{transform: `scaleX(${fraction})`}, {transform: 'scaleX(1)'}],
            {duration: remaining, fill: 'forwards'});
        const timer = setTimeout(() => move(1), remaining);
        return () => {
            clearTimeout(timer);
            progress.current.fraction = Math.min(1, fraction + (performance.now() - started) / delay);
            animation?.cancel();
        };
    }, [index, delay, paused, dragging, move]);
    const control = 'absolute top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/65';
    return <div className="relative mx-auto aspect-[4/3] max-h-[64vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-amber-100 touch-pan-y select-none" data-story-carousel
        onPointerDown={event => {
            if (count < 2 || event.button !== 0 || event.target.closest('button') || start.current) return;
            event.currentTarget.setPointerCapture?.(event.pointerId);
            start.current = {id: event.pointerId, x: event.clientX, y: event.clientY};
            setDragging(true);
        }}
        onPointerUp={event => {
            const origin = start.current;
            if (!origin || origin.id !== event.pointerId) return;
            start.current = null;
            setDragging(false);
            const dx = event.clientX - origin.x;
            if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(event.clientY - origin.y)) move(dx < 0 ? 1 : -1);
        }}
        onLostPointerCapture={() => { start.current = null; setDragging(false); }}
        onPointerCancel={() => { start.current = null; setDragging(false); }}>
        {images.map((image, i) => <img key={i} draggable={false} src={resolveResourceUrl(image.url)} alt={image.alt || ''}
            aria-hidden={i !== index} className="absolute inset-0 h-full w-full object-contain motion-safe:transition-opacity"
            style={{opacity: i === index ? 1 : 0, transitionDuration: `${Math.min(delay / 2, 400)}ms`}} />)}
        {count > 1 && <>
            <button type="button" className={`${control} left-2`} aria-label={t('story_slide_prev', '上一张')} onClick={() => move(-1)}><ChevronLeft size={20}/></button>
            <button type="button" className={`${control} right-2`} aria-label={t('story_slide_next', '下一张')} onClick={() => move(1)}><ChevronRight size={20}/></button>
            <button type="button" onClick={() => setPaused(value => !value)}
                aria-label={paused ? t('story_slide_resume', '继续轮播') : t('story_slide_pause', '暂停轮播')}
                className="absolute bottom-5 right-3 rounded-full bg-black/60 px-3 py-1 text-sm text-white">
                {paused ? '▶' : 'Ⅱ'} · {index + 1} / {count}
            </button>
            <div className="absolute inset-x-3 bottom-2 flex gap-1" aria-hidden="true">
                {images.map((_, i) => <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-black/30">
                    <div ref={i === index ? bar : null} className="h-full origin-left bg-white" style={{transform: `scaleX(${i < index ? 1 : 0})`}} />
                </div>)}
            </div>
        </>}
    </div>;
}

const paragraphParser = unified().use(remarkParse);
function IllustratedBody({ content, images }) {
    const blocks = useMemo(() => {
        if (!images.length) return [{text: content, pictures: []}];
        const paragraphs = paragraphParser.parse(content).children.filter(node => node.type === 'paragraph');
        const groups = new Map();
        for (const image of images) {
            const offset = paragraphs[image.paragraph - 1]?.position.end.offset ?? content.length;
            if (!groups.has(offset)) groups.set(offset, []);
            groups.get(offset).push(image);
        }
        let start = 0;
        const result = [];
        for (const end of [...groups.keys()].sort((a,b) => a-b)) {
            result.push({text: content.slice(start, end), pictures: groups.get(end)});
            start = end;
        }
        if (start < content.length) result.push({text: content.slice(start), pictures: []});
        return result;
    }, [content, images]);
    return blocks.map((block, i) => <div key={i}>
        <MarkdownRenderer content={block.text} />
        <Pictures images={block.pictures} />
    </div>);
}

const FONT_SCALES = { small: 0.88, compact: 0.95, normal: 1, large: 1.15, extraLarge: 1.32 };
const FONT_LABELS = { small: '小', compact: '较小', normal: '标准', large: '较大', extraLarge: '大' };
const FONT_KEY = 'storyReader:fontScale';
export default function StoryReader({
    story,
    open,
    onClose,
    onChangePart,
    onUpdatePartMedia,
    onSpeakPart,
    onStopSpeech,
    speechState,
    subtitlesEnabled = true,
    onSubtitlesToggle,
    t,
}) {
    const [sequence, setSequence] = useState(1);
    const [savedSpeed, setSpeed] = useLocalSetting('storyReader:carouselSpeed', 1);
    const speed = carouselSpeeds.includes(savedSpeed) ? savedSpeed : 1;
    const [savedVideoVolume, setVideoVolume] = useLocalSetting('storyReader:videoVolume', 1);
    const videoVolume = Number.isFinite(Number(savedVideoVolume))
        ? Math.max(0, Math.min(1, Number(savedVideoVolume)))
        : 1;
    const [fontKey, setFontKey] = useState(() => localStorage.getItem(FONT_KEY) || 'normal');
    const [autoPlayActive, setAutoPlayActive] = useState(false);
    const [autoPlayStage, setAutoPlayStage] = useState('idle');
    const [waitingForNext, setWaitingForNext] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [partPickerOpen, setPartPickerOpen] = useState(false);
    const [mediaEditor, setMediaEditor] = useState(null);
    const [videoDone, setVideoDone] = useState(false);
    const [speechDone, setSpeechDone] = useState(false);
    const [videoPlaybackError, setVideoPlaybackError] = useState('');
    const [suppressedVideoAutoplayKey, setSuppressedVideoAutoplayKey] = useState('');
    const [viewportWidth, setViewportWidth] = useState(() =>
        typeof window === 'undefined' ? 1024 : window.innerWidth,
    );
    const [videoMetadata, setVideoMetadata] = useState(null);
    const storyContentRef = useRef(null);
    const storyViewportRef = useRef(null);
    const partPickerRef = useRef(null);
    const wasOpenRef = useRef(false);
    const activeStoryIdRef = useRef(null);
    const videoRef = useRef(null);
    const attachVideo = useCallback(
        (video) => {
            videoRef.current = video;
            // Apply on mount and preference changes without restarting playback.
            if (video) video.volume = videoVolume;
        },
        [videoVolume],
    );
    const activePlaybackKeyRef = useRef('');
    const renderedPartKeyRef = useRef('');
    const currentPartRef = useRef(null);
    const speechCycleRef = useRef({ key: '', started: false, sawActive: false });
    const videoDoneKeyRef = useRef('');
    const speechDoneKeyRef = useRef('');
    const parts = useMemo(() => [...(story?.parts || [])].sort((a, b) => a.sequence - b.sequence), [story?.parts]);

    const partIndex = Math.max(
        0,
        parts.findIndex((part) => part.sequence === sequence),
    );
    const part = parts[partIndex] || parts[0];
    const partKey = part ? `${story?.storyId || 'story'}:${part.partId}` : '';
    renderedPartKeyRef.current = partKey;
    currentPartRef.current = part;
    const speechMessageId = part ? `story:${story?.storyId}:part:${part.partId}` : '';
    const videoSrc = resolveResourceUrl(part?.videoUrl || '');
    // Metadata belongs to a source: switching parts must not briefly reserve
    // the previous video's dimensions, including when its metadata arrives late.
    const videoAspectRatio = videoMetadata?.src === videoSrc ? videoMetadata.aspectRatio : null;
    const videoAutoplay = Boolean(part?.videoUrl) && part?.videoAutoplay !== false;
    const videoMuted = part?.videoMuted !== false;
    const videoLoop = part?.videoLoop === true;
    const videoTiming = normalizeVideoTiming(part?.videoTiming);

    useEffect(() => {
        const viewport = storyViewportRef.current;
        if (!viewport) return;
        return () => {
            // Strict Mode replays effects while the current viewport is still mounted.
            if (!viewport.isConnected) releaseStoryMedia(viewport.querySelectorAll('video, audio, img'));
        };
    }, [open, partKey]);

    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const handleResize = () => setViewportWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const pauseVideo = useCallback((reset = false) => {
        const video = videoRef.current;
        if (!video) return;
        try {
            video.pause();
            if (reset) video.currentTime = 0;
        } catch {
            // The media element may already be detached while the Story surface closes.
        }
    }, []);

    const changeSequence = useCallback((nextSequence) => {
        if (currentPartRef.current?.sequence !== nextSequence) {
            // Release the old downloads before React mounts the next part and
            // its media competes for the same browser connection pool.
            renderedPartKeyRef.current = '';
            activePlaybackKeyRef.current = '';
            onStopSpeech?.();
            const viewport = storyViewportRef.current;
            if (viewport) releaseStoryMedia(viewport.querySelectorAll('video, audio, img'));
        }
        setSequence(nextSequence);
    }, [onStopSpeech]);

    useEffect(() => {
        if (!open || !story?.storyId) {
            if (wasOpenRef.current) onStopSpeech?.();
            wasOpenRef.current = false;
            activeStoryIdRef.current = null;
            setSettingsOpen(false);
            setPartPickerOpen(false);
            setMediaEditor(null);
            setAutoPlayActive(false);
            setAutoPlayStage('idle');
            activePlaybackKeyRef.current = '';
            speechCycleRef.current = { key: '', started: false, sawActive: false };
            videoDoneKeyRef.current = '';
            speechDoneKeyRef.current = '';
            pauseVideo(false);
            return;
        }
        wasOpenRef.current = true;
        if (activeStoryIdRef.current && Number(activeStoryIdRef.current) !== Number(story.storyId)) {
            onStopSpeech?.();
            pauseVideo(false);
        }
        setMediaEditor(null);
        setPartPickerOpen(false);
        activeStoryIdRef.current = story.storyId;
        activePlaybackKeyRef.current = '';
        speechCycleRef.current = { key: '', started: false, sawActive: false };
        videoDoneKeyRef.current = '';
        speechDoneKeyRef.current = '';
        setAutoPlayActive(false);
        setAutoPlayStage('idle');
        const saved = Number(localStorage.getItem(`storyReader:position:${story.storyId}`) || 1);
        setWaitingForNext(false);
        setVideoPlaybackError('');
        setSuppressedVideoAutoplayKey('');
        changeSequence(parts.some((item) => item.sequence === saved) ? saved : parts[0]?.sequence || 1);
    }, [open, story?.storyId, onStopSpeech, pauseVideo, changeSequence]);

    const stopAutoPlay = useCallback(() => {
        const currentPartKey = renderedPartKeyRef.current;
        setAutoPlayActive(false);
        setAutoPlayStage('idle');
        setWaitingForNext(false);
        setVideoDone(false);
        setSpeechDone(false);
        setSuppressedVideoAutoplayKey(currentPartKey);
        activePlaybackKeyRef.current = '';
        speechCycleRef.current = { key: '', started: false, sawActive: false };
        videoDoneKeyRef.current = '';
        speechDoneKeyRef.current = '';
        onStopSpeech?.();
        pauseVideo(false);
    }, [onStopSpeech, pauseVideo]);

    const closeReader = useCallback(() => {
        setAutoPlayActive(false);
        setAutoPlayStage('idle');
        activePlaybackKeyRef.current = '';
        speechCycleRef.current = { key: '', started: false, sawActive: false };
        videoDoneKeyRef.current = '';
        speechDoneKeyRef.current = '';
        pauseVideo(false);
        const viewport = storyViewportRef.current;
        if (viewport) releaseStoryMedia(viewport.querySelectorAll('video, audio, img'));
        onClose?.();
    }, [onClose, pauseVideo]);

    useEffect(() => {
        if (!open) return undefined;
        const handleKeyDown = (event) => {
            if (event.defaultPrevented || event.key !== 'Escape' || mediaEditor) return;
            if (partPickerOpen) {
                event.preventDefault();
                setPartPickerOpen(false);
                return;
            }
            if (settingsOpen) {
                setSettingsOpen(false);
                return;
            }
            event.preventDefault();
            closeReader();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open, closeReader, settingsOpen, mediaEditor, partPickerOpen]);

    useEffect(() => () => pauseVideo(false), [pauseVideo]);

    useEffect(() => {
        if (!open || !part || !story?.storyId) return;
        localStorage.setItem(`storyReader:position:${story.storyId}`, String(part.sequence));
        onChangePart?.(part.sequence);
    }, [open, part?.sequence, story?.storyId, onChangePart]);

    const playCurrentVideo = useCallback(
        async ({ reset = true, playbackKey = '' } = {}) => {
            const video = videoRef.current;
            const targetPartKey = renderedPartKeyRef.current;
            if (!video || !videoSrc) {
                if (playbackKey && activePlaybackKeyRef.current === playbackKey) {
                    videoDoneKeyRef.current = playbackKey;
                    setVideoDone(true);
                }
                return false;
            }
            try {
                if (reset) {
                    video.pause();
                    video.currentTime = 0;
                }
                video.muted = videoMuted;
                setVideoPlaybackError('');
                await video.play();
                return videoRef.current === video && renderedPartKeyRef.current === targetPartKey;
            } catch (error) {
                if (videoRef.current !== video || renderedPartKeyRef.current !== targetPartKey) return false;
                console.warn('Story video autoplay failed:', error);
                setVideoPlaybackError(
                    t('story_video_autoplay_blocked', '浏览器阻止了视频自动播放，可点击视频手动播放。'),
                );
                if (playbackKey && activePlaybackKeyRef.current === playbackKey) {
                    videoDoneKeyRef.current = playbackKey;
                    setVideoDone(true);
                }
                return false;
            }
        },
        [t, videoMuted, videoSrc],
    );

    // A part-level video can autoplay even when the Story autoplay session is not active.
    // When Story autoplay is running, the orchestrator below owns video timing instead.
    useEffect(() => {
        if (!open || !partKey || autoPlayActive || !videoAutoplay || !videoSrc) return;
        if (suppressedVideoAutoplayKey === partKey) return;
        const timer = window.setTimeout(() => {
            void playCurrentVideo({ reset: true });
        }, 0);
        return () => window.clearTimeout(timer);
    }, [open, partKey, autoPlayActive, videoAutoplay, videoSrc, suppressedVideoAutoplayKey, playCurrentVideo]);

    const advanceAutoPlay = useCallback(
        (playbackKey) => {
            if (!autoPlayActive || activePlaybackKeyRef.current !== playbackKey) return;
            const currentIndex = parts.findIndex(
                (item) => `${story?.storyId || 'story'}:${item.partId}` === playbackKey,
            );
            const next = currentIndex >= 0 ? parts[currentIndex + 1] : null;
            if (!next) {
                setWaitingForNext(true);
                setAutoPlayStage('waiting');
                return;
            }
            setWaitingForNext(false);
            changeSequence(next.sequence);
        },
        [autoPlayActive, parts, story?.storyId, changeSequence],
    );

    const startNarration = useCallback(
        (playbackKey, targetPart) => {
            if (!targetPart || activePlaybackKeyRef.current !== playbackKey) return;
            speechCycleRef.current = { key: playbackKey, started: false, sawActive: false };
            const started = Boolean(onSpeakPart?.({ storyId: story?.storyId }, targetPart));
            if (!started) {
                speechDoneKeyRef.current = playbackKey;
                setSpeechDone(true);
                return;
            }
            speechCycleRef.current = { key: playbackKey, started: true, sawActive: false };
        },
        [onSpeakPart, story?.storyId],
    );

    // Starting autoplay, switching manually while it is active, and automatic next-part
    // advancement all converge here. The session itself remains active until the user
    // explicitly stops it or closes the Story surface.
    useEffect(() => {
        if (!open || !autoPlayActive || !part || !partKey) return;

        activePlaybackKeyRef.current = partKey;
        speechCycleRef.current = { key: partKey, started: false, sawActive: false };
        videoDoneKeyRef.current = '';
        speechDoneKeyRef.current = '';
        setSuppressedVideoAutoplayKey('');
        setWaitingForNext(false);
        setVideoDone(!videoAutoplay);
        setSpeechDone(false);
        setVideoPlaybackError('');
        onStopSpeech?.();
        pauseVideo(true);

        const timer = window.setTimeout(() => {
            if (activePlaybackKeyRef.current !== partKey) return;
            if (videoAutoplay && videoTiming === 'before') {
                setAutoPlayStage('video_before');
                void playCurrentVideo({ reset: true, playbackKey: partKey });
                return;
            }
            if (videoAutoplay && videoTiming === 'alongside') {
                setAutoPlayStage('parallel');
                void playCurrentVideo({ reset: true, playbackKey: partKey });
                startNarration(partKey, currentPartRef.current);
                return;
            }
            setAutoPlayStage('narrating');
            startNarration(partKey, currentPartRef.current);
        }, 40);

        return () => window.clearTimeout(timer);
    }, [
        open,
        autoPlayActive,
        partKey,
        videoAutoplay,
        videoTiming,
        onStopSpeech,
        pauseVideo,
        playCurrentVideo,
        startNarration,
    ]);

    useEffect(() => {
        if (!open || !autoPlayActive || !partKey) return;
        const cycle = speechCycleRef.current;
        if (!cycle.started || cycle.key !== partKey) return;
        if (speechState?.messageId !== speechMessageId) {
            if (cycle.sawActive && speechState?.status === 'idle') {
                speechDoneKeyRef.current = partKey;
                setSpeechDone(true);
            }
            return;
        }
        if (['loading', 'playing', 'paused'].includes(speechState?.status)) {
            cycle.sawActive = true;
            return;
        }
        if (speechState?.status === 'ended' && cycle.sawActive) {
            cycle.started = false;
            speechDoneKeyRef.current = partKey;
            setSpeechDone(true);
        }
    }, [open, autoPlayActive, partKey, speechMessageId, speechState?.messageId, speechState?.status]);

    useEffect(() => {
        if (!open || !autoPlayActive || !partKey || !speechDone) return;
        if (activePlaybackKeyRef.current !== partKey || speechDoneKeyRef.current !== partKey) return;

        if (autoPlayStage === 'parallel') {
            if (videoDone) advanceAutoPlay(partKey);
            return;
        }

        if (autoPlayStage === 'narrating') {
            if (videoAutoplay && videoTiming === 'after' && !videoDone) {
                setAutoPlayStage('video_after');
                void playCurrentVideo({ reset: true, playbackKey: partKey });
                return;
            }
            advanceAutoPlay(partKey);
        }
    }, [
        open,
        autoPlayActive,
        partKey,
        speechDone,
        videoDone,
        autoPlayStage,
        videoAutoplay,
        videoTiming,
        advanceAutoPlay,
        playCurrentVideo,
    ]);

    useEffect(() => {
        if (!open || !autoPlayActive || !partKey || !videoDone) return;
        if (activePlaybackKeyRef.current !== partKey || videoDoneKeyRef.current !== partKey) return;

        if (autoPlayStage === 'video_before') {
            setAutoPlayStage('narrating');
            speechDoneKeyRef.current = '';
            setSpeechDone(false);
            startNarration(partKey, currentPartRef.current);
            return;
        }
        if (autoPlayStage === 'parallel') {
            if (speechDone) advanceAutoPlay(partKey);
            return;
        }
        if (autoPlayStage === 'video_after') {
            advanceAutoPlay(partKey);
        }
    }, [open, autoPlayActive, partKey, videoDone, speechDone, autoPlayStage, startNarration, advanceAutoPlay]);

    useEffect(() => {
        if (!open || !autoPlayActive || !waitingForNext || !part) return;
        const next = parts.find((item) => item.sequence > part.sequence);
        if (!next) return;
        setWaitingForNext(false);
        changeSequence(next.sequence);
    }, [open, autoPlayActive, waitingForNext, part, parts, changeSequence]);

    const pictures = useMemo(() => getStoryPartImages(part), [part]);
    const inline = useMemo(() => pictures.filter(image => image.position === 'inline'), [pictures]);
    if (!open || !story) return null;

    const scale = FONT_SCALES[fontKey] || 1;
    const autoCarousel = pictures.filter(image => ['auto', 'carousel', 'top'].includes(image.position || 'auto')).length > 1;
    const primaryImage = !autoCarousel && (!pictures[0]?.position || pictures[0].position === 'auto') ? pictures[0] : null;
    const mediaPart = primaryImage ? part : {...part, images: []};
    const mediaLayout = resolveStoryMediaLayout({ part: mediaPart, fontScale: scale, viewportWidth, videoAspectRatio });
    const videoPosition = mediaLayout.videoPosition;
    const sideVideo = mediaLayout.mode === 'video_side';
    const imageLayout = mediaLayout.imageLayout;
    const slots = {left: [], right: [], top: [], bottom: [], carousel: []};
    pictures.forEach((image, i) => {
        if (image.position === 'inline') return;
        let position = image.position || 'auto';
        if (autoCarousel && (position === 'auto' || position === 'top')) position = 'carousel';
        if (position === 'auto') {
            if (!i && !mediaLayout.renderImageInArticle) return;
            position = i ? 'bottom' : imageLayout.replace('image_', '');
        }
        if ((position === 'left' || position === 'right') && (viewportWidth < 1024 || scale >= 1.15 || sideVideo)) position = 'top';
        (slots[position] || slots.top).push(image);
    });
    const setPart = (next) => {
        if (!next) return;
        setPartPickerOpen(false);
        if (next.sequence === part?.sequence) return;
        setMediaEditor(null);
        setWaitingForNext(false);
        setSuppressedVideoAutoplayKey('');
        changeSequence(next.sequence);
    };

    const editMedia = (type) => {
        stopAutoPlay();
        setSettingsOpen(false);
        setMediaEditor({ storyId: story.storyId, part, type });
    };

    const startAutoPlay = () => {
        if (!part) return;
        setSuppressedVideoAutoplayKey('');
        setAutoPlayActive(true);
    };

    const handleVideoEnded = (event) => {
        if (event.currentTarget !== videoRef.current) return;
        const currentKey = renderedPartKeyRef.current;

        // Outside Story Auto Play, loop means the video itself repeats indefinitely.
        // During Auto Play, before/after intentionally remain one-shot so the session
        // can progress. Alongside may repeat while narration is still active, then
        // finishes the current cycle before advancing.
        if (videoLoop) {
            if (!autoPlayActive || !videoAutoplay) {
                void playCurrentVideo({ reset: true });
                return;
            }
            if (activePlaybackKeyRef.current === currentKey && videoTiming === 'alongside' && !speechDone) {
                void playCurrentVideo({ reset: true, playbackKey: currentKey });
                return;
            }
        }

        if (!autoPlayActive || !videoAutoplay || activePlaybackKeyRef.current !== currentKey) return;
        videoDoneKeyRef.current = currentKey;
        setVideoDone(true);
    };

    const handleVideoMetadata = (event) => {
        const video = event?.currentTarget;
        if (video !== videoRef.current) return;
        const width = Number(video?.videoWidth || 0);
        const height = Number(video?.videoHeight || 0);
        if (width > 0 && height > 0) {
            setVideoMetadata({src: video.getAttribute('src'), aspectRatio: width / height});
        }
    };

    const videoElement = videoSrc ? (
        <StoryVideo
            ref={attachVideo}
            src={videoSrc}
            muted={videoMuted}
            aspectRatio={mediaLayout.mode === 'media_pair' ? mediaLayout.videoAspectRatio : videoAspectRatio}
            playbackError={videoPlaybackError}
            onEnded={handleVideoEnded}
            onLoadedMetadata={handleVideoMetadata}
        />
    ) : null;

    const storyArticle = part ? (
        <article className="grid min-w-0 gap-7">
            <Pictures images={slots.top} />
            {slots.carousel.length > 0 && <Carousel speed={speed} t={t} images={slots.carousel} key={JSON.stringify([part.partId, part.sequence, slots.carousel])} />}
            <div className="grid min-w-0 items-center gap-7" style={{gridTemplateColumns: [
                slots.left.length && 'minmax(0,1fr)', 'minmax(0,1.5fr)', slots.right.length && 'minmax(0,1fr)',
            ].filter(Boolean).join(' ')}}>
            <Pictures images={slots.left} />
            <div
                ref={storyContentRef}
                className={`relative mx-auto w-full max-w-3xl ${imageLayout === 'image_right' ? 'lg:order-1' : ''}`}
                style={{ fontSize: `calc(1.125rem * ${scale})`, lineHeight: 1.85 }}
                data-tts-message-id={speechMessageId}
                data-speech-message-id={speechMessageId}
            >
                <div className="relative z-[2]">
                    {part.title && (
                        <h2 className="mb-5 text-center text-2xl font-bold text-amber-950 sm:text-3xl">{part.title}</h2>
                    )}
                    <div className="story-reader-content">
                        <IllustratedBody content={part.bodyMarkdown || ''} images={inline} />
                    </div>
                </div>
                <SpeechOverlayHighlighter
                    containerRef={storyContentRef}
                    msgId={speechMessageId}
                    speechState={speechState}
                />
            </div>
            <Pictures images={slots.right} />
            </div>
            <Pictures images={slots.bottom} gallery />
        </article>
    ) : null;

    return (
        <div className="fixed inset-0 z-[120000] flex flex-col bg-[#fffaf0] text-gray-900">
            <StoryMediaEditor
                target={mediaEditor}
                onClose={() => setMediaEditor(null)}
                onSave={onUpdatePartMedia}
                t={t}
            />
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-amber-100 bg-white/90 px-3 backdrop-blur sm:px-5">
                <div className="flex min-w-0 items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={closeReader}>
                        <X className="h-5 w-5" />
                    </Button>
                    <BookOpen className="h-5 w-5 shrink-0 text-amber-700" />
                    <div className="min-w-0">
                        <div className="truncate text-sm font-semibold sm:text-base">{story.title}</div>
                        <div className="flex items-center gap-1 text-[11px] text-gray-500">
                            <span>
                                {part ? `${part.sequence} / ${parts.length}` : t('story_no_parts', '等待第一个篇幅')}
                            </span>
                            {autoPlayActive && (
                                <span className="text-amber-700">
                                    ·{' '}
                                    {waitingForNext
                                        ? t('story_autoplay_waiting', '自动播放等待中')
                                        : t('story_autoplay_active', '自动播放中')}
                                </span>
                            )}
                            {story.canEdit === false && (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-gray-100 px-1.5 py-0.5">
                                    <LockKeyhole className="h-2.5 w-2.5" />
                                    {t('story_read_only', '只读')}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    {autoCarousel && <label className="flex shrink-0 items-center gap-1 text-xs text-amber-900">
                        <span className="hidden sm:inline">{t('story_slide_speed', '轮播速度')}</span>
                        <select className="h-8 rounded-lg border border-amber-200 bg-amber-50 px-1" value={speed}
                            aria-label={t('story_slide_speed', '轮播速度')} title={t('story_slide_speed', '轮播速度')}
                            onChange={event => setSpeed(Number(event.target.value))}>
                            {carouselSpeeds.map(rate => <option key={rate} value={rate}>{rate}×</option>)}
                        </select>
                    </label>}
                    <Popover open={settingsOpen} onOpenChange={setSettingsOpen}>
                        <PopoverTrigger asChild>
                            <Button variant="ghost" size="icon" title={t('story_display_settings', '阅读设置')}>
                                <Settings2 className="h-5 w-5" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" sideOffset={8} className="z-[120100] w-64">
                            {part && story.canEdit === true && onUpdatePartMedia && (
                                <div className="mb-4 grid grid-cols-2 gap-2 border-b pb-4">
                                    <Button variant="outline" size="sm" onClick={() => editMedia('image')}>
                                        {t('story_edit_images', '管理图片')}
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => editMedia('video')}>
                                        {t('story_edit_video', '修改视频')}
                                    </Button>
                                </div>
                            )}
                            <div className="text-sm font-semibold">{t('story_font_size', '文字大小')}</div>
                            <div className="mt-3 grid grid-cols-5 gap-1">
                                {Object.keys(FONT_SCALES).map((key) => (
                                    <button
                                        key={key}
                                        onClick={() => {
                                            setFontKey(key);
                                            localStorage.setItem(FONT_KEY, key);
                                        }}
                                        className={`rounded-lg px-1 py-2 text-xs ${fontKey === key ? 'bg-amber-100 font-semibold text-amber-800' : 'hover:bg-gray-50'}`}
                                    >
                                        {FONT_LABELS[key]}
                                    </button>
                                ))}
                            </div>
                            <div className="mt-4 space-y-3">
                                <div className="flex items-center justify-between gap-2 text-sm">
                                    <span>{t('story_default_video_volume', '默认视频音量')}</span>
                                    <span className="tabular-nums text-gray-500">{Math.round(videoVolume * 100)}%</span>
                                </div>
                                <Slider
                                    aria-label={t('story_default_video_volume', '默认视频音量')}
                                    min={0}
                                    max={100}
                                    step={1}
                                    value={[Math.round(videoVolume * 100)]}
                                    onValueChange={([value]) => setVideoVolume(value / 100)}
                                />
                            </div>
                            <div className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
                                {t(
                                    'story_autoplay_help',
                                    '自动播放会朗读当前篇幅，并按篇幅配置协调视频；切换篇幅后仍会继续，直到手动结束或关闭故事。',
                                )}
                            </div>
                            <label className="mt-3 flex items-center justify-between gap-3 text-sm">
                                <span className="inline-flex items-center gap-1.5">
                                    <Captions className="h-4 w-4 text-amber-700" />
                                    {t('speech_subtitles_short', '外挂字幕')}
                                </span>
                                <input
                                    type="checkbox"
                                    checked={subtitlesEnabled}
                                    onChange={(e) => onSubtitlesToggle?.(e.target.checked)}
                                />
                            </label>
                        </PopoverContent>
                    </Popover>
                    <Button
                        variant={autoPlayActive ? 'outline' : 'ghost'}
                        size="sm"
                        disabled={!part}
                        onClick={autoPlayActive ? stopAutoPlay : startAutoPlay}
                        title={
                            autoPlayActive
                                ? t('story_stop_autoplay', '结束自动播放')
                                : t('story_start_autoplay', '自动播放')
                        }
                        className={autoPlayActive ? 'gap-1.5 border-amber-200 text-amber-800' : 'gap-1.5'}
                    >
                        {autoPlayActive ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4" />}
                        <span className="hidden sm:inline">
                            {autoPlayActive
                                ? t('story_stop_autoplay', '结束自动播放')
                                : t('story_start_autoplay', '自动播放')}
                        </span>
                    </Button>
                </div>
            </header>

            <main key={partKey} ref={storyViewportRef} className="min-h-0 flex-1 animate-in overflow-y-auto px-4 py-6 fade-in-0 duration-150 motion-reduce:animate-none sm:px-8 sm:py-10">
                {!part ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-amber-700">
                        {story.status === 'generating'
                            ? <Loader2 className="h-7 w-7 animate-spin" />
                            : <BookOpen className="h-7 w-7" />}
                        <span>{story.status === 'generating'
                            ? t('story_waiting_first_part', '正在创作第一个篇幅…')
                            : '故事还没有正文，请在关联的创作对话中让 AI 开始创作。'}</span>
                    </div>
                ) : mediaLayout.mode === 'media_pair' ? (
                    <div className="mx-auto max-w-6xl space-y-8">
                        <StoryMediaDeck image={primaryImage} layout={mediaLayout} videoElement={videoElement} />
                        {storyArticle}
                    </div>
                ) : sideVideo ? (
                    <div className={`mx-auto grid max-w-7xl items-start gap-7 ${videoPosition === 'right'
                        ? 'lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]'
                        : 'lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]'}`}>
                        <div className={`min-w-0 ${videoPosition === 'right' ? 'lg:order-2' : ''}`}>{videoElement}</div>
                        <div className={`min-w-0 ${videoPosition === 'right' ? 'lg:order-1' : ''}`}>{storyArticle}</div>
                    </div>
                ) : (
                    <div className="mx-auto max-w-6xl space-y-8">
                        {videoPosition === 'top' && videoElement}
                        {storyArticle}
                        {videoPosition === 'bottom' && videoElement}
                    </div>
                )}
            </main>

            <footer className="flex h-16 shrink-0 items-center justify-center gap-4 border-t border-amber-100 bg-white/90 px-4 backdrop-blur">
                <Button variant="outline" onClick={() => setPart(parts[partIndex - 1])} disabled={partIndex <= 0}>
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    {t('story_previous_part', '上一篇')}
                </Button>
                <Popover open={partPickerOpen} onOpenChange={setPartPickerOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            className="min-w-24 text-sm tabular-nums text-gray-600 hover:bg-amber-100 hover:text-amber-900"
                            disabled={!parts.length}
                            aria-label={t('story_select_part', '选择篇幅')}
                            title={t('story_select_part', '选择篇幅')}
                        >
                            {waitingForNext
                                ? t('story_waiting_next_part', '等待新篇幅…')
                                : `${part?.sequence || 0} / ${parts.length}`}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent
                        ref={partPickerRef}
                        side="top"
                        align="center"
                        sideOffset={12}
                        className="w-[min(24rem,calc(100vw-2rem))] border-amber-200 bg-[#fffaf0] p-3 text-gray-900"
                        aria-label={t('story_select_part', '选择篇幅')}
                        onOpenAutoFocus={(event) => {
                            event.preventDefault();
                            const current = partPickerRef.current?.querySelector('[aria-current="page"]');
                            current?.focus({ preventScroll: true });
                            current?.scrollIntoView?.({ block: 'nearest' });
                        }}
                    >
                        <div className="mb-3 text-sm font-semibold text-amber-950">{t('story_parts_list', '篇幅列表')}</div>
                        <nav className="grid max-h-[50vh] grid-cols-5 gap-2 overflow-y-auto p-1 sm:grid-cols-6" aria-label={t('story_parts_list', '篇幅列表')}>
                            {parts.map((item) => (
                                <button
                                    key={item.partId}
                                    type="button"
                                    aria-current={item.partId === part?.partId ? 'page' : undefined}
                                    title={item.title || String(item.sequence)}
                                    onClick={() => setPart(item)}
                                    className={`flex aspect-square min-w-0 items-center justify-center rounded-lg border text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 motion-reduce:transition-none ${item.partId === part?.partId ? 'border-amber-700 bg-amber-700 font-semibold text-white' : 'border-amber-200 bg-white text-amber-950 hover:border-amber-500 hover:bg-amber-100'}`}
                                >
                                    {item.sequence}
                                </button>
                            ))}
                        </nav>
                    </PopoverContent>
                </Popover>
                <Button
                    variant="outline"
                    onClick={() => setPart(parts[partIndex + 1])}
                    disabled={partIndex >= parts.length - 1}
                >
                    {t('story_next_part', '下一篇')}
                    <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
            </footer>
        </div>
    );
}
