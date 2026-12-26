import {lazy, Suspense, useEffect, useState} from 'react';
import {getBackendConnection, subscribeBackend} from '@/runtime/backend/connection.js';
import {COMPACTION_OPEN} from './compactionRuns.js';

const CompactionRunsDialog = lazy(() => import('./CompactionRunsDialog.jsx'));

export default function CompactionRunHost() {
    const [target, setTarget] = useState(null);
    useEffect(() => {
        const open = ({detail}) => {
            if (detail?.conversationId || detail?.runId) setTarget({...detail, epoch: getBackendConnection().epoch});
        };
        const off = subscribeBackend(() => setTarget(current => current?.epoch === getBackendConnection().epoch ? current : null));
        window.addEventListener(COMPACTION_OPEN, open);
        return () => {
            window.removeEventListener(COMPACTION_OPEN, open);
            off();
        };
    }, []);
    return target && <Suspense fallback={null}>
        <CompactionRunsDialog key={target.runId || target.conversationId} {...target} onClose={() => setTarget(null)} />
    </Suspense>;
}
