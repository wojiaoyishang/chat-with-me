import { memo } from 'react';
import ExecutionPlan from '@/features/execution/ExecutionPlan.jsx';
import CompactionInlineStatus from '@/features/chat/context/CompactionInlineStatus.jsx';
import {
    BookOpen,
    Code,
    Lightbulb,
    Loader2,
    Wrench,
} from 'lucide-react';

import AgentWidget from './agent/AgentWidget.jsx';
import ErrorBlock from './blocks/ErrorBlock.jsx';
import HtmlBlock from './blocks/HtmlBlock.jsx';
import MarkdownBlock from './blocks/MarkdownBlock.jsx';
import QueuingBlock from './blocks/QueuingBlock.jsx';
import TextBlock from './blocks/TextBlock.jsx';
import ToolCommandBlock from './blocks/ToolCommandBlock.jsx';
import ToolLogBlock from './blocks/ToolLogBlock.jsx';
import './cardBlockAnimations.css';
import { defaultRenderMarkdown } from './constants.jsx';
import StatusWidget from './status/StatusWidget.jsx';
import {ExecutionStatus} from '@/features/execution';
import StoryCard from '@/features/story/StoryCard.jsx';
import WorkspaceTransferCard from '@/features/workspace/components/WorkspaceTransferCard.jsx';
import WidgetHost from './widget/WidgetHost.jsx';
import EscWritingStatus from '@/features/documents/EscWritingStatus.jsx';
import WorkflowTaskStatus from '@/features/workflows/WorkflowTaskStatus.jsx';
import HistorySnapshotBlock from './blocks/HistorySnapshotBlock.jsx';

const CARD_TYPES_WITH_NESTED_MARKDOWN = new Set([
    'markdown',
    'processing',
    'thinking',
    'toolCalling',
    'executionWindowTool',
    'coding',
    'doc',
    'agent',
    'executionStatus',
]);

const shouldCompareRenderContext = (type) => {
    return CARD_TYPES_WITH_NESTED_MARKDOWN.has(type);
};

const UnknownBlock = memo(({type, content}) => {
    return (
        <div className="bg-red-50/40 border border-red-200 p-3 my-2 rounded-md">
            <div className="text-red-700 text-xs mb-1.5 flex items-center gap-1.5">
                <span className="bg-red-200 text-red-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
                    !
                </span>
                <strong>Unknown widget:</strong> {type}
            </div>

            <pre className="text-xs bg-red-50/60 p-2 rounded overflow-x-auto whitespace-pre-wrap">
                {content}
            </pre>
        </div>
    );
}, (prev, next) => {
    return (
        prev.type === next.type &&
        prev.content === next.content
    );
});

UnknownBlock.displayName = 'UnknownBlock';

