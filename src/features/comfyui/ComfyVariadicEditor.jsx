import { useEffect, useId, useRef, useState } from 'react';
import { Braces, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { suggestVariadicRule, variadicSourceFields, variadicSources } from './variadicDraft.js';

function EditorField({ label, children }) {
    const id = useId();
    return <div className="min-w-0 space-y-1.5">
        <Label htmlFor={id}>{label}</Label>
        {children(id)}
    </div>;
}

function FieldSelect({ id, options, value, disabled, onChange }) {
    return <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id={id} className="w-full"><SelectValue placeholder="请选择" /></SelectTrigger>
        <SelectContent>
            {options.map(({ value: key, label }) => <SelectItem key={key} value={key}>{label}</SelectItem>)}
        </SelectContent>
    </Select>;
}

function RuleForm({ draft: initial, originalName, graph, config, target, sources, api, onSave, onCancel }) {
    const [draft, setDraft] = useState(initial);
    const [preview, setPreview] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const request = useRef(null);
    useEffect(() => () => request.current?.abort(), []);

    const source = sources.find(({ id }) => id === draft.sourceNodeId);
    const edit = (patch) => {
        setDraft((current) => ({ ...current, ...patch }));
        setPreview(null);
        setError('');
    };
    const checkRule = async (save) => {
        setError('');
        const rule = {
            ...draft, name: draft.name.trim(), label: draft.label.trim(), targetGroup: draft.targetGroup.trim(),
            portPattern: draft.portPattern.trim(), sourceOutput: Number(draft.sourceOutput),
            minItems: Number(draft.minItems), maxItems: draft.maxItems === '' || draft.maxItems == null ? null : Number(draft.maxItems),
        };
        const controller = new AbortController();
        request.current?.abort();
        request.current = controller;
        setBusy(true);
        try {
            if (save) {
                if (!/^[A-Za-z_][A-Za-z0-9_]{0,99}$/.test(rule.name) || !rule.label)
                    throw new Error('请填写参数名称，以及由英文字母、数字、下划线组成的标识。');
                if (graph.bindings?.some(({ name }) => name === rule.name) ||
                    graph.variadicBindings?.some(({ name }) => name === rule.name && name !== originalName))
                    throw new Error('参数标识已被使用。');
                if (graph.variadicBindings?.some((entry) =>
                    entry.targetNodeId === target && entry.targetGroup === rule.targetGroup && entry.name !== originalName))
                    throw new Error('同一输入组只能设置一个可变入参。');
                if (!source?.fields.includes(rule.sourceField) || !/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/.test(rule.targetGroup))
                    throw new Error('请选择样板节点和写入字段，并填写有效的目标输入组。');
                if (draft.sourceOutput === '' || !Number.isInteger(rule.sourceOutput) || rule.sourceOutput < 0 || rule.sourceOutput > 999)
                    throw new Error('样板输出编号必须是 0 至 999 之间的整数。');
            }
            const maximum = config.maxItems;
            if (!Number.isInteger(rule.minItems) || rule.minItems < 0 || rule.minItems > maximum ||
                (rule.maxItems != null && (!Number.isInteger(rule.maxItems) || rule.maxItems < Math.max(1, rule.minItems) || rule.maxItems > maximum)))
                throw new Error(`附件数量范围不合法，最多允许 ${maximum} 项。`);
            const count = save ? (rule.maxItems ?? Math.max(1, rule.minItems)) : Math.min(rule.maxItems ?? maximum, 5);
            const { ports } = await api.post(config.previewEndpoint, { pattern: rule.portPattern, count }, { signal: controller.signal });
            if (controller.signal.aborted) return;
            const fullPorts = ports.map((port) => rule.targetGroup ? `${rule.targetGroup}.${port}` : port);
            setPreview(fullPorts.slice(0, 5));
            if (!save) return;
            if (!rule.replaceExisting && fullPorts.some((port) => Object.hasOwn(graph.prompt[target]?.inputs || {}, port)))
                throw new Error('生成的端口已有连线。请调整表达式，或允许替换原有连线。');
            onSave(rule);
        } catch (failure) {
            if (!controller.signal.aborted) setError(failure.message || '无法验证这条规则。');
        } finally {
            if (!controller.signal.aborted) setBusy(false);
        }
    };
    const input = (key, options = {}) => (id) => <Input id={id} value={draft[key] ?? ''} disabled={busy}
        onChange={(event) => edit({ [key]: event.target.value })} {...options} />;
    return <div className="animate-in fade-in space-y-3 rounded-lg border border-border/80 bg-background p-3 duration-150 motion-reduce:animate-none">
        <div className="grid gap-3 sm:grid-cols-2">
            <EditorField label="显示名称">{input('label', { maxLength: 200 })}</EditorField>
            <EditorField label="参数标识">{input('name', { maxLength: 100, className: 'font-mono', spellCheck: false })}</EditorField>
        </div>
        <EditorField label="参数说明（可选）">{input('description', { placeholder: '例如：按人物出现的先后顺序提供参考图' })}</EditorField>
        <EditorField label="附件类型">{(id) => <FieldSelect id={id} options={config.kinds} value={draft.kind} disabled={busy}
            onChange={(kind) => edit({ kind, ...variadicSourceFields(graph, target, draft.sourceNodeId, draft.targetGroup, kind) })} />}</EditorField>
        <EditorField label="样板节点">{(id) => <FieldSelect id={id} options={sources.map(({ id: nodeId, label }) => ({ value: nodeId, label: `#${nodeId} · ${label}` }))}
            value={draft.sourceNodeId} disabled={busy} onChange={(sourceNodeId) => edit({
                sourceNodeId, ...variadicSourceFields(graph, target, sourceNodeId, draft.targetGroup, draft.kind),
            })} />}</EditorField>
        <div className="grid gap-3 sm:grid-cols-2">
            <EditorField label="样板写入字段">{(id) => <FieldSelect id={id} value={draft.sourceField} disabled={busy}
                onChange={(sourceField) => edit({ sourceField })}
                options={(source?.fields || []).map((value) => ({ value, label: value }))} />}</EditorField>
            <EditorField label="输出编号（从 0 开始）">{input('sourceOutput', { type: 'number', min: 0, max: 999 })}</EditorField>
        </div>
        <EditorField label="目标输入组">{input('targetGroup', { placeholder: 'ref_images', className: 'font-mono', maxLength: 200, spellCheck: false })}</EditorField>
        <EditorField label="端口名表达式">{input('portPattern', { placeholder: 'ref_image_{i}', className: 'font-mono', maxLength: 128, spellCheck: false })}</EditorField>
        <p className="text-xs leading-5 text-muted-foreground">i 从 0 开始。例：<code>{'ref_image_{i+1}'}</code> 生成 ref_image_1、ref_image_2。支持整数与 + − * // %。</p>
        <div className="grid grid-cols-2 gap-3">
            <EditorField label="附件最少数量">{input('minItems', { type: 'number', min: 0, max: config.maxItems })}</EditorField>
            <EditorField label="附件最多数量">{input('maxItems', { type: 'number', min: 1, max: config.maxItems, placeholder: '按目标节点' })}</EditorField>
        </div>
        <label className="flex items-center justify-between gap-2 text-sm">
            <span>替换该输入组的原有连线</span>
            <Switch checked={draft.replaceExisting} disabled={busy} onCheckedChange={(replaceExisting) => edit({ replaceExisting })} />
        </label>
        <div className="min-w-0 space-y-1 text-xs" aria-live="polite">
            {preview && <p className="break-all text-muted-foreground">端口预览：{preview.join('、')}</p>}
            {error && <p className="text-destructive">{error}</p>}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>取消</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => void checkRule(false)} disabled={busy}>预览端口</Button>
            <Button type="button" size="sm" onClick={() => void checkRule(true)} disabled={busy}>
                {busy ? <Spinner /> : <Check />}应用规则
            </Button>
        </div>
    </div>;
}

