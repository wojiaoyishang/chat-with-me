import {useEffect, useId, useState} from 'react';
import {Loader2} from 'lucide-react';
import {apiEndpoint} from '@/config.js';
import apiClient from '@/lib/apiClient.js';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {levels, openCompactionRuns} from '@/features/chat/context/compactionRuns.js';
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '@/components/ui/dialog';

function parameterValues(schema, draft) {
    const parameters = {};
    const errors = {};
    for (const [key, spec] of Object.entries(schema || {})) {
        const text = draft[key]?.trim();
        if (!text) continue;
        const value = Number(text);
        if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) || !Number.isFinite(value)) errors[key] = '请输入数字。';
        else if (spec.type === 'integer' && !Number.isSafeInteger(value)) errors[key] = '请输入有效整数。';
        else if (value < spec.minimum) errors[key] = '不能低于 ' + spec.minimum;
        else if (value > spec.maximum) errors[key] = '不能超过 ' + spec.maximum;
        else if (spec.multipleOf > 0 && Math.abs(value / spec.multipleOf - Math.round(value / spec.multipleOf)) > 1e-8) {
            errors[key] = '请按 ' + spec.multipleOf + ' 的步长填写。';
        } else parameters[key] = value;
    }
    return {parameters, errors};
}

function ModelSettings({id, model, disabled, thinking, setThinking, recall, setRecall, draft, setDraft, errors}) {
    const choices = model.thinking || [];
    const current = choices.find(item => item.id === model.defaultThinking)?.name || '模型默认';
    const fields = Object.entries(model.parameters || {});
    return <div className="mt-3 min-w-0 space-y-3 border-t pt-3 motion-safe:animate-in motion-safe:fade-in-0">
        <div className="font-medium [overflow-wrap:anywhere]">压缩模型 · {model.modelName}</div>
        {choices.length > 0 && <div className="space-y-1.5">
            <label htmlFor={id + '-thinking'}>思考强度</label>
            <Select value={thinking} onValueChange={setThinking} disabled={disabled}>
                <SelectTrigger id={id + '-thinking'} className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="inherit">跟随会话 · {current}</SelectItem>
                    <SelectItem value="default">模型默认</SelectItem>
                    {choices.map(({id, name}) => <SelectItem key={id} value={id}>{name}</SelectItem>)}
                </SelectContent>
            </Select>
        </div>}
        <div className="space-y-1.5">
            <label htmlFor={id + '-recall'}>压缩时召回上下文</label>
            <Select value={recall} onValueChange={setRecall} disabled={disabled}>
                <SelectTrigger id={id + '-recall'} className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="inherit">跟随会话 · {model.defaultRecall ? '允许' : '关闭'}</SelectItem>
                    <SelectItem value="allow">允许</SelectItem>
                    <SelectItem value="deny">关闭</SelectItem>
                </SelectContent>
            </Select>
            <p className="text-xs leading-relaxed text-muted-foreground">每段最多检索当前分支 3 次。需开启「允许临时召回历史」，并将 context_recall 工具设为允许。</p>
        </div>
        {fields.length > 0 && <div className="space-y-2">
            <div className="text-xs text-muted-foreground">调用参数仅本次生效，留空沿用模型设置。</div>
            <div className="grid gap-3 sm:grid-cols-2">
                {fields.map(([key, spec]) => <div key={key} className="min-w-0 space-y-1.5">
                    <label htmlFor={id + '-' + key} className="block break-words" title={spec.description}>{spec.title || key}</label>
                    <Input id={id + '-' + key} name={key} inputMode={spec.type === 'integer' ? 'numeric' : 'decimal'}
                        disabled={disabled} value={draft[key] ?? ''} aria-invalid={Boolean(errors[key])}
                        placeholder={spec.minimum != null && spec.maximum != null ? spec.minimum + ' ～ ' + spec.maximum : '模型默认'}
                        onChange={event => setDraft({...draft, [key]: event.target.value})}/>
                    {errors[key] && <p role="alert" className="text-xs text-destructive">{errors[key]}</p>}
                </div>)}
            </div>
        </div>}
    </div>;
}