const CardBlock = memo(({
    content = '',
    id,
    allowTts = false,
    conversationId = null,
    type = 'markdown',
    contextId = '',
    replacement,
    contextStatus = null,
    messageContextState = null,
    messageReadonly = false,
    messageIsLatest = true,
    renderSurface = 'conversation',
    snapshot = false,
    renderMarkdown = defaultRenderMarkdown,
}) => {
    const commonProps = {
        content,
        id,
        allowTts,
        conversationId,
        type,
        contextId,
        replacement,
        contextStatus,
        messageContextState,
        messageReadonly,
        messageIsLatest,
        renderSurface,
        snapshot,
        renderMarkdown,
    };

    if (snapshot && ['executionStatus', 'escStatus', 'workflowTaskStatus', 'workspaceTransfer', 'story', 'widget', 'queuing'].includes(type)) {
        return <HistorySnapshotBlock content={content} type={type} id={id} />;
    }

    switch (type) {
        case 'markdown':
            return (
                <MarkdownBlock
                    {...commonProps}
                />
            );

        case 'text':
            return (
                <TextBlock
                    id={id}
                    content={content}
                />
            );

        case 'html':
            if (snapshot) {
                // Saved HTML may contain inline event handlers that reference the
                // original conversation. Display its source without creating DOM.
                return <TextBlock id={id} content={content} />;
            }
            return (
                <HtmlBlock
                    id={id}
                    content={content}
                />
            );

        case 'toolCommand':
            return (
                <ToolCommandBlock
                    id={id}
                    content={content}
                    snapshot={snapshot}
                    messageReadonly={messageReadonly}
                />
            );

        case 'toolLog':
            return (
                <ToolLogBlock
                    id={id}
                    content={content}
                    snapshot={snapshot}
                />
            );

        case 'processing':
            return (
                <StatusWidget
                    {...commonProps}
                    activeColor="text-blue-600"
                    doneColor="text-green-600"
                    Icon={Loader2}
                    isProcessing={true}
                    title="Processing"
                />
            );

        case 'thinking':
            return (
                <StatusWidget
                    {...commonProps}
                    activeColor="text-indigo-600"
                    doneColor="text-emerald-600"
                    Icon={Lightbulb}
                    title="Thinking"
                />
            );

        case 'toolCalling':
            return (
                <StatusWidget
                    {...commonProps}
                    activeColor="text-amber-600"
                    doneColor="text-emerald-600"
                    Icon={Wrench}
                    title="Tool Calling"
                />
            );

        case 'executionWindowTool':
            if (snapshot) {
                // This is a routing host, whose descendants already contain the
                // individual tool-call headers and expansion controls.
                return <MarkdownBlock {...commonProps} allowTts={false} />;
            }
            // The canonical outer Tool replacement remains attached to the Assistant
            // message so every nested command/log/progress/result update has one data
            // source.  Execution Mode only changes the rendering surface: hide this host in
            // the transcript and render its complete replacement tree in Execution Window.
            if (String(renderSurface || 'conversation').toLowerCase() !== 'execution_window') {
                return null;
            }
            return (
                <MarkdownBlock
                    {...commonProps}
                    allowTts={false}
                />
            );

        case 'coding':
            return (
                <StatusWidget
                    {...commonProps}
                    activeColor="text-purple-600"
                    doneColor="text-green-600"
                    Icon={Code}
                    title="Coding"
                    defaultExpanded={true}
                />
            );

        case 'doc':
            return (
                <StatusWidget
                    {...commonProps}
                    activeColor="text-cyan-600"
                    doneColor="text-teal-600"
                    Icon={BookOpen}
                    title="Writing"
                    defaultExpanded={false}
                />
            );

        case 'agent':
            return (
                <AgentWidget
                    {...commonProps}
                />
            );

        case 'executionPlan':
            return <ExecutionPlan content={content} />;
        case 'executionCompaction':
            return <CompactionInlineStatus content={content} conversationId={conversationId} snapshot={snapshot} />;
        case 'executionStatus':
            return (
                <ExecutionStatus
                    content={content}
                    conversationId={conversationId}
                />
            );

        case 'escStatus':
            return String(renderSurface).toLowerCase() === 'execution_window' ? null : <EscWritingStatus content={content} conversationId={conversationId} />;

        case 'workflowTaskStatus':
            return String(renderSurface).toLowerCase() === 'execution_window' ? null : <WorkflowTaskStatus content={content} />;

        case 'workspaceTransfer':
            return (
                <WorkspaceTransferCard
                    id={id}
                    content={content}
                    variant={String(renderSurface || '').toLowerCase() === 'execution_window' ? 'compact' : 'conversation'}
                />
            );

        case 'story':
            return (
                <StoryCard
                    content={content}
                    conversationId={conversationId}
                />
            );

        case 'widget':
            return (
                <WidgetHost
                    content={content}
                    conversationId={conversationId}
                    messageReadonly={messageReadonly}
                    messageIsLatest={messageIsLatest}
                />
            );

        case 'queuing':
            return <QueuingBlock/>;

        case 'error':
            return <ErrorBlock content={content}/>;

        default:
            return (
                <UnknownBlock
                    type={type}
                    content={content}
                />
            );
    }
}, (prev, next) => {
    if (
        prev.contextId !== next.contextId ||
        prev.content !== next.content ||
        prev.id !== next.id ||
        prev.allowTts !== next.allowTts ||
        prev.conversationId !== next.conversationId ||
        prev.type !== next.type ||
        prev.contextStatus !== next.contextStatus ||
        prev.messageContextState !== next.messageContextState ||
        prev.messageReadonly !== next.messageReadonly ||
        prev.messageIsLatest !== next.messageIsLatest ||
        prev.renderSurface !== next.renderSurface ||
        prev.snapshot !== next.snapshot
    ) {
        return false;
    }

    // Leaf card blocks such as toolLog/toolCommand do not consume replacement or renderMarkdown.
    // During streaming, unrelated replacement object changes should not disturb their DOM.
    if (!shouldCompareRenderContext(prev.type)) {
        return true;
    }

    return (
        prev.replacement === next.replacement &&
        prev.renderMarkdown === next.renderMarkdown
    );
});

CardBlock.displayName = 'CardBlock';

export default CardBlock;
