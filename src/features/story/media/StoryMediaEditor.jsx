import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { fileUpload } from '@/lib/tools.jsx';
import { artifactPreviewVirtualUrl, resolveResourceUrl } from '@/lib/virtualUrl.js';
import { getStoryPartImages } from './storyMediaLayout.js';

export default function StoryMediaEditor({ target, onClose, onSave, t }) {
    const [url, setUrl] = useState('');
    const [images, setImages] = useState([]);
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(null);
    const [saving, setSaving] = useState(false);
    const uploadBatch = useRef(null);
    const nextImageId = useRef(0);
    const isImage = target?.type === 'image';
    const busy = progress !== null || saving;

    useEffect(() => {
        setUrl(target?.part?.videoUrl || '');
        setImages(getStoryPartImages(target?.part).map((image) => ({
            ...image,
            id: ++nextImageId.current,
            originalUrl: image.url,
        })));
        setError('');
        setProgress(null);
        return () => {
            const batch = uploadBatch.current;
            uploadBatch.current = null;
            batch?.cancel?.();
        };
    }, [target]);

    const addImage = (imageUrl = '') => {
        const row = { id: ++nextImageId.current, url: imageUrl, alt: '', originalUrl: imageUrl };
        setImages((current) => [...current, row]);
    };

    const setImageField = (id, field, value) => {
        setImages((current) => current.map((image) => image.id === id ? { ...image, [field]: value } : image));
    };

    const moveImage = (index, offset) => {
        setImages((current) => {
            const next = [...current];
            const [image] = next.splice(index, 1);
            next.splice(index + offset, 0, image);
            return next;
        });
    };

    const upload = (event) => {
        const files = Array.from(event.currentTarget.files || []);
        event.currentTarget.value = '';
        if (!files.length || busy || uploadBatch.current) return;
        if (files.some((file) => !file.type.startsWith(isImage ? 'image/' : 'video/'))) {
            setError(t('story_media_type_error', '请选择对应类型的媒体文件。'));
            return;
        }
        setError('');
        const batch = { cancel: null, errors: [] };
        uploadBatch.current = batch;
        const uploadNext = (index) => {
            if (uploadBatch.current !== batch) return;
            if (index === files.length) {
                uploadBatch.current = null;
                setProgress(null);
                if (batch.errors.length) setError(batch.errors.join('\n'));
                return;
            }
            const file = files[index];
            const updateProgress = (percent) => {
                if (uploadBatch.current === batch) setProgress({ index, total: files.length, percent });
            };
            const fail = (message) => {
                batch.errors.push(`${file.name} — ${message}`);
                uploadNext(index + 1);
            };
            updateProgress(0);
            batch.cancel = fileUpload(
                { id: `story-media-${index}`, file, name: file.name },
                (_, percent) => updateProgress(percent),
                (_, attachment) => {
                    if (uploadBatch.current !== batch) return;
                    const id = attachment.artifactId;
                    const resource = isImage ? artifactPreviewVirtualUrl(id) : id && `cwm://artifact/${id}`;
                    if (!resource) {
                        fail(t('story_media_upload_failed', '上传失败，请重新选择文件。'));
                        return;
                    }
                    if (isImage) addImage(resource);
                    else setUrl(resource);
                    uploadNext(index + 1);
                },
                (failure) => {
                    if (uploadBatch.current === batch) fail(failure.message);
                },
            );
        };
        uploadNext(0);
    };

    const save = async (event) => {
        event.preventDefault();
        if (!target || busy) return;
        setSaving(true);
        setError('');
        try {
            let changes = { videoUrl: url.trim() };
            if (isImage) {
                changes = {
                    images: images.flatMap((image) => {
                        const url = image.url.trim();
                        if (!url) return [];
                        const entry = { url, alt: image.alt?.trim() || '' };
                        if (image.position && image.position !== 'auto') entry.position = image.position;
                        if (image.position === 'inline') entry.paragraph = Number(image.paragraph ?? 1);
                        if (image.position === 'carousel') entry.intervalMs = Number(image.intervalMs ?? 1000);
                        if (url === image.originalUrl) {
                            entry.width = image.width;
                            entry.height = image.height;
                        }
                        return [entry];
                    }),
                    expectedVersion: target.part.version,
                };
            }
            await onSave(target.storyId, target.part.partId, changes);
            onClose();
        } catch (failure) {
            setError(failure.message || t('story_media_save_failed', '保存失败，请重试。'));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog
            open={Boolean(target)}
            onOpenChange={(open) => {
                if (!open && !saving) onClose();
            }}
        >
            <DialogContent
                overlayClassName="z-[120190]"
                className={`z-[120200] flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden ${isImage ? 'sm:max-w-2xl' : 'sm:max-w-lg'}`}
                showCloseButton={!saving}
            >
                <DialogHeader className="shrink-0 pr-6">
                    <DialogTitle>
                        {isImage ? t('story_edit_images', '管理图片') : t('story_edit_video', '修改视频')}
                    </DialogTitle>
                    <DialogDescription>
                        {isImage
                            ? t('story_images_edit_description', {
                                sequence: target?.part?.sequence,
                                defaultValue: '管理第 {{sequence}} 篇的配图。可逐张选择位置，轮播图片按顺序淡入淡出。',
                            })
                            : t('story_media_edit_description', {
                                sequence: target?.part?.sequence,
                                defaultValue: '修改第 {{sequence}} 篇的媒体，上传文件或填写链接。留空并保存可移除。',
                            })}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={save} className="flex min-h-0 flex-col gap-4">
                    <div className="-mx-1 min-h-0 space-y-4 overflow-y-auto px-1 py-1">
                        {isImage ? (
                            <>
                                {images.length > 0 && (
                                    <ol className="space-y-2">
                                        {images.map((image, index) => (
                                            <li key={image.id} className="space-y-2 rounded-lg border p-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-sm font-medium">
                                                        {index === 0 ? t('story_primary_image', '主图') : t('story_image_number', {
                                                            number: index + 1,
                                                            defaultValue: '第 {{number}} 张图片',
                                                        })}
                                                    </span>
                                                    <div className="flex gap-1">
                                                        <Button type="button" variant="ghost" size="icon" className="size-8"
                                                            aria-label={t('story_image_move_up', '上移图片')} disabled={busy || index === 0}
                                                            onClick={() => moveImage(index, -1)}>
                                                            <ArrowUp aria-hidden="true" />
                                                        </Button>
                                                        <Button type="button" variant="ghost" size="icon" className="size-8"
                                                            aria-label={t('story_image_move_down', '下移图片')} disabled={busy || index === images.length - 1}
                                                            onClick={() => moveImage(index, 1)}>
                                                            <ArrowDown aria-hidden="true" />
                                                        </Button>
                                                        <Button type="button" variant="ghost" size="icon" className="size-8 text-destructive"
                                                            aria-label={t('story_remove_image', '移除图片')} disabled={busy}
                                                            onClick={() => setImages((current) => current.filter((item) => item.id !== image.id))}>
                                                            <Trash2 aria-hidden="true" />
                                                        </Button>
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    {image.originalUrl && image.url.trim() === image.originalUrl && (
                                                        <img src={resolveResourceUrl(image.originalUrl)} alt="" loading="lazy"
                                                            className="hidden size-14 shrink-0 rounded-md bg-muted object-contain sm:block" />
                                                    )}
                                                    <div className="min-w-0 flex-1 space-y-2">
                                                        <Input value={image.url} maxLength={1024} disabled={busy}
                                                            aria-label={t('story_media_url', '媒体链接')} placeholder="https://…"
                                                            autoFocus={!image.originalUrl}
                                                            onChange={(event) => setImageField(image.id, 'url', event.target.value)} />
                                                        <Input value={image.alt || ''} maxLength={512} disabled={busy}
                                                            aria-label={t('story_image_alt', '图片描述（可选）')}
                                                            placeholder={t('story_image_alt', '图片描述（可选）')}
                                                            onChange={(event) => setImageField(image.id, 'alt', event.target.value)} />
                                                        <div className="flex flex-wrap items-center gap-2 text-sm">
                                                            <select aria-label={t('story_position')} disabled={busy} className="h-9 rounded-md border bg-background px-2"
                                                                value={image.position || 'auto'} onChange={event => setImageField(image.id, 'position', event.target.value)}>
                                                                {['auto','top','bottom','left','right','inline','carousel'].map(key =>
                                                                    <option key={key} value={key}>{t(`story_position_${key}`)}</option>)}
                                                            </select>
                                                            {image.position === 'inline' && <label className="flex items-center gap-2">{t('story_paragraph')}
                                                                <Input className="w-24" type="number" min={1} required={!!image.url} disabled={busy} value={image.paragraph ?? 1}
                                                                    onChange={event => setImageField(image.id, 'paragraph', event.target.value)} /></label>}
                                                            {image.position === 'carousel' && <label className="flex items-center gap-2">{t('story_interval')}
                                                                <Input className="w-28" type="number" min={250} max={3600000} required={!!image.url} disabled={busy} value={image.intervalMs ?? 1000}
                                                                    onChange={event => setImageField(image.id, 'intervalMs', event.target.value)} /></label>}
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ol>
                                )}
                                <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => addImage()}>
                                    <Plus aria-hidden="true" />
                                    {t('story_add_image_link', '添加图片链接')}
                                </Button>
                            </>
                        ) : (
                            <label className="block space-y-2 text-sm">
                                <span>{t('story_media_url', '媒体链接')}</span>
                                <Input
                                    value={url}
                                    maxLength={1024}
                                    disabled={busy}
                                    onChange={(event) => setUrl(event.target.value)}
                                    placeholder="https://…"
                                />
                            </label>
                        )}
                        <label className="block space-y-2 text-sm">
                            <span>{isImage ? t('story_upload_images', '上传图片（可多选）') : t('story_media_file', '上传文件')}</span>
                            <Input type="file" accept={isImage ? 'image/*' : 'video/*'} multiple={isImage} disabled={busy} onChange={upload} />
                        </label>
                        {progress !== null && (
                            <p role="status" className="text-sm text-muted-foreground">
                                {t('uploading', '上传中')} {progress.index + 1}/{progress.total} · {progress.percent}%
                            </p>
                        )}
                        {error && (
                            <p role="alert" className="whitespace-pre-line break-words text-sm text-destructive">
                                {error}
                            </p>
                        )}
                    </div>
                    <DialogFooter className="shrink-0">
                        <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
                            {t('cancel', '取消')}
                        </Button>
                        <Button type="submit" disabled={busy}>
                            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                            {t('save', '保存')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
