import {useEffect, useId, useState} from 'react';
import {Loader2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {levels, openCompactionRuns} from '@/features/chat/context/compactionRuns.js';
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '@/components/ui/dialog';

export default function MessageCompactionDialog({open, onOpenChange, onSubmit, pending, error, blocked, tool = false, messageCount, history = false, jobId, conversationId}) {
    const [level, setLevel] = useState('inherit');
    const [instruction, setInstruction] = useState('');
    const [manual, setManual] = useState(false);
    const [summary, setSummary] = useState('');
    const inputId = useId();
    useEffect(() => {
        if (open) {
            setInstruction('');
            setSummary('');
            setManual(false);
            setLevel('inherit');
        }
    }, [open]);

    return <Dialog open={open} onOpenChange={next => {if (!pending || jobId) onOpenChange(next);}}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg" onClick={event => event.stopPropagation()}>
            <DialogHeader>
                <DialogTitle>{history ? '压缩历史消息' : tool ? '压缩工具结果' : messageCount ? `压缩所选的 ${messageCount} 条消息` : '压缩此消息'}</DialogTitle>
                <DialogDescription>{history ? '保留最近一轮，从当前分支最早的可压缩消息开始，最多处理 200 条。跳过已忽略、已压缩和受保护的消息。' : manual
                    ? '直接使用填写的摘要，不调用模型。原始记录保留，可取消压缩。' + (messageCount > 1 ? '一次只能保存一段连续消息。' : '')
                    : 'AI 会参考当前分支的完整有效上下文，只压缩所选内容。原始记录保留。'}</DialogDescription>
            </DialogHeader>
            {!history && <div className="flex gap-1 rounded-lg bg-muted p-1" role="group" aria-label="压缩方式">
                {['AI 生成', '手动填写'].map((label, index) => <Button key={label} type="button"
                    className="flex-1" variant={manual === Boolean(index) ? 'outline' : 'ghost'}
                    aria-pressed={manual === Boolean(index)} disabled={Boolean(pending)}
                    onClick={() => setManual(Boolean(index))}>{label}</Button>)}
            </div>}
            {!manual && <div className="space-y-2">
                <label htmlFor={inputId + '-level'} className="text-sm font-medium">压缩级别</label>
                <Select value={level} onValueChange={setLevel} disabled={Boolean(pending) || blocked}>
                    <SelectTrigger id={inputId + '-level'} className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="inherit">跟随会话设置</SelectItem>
                        {Object.entries(levels).map(([id, label]) =>
                            <SelectItem key={id} value={id}>{label} · {({auto:'由 AI 选择', light:'尽量保留细节', standard:'平衡篇幅和信息', deep:'仅保留关键内容'})[id]}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>}
            <div className="space-y-2">
                <label htmlFor={inputId} className="text-sm font-medium">{manual ? '压缩后的内容' : '本次压缩提示词'}</label>
                <Textarea id={inputId} value={manual ? summary : instruction}
                    onChange={event => (manual ? setSummary : setInstruction)(event.target.value)}
                    maxLength={8000} rows={6} disabled={Boolean(pending) || blocked}
                    placeholder={manual ? '填写后续对话中替代原文的摘要…' : '例如保留结论、具体数值和未完成事项，简化重复过程。'}/>
                {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
            </div>
            <DialogFooter>
                {jobId && <Button variant="ghost" onClick={() => {
                    onOpenChange(false);
                    openCompactionRuns({conversationId, runId: jobId});
                }}>查看进度</Button>}
                <Button variant="outline" disabled={Boolean(pending && !jobId)} onClick={() => onOpenChange(false)}>{jobId ? '后台运行' : '取消'}</Button>
                <Button disabled={Boolean(pending) || blocked || (manual && !summary.trim())}
                    onClick={() => void onSubmit(manual ? {summary: summary.trim()} : {instruction: instruction.trim(),
                        ...(level === 'inherit' ? {} : {level})})}>
                    {pending && <Loader2 className="size-4 animate-spin"/>}{pending ? '正在压缩…' : manual ? '保存摘要' : '开始压缩'}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>;
}
