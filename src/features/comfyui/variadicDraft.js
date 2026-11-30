const literalFields = (entry) => Object.keys(entry?.inputs || {}).filter((key) => typeof entry.inputs[key] === 'string');

export function variadicSources(graph, target) {
    const labels = new Map((graph.nodes || []).map((node) => [String(node.id), node.title || node.label || node.classType]));
    return Object.entries(graph.prompt || {}).flatMap(([id, entry]) => {
        const fields = literalFields(entry);
        return id !== target && fields.length ? [{ id, fields, label: labels.get(id) || entry.class_type }] : [];
    });
}

function groupExample(graph, target, group) {
    for (const [field, value] of Object.entries(graph.prompt?.[target]?.inputs || {})) {
        const match = field.match(/^(.+)\.([A-Za-z0-9_-]*?)(\d+)([A-Za-z0-9_-]*)$/);
        if (match && (!group || match[1] === group) && Array.isArray(value) && value.length === 2) {
            const [, name, prefix, index, suffix] = match;
            return { group: name, prefix, start: Number(index), suffix, sampleId: String(value[0]), slot: value[1] };
        }
    }
    return null;
}

export function variadicSourceFields(graph, target, source, group, kind) {
    const fields = literalFields(graph.prompt?.[source]);
    const match = groupExample(graph, target, group);
    return {
        sourceField: fields.find((field) => field.toLowerCase() === kind) ||
            fields.find((field) => /image|video|file|path/i.test(field)) || fields[0] || '',
        sourceOutput: match?.sampleId === source ? match.slot : 0,
    };
}

export function suggestVariadicRule(graph, target, firstKind) {
    const taken = new Set((graph.variadicBindings || [])
        .filter((rule) => rule.targetNodeId === target).map((rule) => rule.targetGroup));
    const candidates = Object.keys(graph.prompt?.[target]?.inputs || {})
        .map((name) => name.slice(0, name.lastIndexOf('.')))
        .filter((name) => name && !taken.has(name));
    const match = candidates.length ? groupExample(graph, target, candidates[0]) : null;
    const sources = variadicSources(graph, target);
    const source = sources.find(({ id }) => id === match?.sampleId) || sources[0];
    const kind = source?.fields.some((field) => /^video$/i.test(field)) && !source.fields.some((field) => /^image$/i.test(field))
        ? 'video' : firstKind;
    const used = new Set([...(graph.bindings || []), ...(graph.variadicBindings || [])].map(({ name }) => name));
    const group = match?.group || '';
    const base = group.replace(/[^A-Za-z0-9_]/g, '_').replace(/^[^A-Za-z_]+/, '').slice(0, 90) || (kind === 'video' ? 'reference_videos' : 'reference_images');
    let name = base;
    for (let index = 2; used.has(name); index += 1) name = `${base}_${index}`;
    return {
        name, label: kind === 'video' ? '参考视频' : '参考图', description: '', kind,
        sourceNodeId: source?.id || '',
        ...variadicSourceFields(graph, target, source?.id, group, kind),
        targetNodeId: target, targetGroup: group,
        portPattern: match ? `${match.prefix}{i${match.start ? `+${match.start}` : ''}}${match.suffix}` : 'ref_image_{i}',
        minItems: 0, maxItems: '', replaceExisting: false,
    };
}
