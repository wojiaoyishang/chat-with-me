// All entry points share one viewer. Keep the event ephemeral: no trace or
// conversation identifiers survive a dashboard/account switch.
export const COMPACTION_OPEN = 'cwm:open-compaction-runs';
export const COMPACTION_START = 'cwm:start-compaction';
export function openHistoryCompaction(conversationId) {
    if (conversationId) window.dispatchEvent(new window.CustomEvent(COMPACTION_START, {detail: {conversationId}}));
}

export function openCompactionRuns({conversationId, runId} = {}) {
    if (!conversationId && !runId) return;
    window.dispatchEvent(new window.CustomEvent(COMPACTION_OPEN, {detail: {conversationId, runId}}));
}

export const levels = {auto: '自动', light: '轻度', standard: '标准', deep: '深度'};
export const kinds = {auto: '自动压缩', manual: '单条消息', batch: '批量压缩', tool: '工具结果', task: '任务内压缩', llm: '模型提交'};
export const stages = {
    queued: '排队中', planning: '准备上下文', preparing: '准备上下文', compressing: '正在压缩',
    generating: '生成摘要', submitting: '提交摘要', validating: '验证摘要', committing: '应用摘要',
};
export const statuses = {
    running: '进行中', completed: '已完成', skipped: '已跳过', discarded: '未应用',
    cancelled: '已取消', failed: '压缩失败', queued: '排队中',
};

export function levelLabel(run) {
    if (run.handwritten) return '手动摘要';
    const requested = levels[run.level] || levels.auto;
    const selected = levels[run.selectedLevel];
    return selected && selected !== requested ? `${requested} → ${selected}` : requested;
}

export const isRunning = run => run?.status === 'running' || run?.status === 'queued';
export const tokenCount = n => Number.isFinite(n) ? n.toLocaleString() : '—';

// Poll only the open detail. A lost HTTP response can be retried from the last
// accepted sequence; loading the next page must not restart the model trace.
export function mergeRunPage(previous, page) {
    let after = previous.after;
    const entries = page.events?.length ? previous.entries.slice() : previous.entries;
    for (const event of page.events || []) {
        if (!Number.isInteger(event.seq) || event.seq <= after) continue;
        after = event.seq;
        const last = entries.at(-1);
        if (['thinking_delta', 'text_delta', 'tool_delta'].includes(event.kind) && last?.kind === event.kind
            && (!event.name || !last.name || event.name === last.name)) {
            entries[entries.length - 1] = {...last, name: last.name || event.name,
                text: (last.text || '') + (event.text || '')};
        } else {
            entries.push(event);
        }
    }
    if (Number.isInteger(page.nextAfter)) after = Math.max(after, page.nextAfter);
    if (page.hasMore && after <= previous.after) throw new Error('压缩记录位置无效，请重试。');
    return {run: page.run, entries, after};
}

// Calls are serialized. Keep a provider usage report (or an older commit marker)
// between the arguments and result, and never match across a new generation.
export function compactionTraceRows(entries) {
    const rows = [];
    for (const entry of entries) {
        const last = rows.at(-1);
        if (entry.kind === 'stage' && entry.stage === 'generating' && entry.round === 1
            && last?.entry.kind === 'stage' && last.entry.stage === 'generating' && !last.entry.round) {
            last.entry = {...last.entry, ...entry};
            continue;
        }
        if (last?.entry.kind === 'tool_delta' && !last.outcome) {
            if (!last.metadata && (entry.kind === 'usage' || (entry.kind === 'stage' && entry.stage === 'committing'))) {
                last.metadata = entry;
                continue;
            }
            if (entry.kind === 'tool_result' && (!entry.name || !last.entry.name || entry.name === last.entry.name)) {
                last.outcome = entry;
                continue;
            }
        }
        rows.push({entry});
    }
    return rows;
}
