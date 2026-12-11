const runningStatuses = new Set(['compressing', 'committing']);

const waitForPoll = signal => new Promise(resolve => {
    const finish = () => {
        clearTimeout(timer);
        signal.removeEventListener('abort', finish);
        resolve();
    };
    const timer = setTimeout(finish, 1500);
    signal.addEventListener('abort', finish, {once: true});
    if (signal.aborted) finish();
});

/** Poll the Worker job shared by single and batch context compression. */
export async function watchCompactionJob({initialState, read, signal, active, onState, invalidResponse, failed}) {
    const jobId = initialState?.jobId;
    if (!jobId) throw new Error(invalidResponse);
    let state = initialState;
    onState(state);
    while (runningStatuses.has(state.status)) {
        await waitForPoll(signal);
        if (!active()) return null;
        const next = await read(jobId);
        if (!active()) return null;
        if (next?.jobId !== jobId) throw new Error(invalidResponse);
        if (next.status !== state.status) onState(next);
        state = next;
    }
    if (state.status !== 'completed') throw new Error(state.error || failed);
    return state.result;
}
