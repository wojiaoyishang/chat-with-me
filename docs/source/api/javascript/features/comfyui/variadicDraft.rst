src/features/comfyui/variadicDraft 模块
==================================================================================

.. js:module:: src/features/comfyui/variadicDraft

该模块实现 CWM 前端中的组件、Hook、状态或辅助逻辑。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/comfyui/variadicDraft.js``
* **模块标识**：``src/features/comfyui/variadicDraft``
* **顶层函数/组件/Hook**：5
* **类**：0
* **局部函数与匿名回调**：13

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:21:120:FUNCTION

.. js:function:: literalFields(entry)

   实现 ``literalFields`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``1``—``1`` 行。

   **参数**

   ``entry``
      调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``Object.keys(entry?.inputs || {}).filter``、``Object.keys``。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:121:539:FUNCTION

.. js:function:: variadicSources(graph, target)

   实现 ``variadicSources`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``3``—``9`` 行。

   **参数**

   ``graph``
      调用方传入的 ``graph`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``target``
      调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``Object.entries(graph.prompt || {}).flatMap(([id, entry]) => { const fields = literalFields(entry); return id !== target && fields.length ? [{ id, fields, label: labels.get(id) ||…``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。

   **主要协作调用**：``(graph.nodes || []).map``、``Object.entries(graph.prompt || {}).flatMap``、``Object.entries``。

   **内部回调数量**：2。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:539:1073:FUNCTION

.. js:function:: groupExample(graph, target, group)

   实现 ``groupExample`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``11``—``20`` 行。

   **参数**

   ``graph``
      调用方传入的 ``graph`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``target``
      调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``group``
      调用方传入的 ``group`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{ group: name, prefix, start: Number(index), suffix, sampleId: String(value[0]), slot: value[1] }``、``null``。

   **主要协作调用**：``Object.entries``、``field.match``、``Array.isArray``、``Number``、``String``。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:1073:1520:FUNCTION

