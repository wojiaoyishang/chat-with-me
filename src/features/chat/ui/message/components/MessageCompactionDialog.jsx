import {useEffect, useId, useState} from 'react';
import {Loader2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '@/components/ui/dialog';

export default function MessageCompactionDialog({open, onOpenChange, onSubmit, pending, error, blocked, tool = false, messageCount}) {
    const [instruction, setInstruction] = useState('');
    const [manual, setManual] = useState(false);
    const [summary, setSummary] = useState('');
    const inputId = useId();
    useEffect(() => {
        if (open) {
            setInstruction('');
            setSummary('');
            setManual(false);
        }
    }, [open]);

    return <Dialog open={open} onOpenChange={next => {if (!pending) onOpenChange(next);}}>
        <DialogContent className="sm:max-w-lg" onClick={event => event.stopPropagation()}>
            <DialogHeader>
                <DialogTitle>{tool ? '压缩工具结果' : messageCount ? `压缩所选的 ${messageCount} 条消息` : '压缩此消息'}</DialogTitle>
                <DialogDescription>{manual
                    ? '直接使用填写的摘要，不调用模型。原始记录保留，可取消压缩。' + (messageCount > 1 ? '一次只能保存一段连续消息。' : '')
                    : 'AI 会参考当前分支的完整有效上下文，只压缩所选内容。原始记录保留。'}</DialogDescription>
            </DialogHeader>
            <div className="flex gap-1 rounded-lg bg-muted p-1" role="group" aria-label="压缩方式">
                {['AI 生成', '手动填写'].map((label, index) => <Button key={label} type="button"
                    className="flex-1" variant={manual === Boolean(index) ? 'outline' : 'ghost'}
                    aria-pressed={manual === Boolean(index)} disabled={Boolean(pending)}
                    onClick={() => setManual(Boolean(index))}>{label}</Button>)}
            </div>
            <div className="space-y-2">
                <label htmlFor={inputId} className="text-sm font-medium">{manual ? '压缩后的内容' : '本次压缩提示词'}</label>
                <Textarea id={inputId} value={manual ? summary : instruction}
                    onChange={event => (manual ? setSummary : setInstruction)(event.target.value)}
                    maxLength={8000} rows={6} disabled={Boolean(pending) || blocked}
                    placeholder={manual ? '填写后续对话中替代原文的摘要…' : '例如保留结论、具体数值和未完成事项，简化重复过程。'}/>
                {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
            </div>
            <DialogFooter>
                <Button variant="outline" disabled={Boolean(pending)} onClick={() => onOpenChange(false)}>取消</Button>
                <Button disabled={Boolean(pending) || blocked || (manual && !summary.trim())}
                    onClick={() => void onSubmit(manual ? {summary: summary.trim()} : {instruction: instruction.trim()})}>
                    {pending && <Loader2 className="size-4 animate-spin"/>}{pending ? '正在压缩…' : manual ? '保存摘要' : '开始压缩'}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>;
}
