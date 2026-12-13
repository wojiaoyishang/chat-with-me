const VIDEO_POSITIONS = new Set(['auto', 'top', 'bottom', 'left', 'right']);
const VIDEO_TIMINGS = new Set(['before', 'alongside', 'after']);
const ARTICLE_SIDE_BREAKPOINT = 1024;

const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
const finitePositive = (value, fallback) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const normalizeVideoPosition = (value) => VIDEO_POSITIONS.has(String(value || '').trim())
    ? String(value).trim()
    : 'auto';

export const normalizeVideoTiming = (value) => VIDEO_TIMINGS.has(String(value || '').trim())
    ? String(value).trim()
    : 'alongside';

/** Read ordered pictures, with a fallback for stories saved by older backends. */
export const getStoryPartImages = (part) => {
    if (Array.isArray(part?.images)) return part.images;
    if (!part?.imageUrl) return [];
    return [{url: part.imageUrl, alt: part.imageAlt, width: part.imageWidth, height: part.imageHeight}];
};

export const resolveImageAspectRatio = (part) => {
    const [image] = getStoryPartImages(part);
    const width = finitePositive(image?.width, 0);
    const height = finitePositive(image?.height, 0);
    return width && height ? width / height : 1.3;
};

export const resolveImageLayout = (part, fontScale, {viewportWidth, forceStacked = false, renderImage = true} = {}) => {
    if (!getStoryPartImages(part).length || !renderImage) return 'text_only';
    if (forceStacked) return 'image_top';
    if (finitePositive(viewportWidth, 1024) < ARTICLE_SIDE_BREAKPOINT) return 'image_top';
    if (fontScale >= 1.15) return 'image_top';
    if (part.layoutHint && part.layoutHint !== 'auto') return part.layoutHint;
    const ratio = resolveImageAspectRatio(part);
    if (finitePositive(viewportWidth, 1024) >= 1024 && ratio >= 1.15 && String(part.bodyMarkdown || '').length <= 900) {
        return part.sequence % 2 === 0 ? 'image_right' : 'image_left';
    }
    return 'image_top';
};

export const resolveStoryMediaLayout = ({part, fontScale = 1, viewportWidth = 1024, videoAspectRatio = null} = {}) => {
    const hasImage = getStoryPartImages(part).length > 0;
    const hasVideo = Boolean(part?.videoUrl);
    const narrow = finitePositive(viewportWidth, 1024) < 768;
    const explicitVideoPosition = normalizeVideoPosition(part?.videoPosition);

    if (!hasVideo) {
        return {
            mode: hasImage ? 'image_only' : 'text_only',
            videoPosition: null,
            imageLayout: resolveImageLayout(part, fontScale, {viewportWidth}),
            renderImageInArticle: hasImage,
        };
    }

    if (hasImage && explicitVideoPosition === 'auto') {
        const imageRatio = resolveImageAspectRatio(part);
        const resolvedVideoRatio = finitePositive(videoAspectRatio, 16 / 9);
        // Equal visual height means widths should be proportional to aspect ratios.
        // Clamp keeps portrait images visible without allowing either media item to dominate.
        const imageFraction = clamp(imageRatio / (imageRatio + resolvedVideoRatio), 0.30, 0.55);
        return {
            mode: 'media_pair',
            videoPosition: 'auto',
            imageLayout: 'text_only',
            renderImageInArticle: false,
            stacked: narrow,
            imageAspectRatio: imageRatio,
            videoAspectRatio: resolvedVideoRatio,
            imageFraction,
            videoFraction: 1 - imageFraction,
            imageFirst: true,
        };
    }

    // Article/video columns use the same lg breakpoint as the reader. Below it,
    // render a real stacked layout rather than retaining a desktop side layout.
    const videoPosition = finitePositive(viewportWidth, 1024) < ARTICLE_SIDE_BREAKPOINT
        ? (explicitVideoPosition === 'bottom' ? 'bottom' : 'top')
        : (explicitVideoPosition === 'auto' ? 'top' : explicitVideoPosition);
    const sideVideo = videoPosition === 'left' || videoPosition === 'right';
    return {
        mode: sideVideo ? 'video_side' : 'video_stacked',
        videoPosition,
        imageLayout: resolveImageLayout(part, fontScale, {viewportWidth, forceStacked: sideVideo}),
        renderImageInArticle: hasImage,
    };
};