.. js:function:: variadicSourceFields(graph, target, source, group, kind)

   实现 ``variadicSourceFields`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``22``—``30`` 行。

   **参数**

   ``graph``
      调用方传入的 ``graph`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``target``
      调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``source``
      调用方传入的 ``source`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``group``
      调用方传入的 ``group`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``kind``
      调用方传入的 ``kind`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{ sourceField: fields.find((field) => field.toLowerCase() === kind) || fields.find((field) => /image|video|file|path/i.test(field)) || fields[0] || '', sourceOutput: match?.sample…``。

   **主要协作调用**：``literalFields``、``groupExample``、``fields.find``。

   **内部回调数量**：2。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:1520:3162:FUNCTION

.. js:function:: suggestVariadicRule(graph, target, firstKind)

   实现 ``suggestVariadicRule`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``32``—``56`` 行。

   **参数**

   ``graph``
      调用方传入的 ``graph`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``target``
      调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``firstKind``
      调用方传入的 ``firstKind`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{ name, label: kind === 'video' ? '参考视频' : '参考图', description: '', kind, sourceNodeId: source?.id || '', ...variadicSourceFields(graph, target, source?.id, group, kind), targetNod…``。

   **主要协作调用**：``(graph.variadicBindings || []) .filter((rule) => rule.targetNodeId === target).map``、``(graph.variadicBindings || []) .filter``、``Object.keys(graph.prompt?.[target]?.inputs || {}) .map((name) => name.slice(0, name.lastIndexOf('.'))) .filter``、``Object.keys(graph.prompt?.[target]?.inputs || {}) .map``、``Object.keys``、``groupExample``、``variadicSources``、``sources.find``、``source?.fields.some``、``source.fields.some``、``[...(graph.bindings || []), ...(graph.variadicBindings || [])].map``、``group.replace(/[^A-Za-z0-9_]/g, '_').replace(/^[^A-Za-z_]+/, '').slice``。

   **内部回调数量**：8。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:73:119:FUNCTION

.. rubric:: ``Object.keys(entry?.inputs || {}).filter callback @ 1``

.. code-block:: javascript

   Object.keys(entry?.inputs || {}).filter callback @ 1(key)

作为 ``Object.keys(entry?.inputs || {}).filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``1``—``1`` 行；所属函数 ``literalFields``。

**参数**

``key``
   调用方传入的 ``key`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:223:294:FUNCTION

.. rubric:: ``(graph.nodes || []).map callback @ 4``

.. code-block:: javascript

   (graph.nodes || []).map callback @ 4(node)

作为 ``(graph.nodes || []).map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``4``—``4`` 行；所属函数 ``variadicSources``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:352:535:FUNCTION

.. rubric:: ``Object.entries(graph.prompt || {}).flatMap callback @ 5``

.. code-block:: javascript

   Object.entries(graph.prompt || {}).flatMap callback @ 5([id, entry])

实现 ``Object.entries(graph.prompt || {}).flatMap`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``5``—``8`` 行；所属函数 ``variadicSources``。

**参数**

``[id, entry]``
   调用方传入的 ``id, entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``id !== target && fields.length ? [{ id, fields, label: labels.get(id) || entry.class_type }] : []``。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``literalFields``、``labels.get``。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:1308:1347:FUNCTION

.. rubric:: ``fields.find callback @ 26``

.. code-block:: javascript

   fields.find callback @ 26(field)

作为 ``fields.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``26``—``26`` 行；所属函数 ``variadicSourceFields``。

**参数**

``field``
   调用方传入的 ``field`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``field.toLowerCase``。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:1376:1423:FUNCTION

.. rubric:: ``fields.find callback @ 27``

.. code-block:: javascript

   fields.find callback @ 27(field)

作为 ``fields.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``27``—``27`` 行；所属函数 ``variadicSourceFields``。

**参数**

``field``
   调用方传入的 ``field`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``/image|video|file|path/i.test``。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:1659:1697:FUNCTION

.. rubric:: ``(graph.variadicBindings || []) .filter callback @ 34``

.. code-block:: javascript

   (graph.variadicBindings || []) .filter callback @ 34(rule)

作为 ``(graph.variadicBindings || []) .filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``34``—``34`` 行；所属函数 ``suggestVariadicRule``。

**参数**

``rule``
   调用方传入的 ``rule`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:1703:1729:FUNCTION

.. rubric:: ``(graph.variadicBindings || []) .filter((rule) => rule.targetNodeId === target).map callback @ 34``

.. code-block:: javascript

   (graph.variadicBindings || []) .filter((rule) => rule.targetNodeId === target).map callback @ 34(rule)

作为 ``(graph.variadicBindings || []) .filter((rule) => rule.targetNodeId === target).map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``34``—``34`` 行；所属函数 ``suggestVariadicRule``。

**参数**

``rule``
   调用方传入的 ``rule`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:1819:1865:FUNCTION

.. rubric:: ``Object.keys(graph.prompt?.[target]?.inputs || {}) .map callback @ 36``

.. code-block:: javascript

   Object.keys(graph.prompt?.[target]?.inputs || {}) .map callback @ 36(name)

作为 ``Object.keys(graph.prompt?.[target]?.inputs || {}) .map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``36``—``36`` 行；所属函数 ``suggestVariadicRule``。

**参数**

``name``
   调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``name.slice``、``name.lastIndexOf``。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:1883:1917:FUNCTION

.. rubric:: ``Object.keys(graph.prompt?.[target]?.inputs || {}) .map((name) => name.slice(0, name.lastIndexOf('.'))) .filter callback @ 37``

.. code-block:: javascript

   Object.keys(graph.prompt?.[target]?.inputs || {}) .map((name) => name.slice(0, name.lastIndexOf('.'))) .filter callback @ 37(name)

作为 ``Object.keys(graph.prompt?.[target]?.inputs || {}) .map((name) => name.slice(0, name.lastIndexOf('.'))) .filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``37``—``37`` 行；所属函数 ``suggestVariadicRule``。

**参数**

``name``
   调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``taken.has``。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:2093:2127:FUNCTION

.. rubric:: ``sources.find callback @ 40``

.. code-block:: javascript

   sources.find callback @ 40({ id })

作为 ``sources.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``40``—``40`` 行；所属函数 ``suggestVariadicRule``。

**参数**

``{ id }``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:2181:2214:FUNCTION

.. rubric:: ``source?.fields.some callback @ 41``

.. code-block:: javascript

   source?.fields.some callback @ 41(field)

作为 ``source?.fields.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``41``—``41`` 行；所属函数 ``suggestVariadicRule``。

**参数**

``field``
   调用方传入的 ``field`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``/^video$/i.test``。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:2239:2272:FUNCTION

.. rubric:: ``source.fields.some callback @ 41``

.. code-block:: javascript

   source.fields.some callback @ 41(field)

作为 ``source.fields.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``41``—``41`` 行；所属函数 ``suggestVariadicRule``。

**参数**

``field``
   调用方传入的 ``field`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``/^image$/i.test``。

.. CWM-AST-FUNCTION src/features/comfyui/variadicDraft.js:2397:2415:FUNCTION

.. rubric:: ``[...(graph.bindings || []), ...(graph.variadicBindings || [])].map callback @ 43``

.. code-block:: javascript

   [...(graph.bindings || []), ...(graph.variadicBindings || [])].map callback @ 43({ name })

作为 ``[...(graph.bindings || []), ...(graph.variadicBindings || [])].map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``43``—``43`` 行；所属函数 ``suggestVariadicRule``。

**参数**

``{ name }``
   调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。
