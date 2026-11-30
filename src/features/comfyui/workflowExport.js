import { layoutGraph, scopedGraph } from '../../components/configuration/nodeGraphModel.js';
import { prepareBindingsForSave } from './bindingModel.js';

const BUNDLE_FORMAT = 'cwm.comfyui.workflow.v1';
const NODE_WIDTH = 224;
const NODE_HEIGHT = 72;
const PADDING = 32;

const printable = (value, xmlWhitespace = false) => Array.from(String(value ?? '')).filter((character) => {
    const code = character.codePointAt(0);
    if (code < 32) return xmlWhitespace && [9, 10, 13].includes(code);
    return code !== 0xfffe && code !== 0xffff && !(code >= 0xd800 && code <= 0xdfff);
}).join('');

const xml = (value) => printable(value, true)
    .replace(/[<>&"']/g, (character) => ({
        '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
    })[character]);

const shortText = (value, max) => {
    const chars = Array.from(String(value ?? ''));
    return chars.length > max ? `${chars.slice(0, max - 1).join('')}…` : chars.join('');
};

const nativeNodes = (graph) => (graph.uiWorkflow?.nodes || []).filter((node) => typeof node?.type === 'string' && node.type);

export function canExportComfyWorkflow(graph, format) {
    if (format === 'svg') return scopedGraph(graph).nodes.length > 0;
    if (format === 'canvas') return nativeNodes(graph).length > 0;
    return ['api', 'bundle'].includes(format) && Object.keys(graph.prompt || {}).length > 0;
}

function flowchartSvg(graph, title) {
    const root = scopedGraph(graph);
    const nodes = layoutGraph(root.nodes, root.edges, root.nodes.every(({ position }) =>
        Number.isFinite(position?.x) && Number.isFinite(position?.y)));
    const positions = new Map(nodes.map((node) => [String(node.id), node.position]));
    const bounds = nodes.reduce((box, { position: { x, y } }) => ({
        left: Math.min(box.left, x), top: Math.min(box.top, y),
        right: Math.max(box.right, x + NODE_WIDTH), bottom: Math.max(box.bottom, y + NODE_HEIGHT),
    }), { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity });
    const left = bounds.left - PADDING, right = bounds.right + PADDING;
    const top = bounds.top - 2 * PADDING, bottom = bounds.bottom + PADDING;
    const wires = root.edges.map((edge) => {
        const source = positions.get(String(edge.source)), target = positions.get(String(edge.target));
        const x1 = source.x + NODE_WIDTH, y1 = source.y + NODE_HEIGHT / 2;
        const x2 = target.x, y2 = target.y + NODE_HEIGHT / 2;
        const bend = Math.max(24, Math.min(80, Math.abs(x2 - x1) / 2));
        return `<path d="M ${x1} ${y1} C ${x1 + bend} ${y1},${x2 - bend} ${y2},${x2} ${y2}"><title>${xml(edge.targetHandle)}</title></path>`;
    });
    const cards = nodes.map((node) => {
        const title = node.title || node.label || `#${node.id}`;
        const subtitle = `#${node.id} · ${node.subgraphId ? '子图' : node.classType || ''}`;
        return `<g transform="translate(${node.position.x} ${node.position.y})"><title>${xml(title)} · ${xml(subtitle)}</title>
<rect width="${NODE_WIDTH}" height="${NODE_HEIGHT}" rx="10" fill="#fff" stroke="#94a3b8"/>
<text x="12" y="29" style="font-weight:600">${xml(shortText(title, 15))}</text>
<text x="12" y="54" font-size="11" fill="#475569">${xml(shortText(subtitle, 30))}</text></g>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${right - left} ${bottom - top}" role="img" aria-labelledby="title">
<title id="title">${xml(title)}</title>
<rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" fill="#f1f5f9"/>
<g font-family="system-ui, sans-serif" fill="#0f172a">
<text x="${bounds.left}" y="${top + 35}" font-size="20" style="font-weight:700">${xml(shortText(title, 15))}</text>
<g fill="none" stroke="#64748b" stroke-width="1.5">${wires.join('\n')}</g>
${cards.join('\n')}
</g></svg>`;
}

/** A native canvas keeps its layout. A bundle keeps the CWM rules as well. */
export function buildComfyWorkflowExport(graph, format, name) {
    if (!canExportComfyWorkflow(graph, format)) throw new Error('当前工作流没有可导出的此类内容。');
    const base = printable(name || 'ComfyUI 工作流').trim().replace(/[<>:"/\\|?*]/g, '_')
        .replace(/[. ]+$/g, '').slice(0, 100) || 'workflow';
    if (format === 'svg') return {
        filename: `${base}.svg`, type: 'image/svg+xml;charset=utf-8', text: flowchartSvg(graph, name || 'ComfyUI 工作流'),
    };
    let data = graph.prompt;
    if (format === 'canvas') {
        const { _cwm: layout, ...canvas } = graph.uiWorkflow;
        void layout;
        data = { ...canvas, nodes: nativeNodes(graph) };
    } else if (format === 'bundle') data = {
        format: BUNDLE_FORMAT,
        prompt: graph.prompt,
        uiWorkflow: graph.uiWorkflow ?? null,
        bindings: prepareBindingsForSave(graph.bindings || []),
        variadicBindings: graph.variadicBindings || [],
        outputBindings: graph.outputBindings || [],
    };
    return { filename: `${base}.${format}.json`, type: 'application/json;charset=utf-8', text: JSON.stringify(data, null, 2) };
}