export default function ComfyVariadicEditor({ graph, target, context, disabled, onChange }) {
    const config = graph.variadicEditor;
    const rules = graph.variadicBindings || [];
    const selected = rules.filter(({ targetNodeId }) => String(targetNodeId) === target);
    const [active, setActive] = useState(null);
    const sources = variadicSources(graph, target);
    const canEdit = !disabled && config.previewEndpoint && context?.api && sources.length > 0;
    return <section className="space-y-3 rounded-xl border bg-muted/20 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 text-sm font-medium"><Braces className="size-4" />可变入参</h4>
            {canEdit && !active && <Button type="button" size="sm" variant="outline"
                onClick={() => setActive({ rule: suggestVariadicRule(graph, target, config.kinds[0].value) })}>
                <Plus />添加
            </Button>}
        </div>
        <p className="text-xs leading-5 text-muted-foreground">{sources.length
            ? '目标节点须支持自动增长输入组。按附件顺序克隆样板并接线，其他连接保持原样。'
            : '需要先在工作流中保留一个有文件名字段的样板节点。'}</p>
        {selected.map((rule) => <div className="flex min-w-0 items-center gap-1 rounded-lg border bg-background py-1 pl-2 pr-1" key={rule.name}>
            <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-medium">{rule.label}</p>
                <p className="break-all font-mono text-xs text-muted-foreground">#{rule.sourceNodeId} → {rule.targetGroup}.{rule.portPattern}</p>
            </div>
            {canEdit && <>
                <Button type="button" variant="ghost" size="icon" className="size-8" aria-label={`编辑${rule.label}`} disabled={Boolean(active)}
                    onClick={() => setActive({ rule, originalName: rule.name })}><Pencil /></Button>
                <Button type="button" variant="ghost" size="icon" className="size-8 text-destructive" aria-label={`移除${rule.label}`} disabled={Boolean(active)}
                    onClick={() => onChange(rules.filter((entry) => entry !== rule))}><Trash2 /></Button>
            </>}
        </div>)}
        {active && canEdit && <RuleForm draft={active.rule} originalName={active.originalName}
            graph={graph} config={config} api={context.api} target={target} sources={sources}
            onCancel={() => setActive(null)} onSave={(rule) => {
                onChange(active.originalName ? rules.map((entry) => entry.name === active.originalName ? rule : entry) : [...rules, rule]);
                setActive(null);
            }} />}
    </section>;
}
