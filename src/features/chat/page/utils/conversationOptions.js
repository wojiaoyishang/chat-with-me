const dedicated = new Set(['avatarModelId', 'workspaceId', 'workspaceIds']);

export function conversationOptionPatch(change) {
    const patch = change?.patch ?? (change?.path?.length === 1 ? {[change.path[0]]: change.value} : {});
    return Object.fromEntries(Object.entries(patch).filter(([key]) => !dedicated.has(key)));
}

// Each conversation has its own serialized writer. An acknowledgement or WS
// snapshot may update saved values, but must not overwrite a newer local edit.
export class ConversationOptionsWriter {
    constructor({ save, onValues, onError }) {
        this.save = save;
        this.onValues = onValues;
        this.onError = onError;
        this.revision = -1;
        this.options = {};
        this.pending = {};
        this.inflight = null;
        this.running = null;
        this.timer = null;
        this.draft = {};
        this.applying = false;
        this.failed = false;
        this.listeners = new Set();
        this.state = {count: 0, applying: false, failed: false};
    }

    subscribe = (listener) => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };

    snapshot = () => this.state;

    notify() {
        const count = Object.keys({...this.draft, ...(this.failed && this.pending)}).length;
        this.state = {count, applying: this.applying, failed: this.failed};
        this.listeners.forEach((listener) => listener());
    }

    // Stage the whole rule-generated patch together (e.g. changing the model
    // resets both effort selectors). Live controls still use the ordinary queue.
    change(change, fields, active) {
        const patch = conversationOptionPatch(change);
        const keys = Object.keys(patch);
        if (!keys.length) return;
        const deferred = fields.some((field) => field.applyAt === 'request' && keys.includes(field.name));
        if (deferred && (active || this.applying || Object.keys(this.draft).length)) {
            const base = {...this.options, ...this.inflight, ...this.pending};
            for (const key of keys) {
                if (!Object.hasOwn(base, key)) {
                    const field = fields.find((item) => item.name === key);
                    base[key] = field?.defaultNull ? null : field?.default;
                }
                if (JSON.stringify(base[key]) === JSON.stringify(patch[key])) delete this.draft[key];
                else this.draft[key] = patch[key];
            }
            this.notify();
            return;
        }
        const live = fields.find((field) => field.applyAt === 'live' && keys.includes(field.name));
        if (live) {
            // Coalesce typing and slider changes, but send switches and selections immediately.
            this.edit(patch, live.type === 'text' ? 200 : live.type === 'number' ? 100 : 0);
            return;
        }
        this.edit(patch, keys.some((key) => key.startsWith('botForward')) || typeof change.value !== 'string' ? 0 : 200);
    }

    discard() {
        if (this.applying) return;
        this.draft = {};
        this.notify();
        this.onValues({...this.options, ...this.inflight, ...this.pending});
    }

    apply(snapshot) {
        const revision = Number(snapshot.revision ?? 0);
        if (revision >= this.revision) {
            this.revision = revision;
            this.options = { ...this.options, ...snapshot.options };
        }
        this.onValues({ ...this.options, ...this.inflight, ...this.pending, ...this.draft });
    }

    edit(patch, delay = 0) {
        this.pending = { ...this.pending, ...patch };
        clearTimeout(this.timer);
        if (delay) this.timer = setTimeout(() => { void this.flush().catch(() => {}); }, delay);
        else void this.flush().catch(() => {});
    }

    flush({applyDraft = false, initial} = {}) {
        // A newly created conversation has no GET snapshot before its first turn.
        if (initial && this.revision < 0) {
            this.options = {...initial};
            this.revision = 0;
        }
        clearTimeout(this.timer);
        this.timer = null;
        if (applyDraft && (this.failed || Object.keys(this.draft).length)) {
            this.pending = {...this.pending, ...this.draft};
            this.draft = {};
            this.applying = true;
            this.notify();
        }
        if (this.running) return this.running;
        if (!Object.keys(this.pending).length) return Promise.resolve();
        this.running = this.drain().finally(() => {
            this.running = null;
            this.applying = false;
            this.notify();
            // An edit can arrive just after drain's last synchronous check.
            if (!this.failed && Object.keys(this.pending).length) return this.flush();
        });
        return this.running;
    }

    async drain() {
        while (Object.keys(this.pending).length) {
            const patch = this.pending;
            this.pending = {};
            this.inflight = patch;
            try {
                const snapshot = await this.save(patch);
                this.inflight = null;
                this.failed = false;
                this.apply(snapshot);
            } catch (error) {
                this.inflight = null;
                this.pending = { ...patch, ...this.pending };
                this.failed = true;
                this.onError(error);
                throw error;
            }
        }
    }
}