export default function MessageCompactionDialog(props) {
    const {open, pending, jobId, onOpenChange, conversationId} = props;
    return <Dialog open={open} onOpenChange={next => {if (!pending || jobId) onOpenChange(next);}}>
        <DialogContent className="flex max-h-[88dvh] min-w-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-lg" onClick={event => event.stopPropagation()}>
            <CompactionForm key={conversationId} {...props}/>
        </DialogContent>
    </Dialog>;
}

function CompactionForm({open, onOpenChange, onSubmit, pending, error, blocked, tool = false, messageCount, history = false, jobId, conversationId}) {
    const [level, setLevel] = useState('inherit');
    const [windowMode, setWindowMode] = useState('inherit');
    const [recentTokens, setRecentTokens] = useState('');
    const [instruction, setInstruction] = useState('');
    const [manual, setManual] = useState(false);
    const [summary, setSummary] = useState('');
    const [attempt, setAttempt] = useState(0);
    const [model, setModel] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [thinking, setThinking] = useState('inherit');
    const [recall, setRecall] = useState('inherit');
    const [draft, setDraft] = useState({});
    const {parameters, errors} = parameterValues(model?.parameters, draft);
    const invalidParameters = !manual && Object.keys(errors).length > 0;
    const inputId = useId();
    const recent = !manual && windowMode === 'recent';
    const invalidWindow = recent && (!/^\d*$/.test(recentTokens) || Number(recentTokens) > 4_000_000);
    const disabled = Boolean(pending) || blocked;
    useEffect(() => {
        if (!open || !attempt || !conversationId) return;
        const controller = new AbortController();
        const {signal} = controller;
        async function load() {
            try {
                const schema = await apiClient.get(apiEndpoint.CHAT_COMPACTION_RUNS_ENDPOINT + '/options',
                    {params: {conversationId}, signal});
                if (!schema?.modelName || !Array.isArray(schema.thinking)) throw new Error('模型选项暂不可用。');
                if (!signal.aborted) setModel(schema);
            } catch (cause) {
                if (!signal.aborted) setLoadError(cause.message || '无法读取压缩模型选项。');
            }
        }
        void load();
        return () => controller.abort();
    }, [open, conversationId, attempt]);

    return <>
        <div className="pretty-scrollbar min-h-0 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-6">
            <DialogHeader className="pr-6 text-left">
                <DialogTitle>{history ? '压缩历史消息' : tool ? '压缩工具结果' : messageCount ? `压缩所选的 ${messageCount} 条消息` : '压缩此消息'}</DialogTitle>
                <DialogDescription>{history ? '保留最近一轮，从当前分支最早的可压缩消息开始，最多处理 200 条。跳过已忽略、已压缩和受保护的消息。' : manual
                    ? '直接使用填写的摘要，不调用模型。原始记录保留，可取消压缩。' + (messageCount > 1 ? '一次只能保存一段连续消息。' : '')
                    : 'AI 会参考当前分支的有效上下文，只压缩所选内容。原始记录保留。'}</DialogDescription>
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
            {!manual && <details className="min-w-0 rounded-lg border px-3 py-2 text-sm" onToggle={event => {
                if (event.currentTarget.open && !attempt) setAttempt(1);
            }}>
                <summary className="cursor-pointer font-medium">高级选项 · 窗口与模型
                    {(invalidWindow || invalidParameters) && <span className="ml-2 text-xs text-destructive">请检查参数</span>}
                </summary>
                <div className="mt-3 space-y-2">
                    <label htmlFor={inputId + '-window'}>本次窗口策略</label>
                    <Select value={windowMode} onValueChange={setWindowMode} disabled={disabled}>
                        <SelectTrigger id={inputId + '-window'} className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="inherit">跟随会话设置</SelectItem>
                            <SelectItem value="auto">自动检查窗口</SelectItem>
                            <SelectItem value="force">强制发送完整上下文</SelectItem>
                            <SelectItem value="recent">优先保留最近上下文</SelectItem>
                        </SelectContent>
                    </Select>
                    {recent && <>
                        <label className="block" htmlFor={inputId + '-tokens'}>压缩窗口（Token）</label>
                        <Input id={inputId + '-tokens'} inputMode="numeric" value={recentTokens} disabled={disabled}
                            placeholder="留空或填 0，跟随压缩模型" aria-invalid={invalidWindow}
                            onChange={event => setRecentTokens(event.target.value.trim())}/>
                        {invalidWindow && <p role="alert" className="text-xs text-destructive">请输入 0 到 4,000,000 之间的整数。</p>}
                    </>}
                    <p className="text-xs leading-relaxed text-muted-foreground">{{
                        inherit: '沿用会话中的压缩输入窗口设置。这里的修改只对本次生效。',
                        auto: '发送前估算用量，超过模型窗口时停止本次压缩。',
                        force: '跳过本地窗口检查，完整提交，由模型服务商判断是否超限。',
                        recent: '按估算值为压缩指令和输出预留空间，先裁去较早的参考内容。若目标仍过长，只提交目标尾部，摘要可能遗漏较早信息。',
                    }[windowMode]}</p>
                </div>
                {model ? <ModelSettings id={inputId} model={model} disabled={disabled}
                    thinking={thinking} setThinking={setThinking} recall={recall} setRecall={setRecall}
                    draft={draft} setDraft={setDraft} errors={errors}/>
                    : loadError ? <div className="mt-3 space-y-1 border-t pt-3">
                        <p className="text-xs text-destructive [overflow-wrap:anywhere]" role="alert">{loadError}</p>
                        <p className="text-xs text-muted-foreground">仍可沿用会话设置开始压缩。</p>
                        <Button type="button" size="sm" variant="outline" disabled={disabled}
                            onClick={() => {setLoadError(''); setAttempt(n => n + 1);}}>重新加载</Button>
                    </div> : attempt > 0 && <p role="status" className="mt-3 text-xs text-muted-foreground">正在读取压缩模型选项…</p>}
            </details>}
            <div className="space-y-2">
                <label htmlFor={inputId} className="text-sm font-medium">{manual ? '压缩后的内容' : '本次压缩提示词'}</label>
                <Textarea id={inputId} value={manual ? summary : instruction}
                    onChange={event => (manual ? setSummary : setInstruction)(event.target.value)}
                    maxLength={8000} rows={6} disabled={Boolean(pending) || blocked}
                    placeholder={manual ? '填写后续对话中替代原文的摘要…' : '例如保留结论、具体数值和未完成事项，简化重复过程。'}/>
                {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
            </div>
        </div>
        <DialogFooter className="shrink-0 flex-row flex-wrap justify-end gap-2 border-t px-4 py-3 sm:px-6">
                {jobId && <Button variant="ghost" onClick={() => {
                    onOpenChange(false);
                    openCompactionRuns({conversationId, runId: jobId});
                }}>查看进度</Button>}
                <Button variant="outline" disabled={Boolean(pending && !jobId)} onClick={() => onOpenChange(false)}>{jobId ? '后台运行' : '取消'}</Button>
                <Button disabled={disabled || invalidWindow || invalidParameters || (manual && !summary.trim())}
                    onClick={() => void onSubmit(manual ? {summary: summary.trim()} : {instruction: instruction.trim(),
                        ...(level === 'inherit' ? {} : {level}),
                        ...(thinking === 'inherit' ? {} : {thinking}),
                        ...(recall === 'inherit' ? {} : {allowRecall: recall === 'allow'}),
                        ...(Object.keys(parameters).length ? {parameters} : {}),
                        ...(windowMode === 'inherit' ? {} : {windowMode}),
                        ...(recent ? {recentTokens: Number(recentTokens)} : {})})}>
                    {pending && <Loader2 className="size-4 animate-spin"/>}{pending ? '正在压缩…' : manual ? '保存摘要' : '开始压缩'}
                </Button>
        </DialogFooter>
    </>;
}
