import {Circle, CircleCheck, CircleDot, CirclePause, CircleSlash, ListChecks} from 'lucide-react';

export default function ExecutionPlan({items, content}) {
    if (content) {
        try {
            items = JSON.parse(content);
        } catch {
            return null;
        }
    }
    if (!Array.isArray(items) || !items.length || items.some(item => typeof item?.text !== 'string')) return null;
    const done = items.filter(item => item.status === 'completed').length;
    const cancelled = items.filter(item => item.status === 'cancelled').length;
    return <section className="my-3 min-w-0 rounded-xl border bg-muted/20 p-3 text-sm" aria-label="任务计划表">
        <div className="flex items-center gap-2 font-medium">
            <ListChecks className="size-4" />任务计划表
            <span className="ml-auto text-xs tabular-nums text-muted-foreground" aria-live="polite">
                已完成 {done} / {items.length}{cancelled > 0 && ` · 已放弃 ${cancelled}`}
            </span>
        </div>
        <progress className="mt-2 block h-1 w-full overflow-hidden rounded-full accent-primary"
            value={done} max={items.length} aria-label="计划进度" />
        <div className="mt-3 space-y-2">
            {items.map(({id, text, status, note}) => {
                const completed = status === 'completed';
                const active = status === 'in_progress';
                const skipped = status === 'cancelled';
                const blocked = status === 'blocked';
                const Icon = completed ? CircleCheck : active ? CircleDot : skipped ? CircleSlash : blocked ? CirclePause : Circle;
                const label = active ? '进行中' : blocked ? '已阻塞' : skipped ? '已放弃' : '';
                const color = active ? 'text-primary font-medium' : blocked ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground';
                return <div key={id} className={`flex items-start gap-2 transition-colors ${color}`}>
                    <Icon className={`mt-0.5 size-4 shrink-0 ${completed ? 'text-emerald-500' : ''}`} />
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                        {!label && <span className="sr-only">{completed ? '已完成' : '待处理'}：</span>}
                        <span className={skipped ? 'line-through' : ''}>{text}</span>
                        {typeof note === 'string' && note && <div className="mt-1 text-xs font-normal">
                            {blocked || skipped ? '原因' : completed ? '结果' : '备注'}：{note}
                        </div>}
                    </div>
                    {label && <span className="ml-auto shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs">{label}</span>}
                </div>;
            })}
        </div>
    </section>;
}
