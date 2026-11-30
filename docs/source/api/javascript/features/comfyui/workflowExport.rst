src/features/comfyui/workflowExport 模块
====================================================================================

.. js:module:: src/features/comfyui/workflowExport

A native canvas keeps its layout. A bundle keeps the CWM rules as well.

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/comfyui/workflowExport.js``
* **模块标识**：``src/features/comfyui/workflowExport``
* **顶层函数/组件/Hook**：7
* **类**：0
* **局部函数与匿名回调**：8

主要依赖
--------------------------------------------------------------------------------

``../../components/configuration/nodeGraphModel.js``、``./bindingModel.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:289:591:FUNCTION

.. js:function:: printable(value, xmlWhitespace)

   实现 ``printable`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``9``—``13`` 行。

   **参数**

   ``value``
      待读取、转换或校验的值。

   ``xmlWhitespace`` （默认值 ``false``）
      调用方传入的 ``xmlWhitespace`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``Array.from(String(value ?? '')).filter((character) => { const code = character.codePointAt(0); if (code < 32) return xm…``、``Array.from(String(value ?? '')).filter``、``Array.from``、``String``。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:605:779:FUNCTION

.. js:function:: xml(value)

   实现 ``xml`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``15``—``18`` 行。

   **参数**

   ``value``
      待读取、转换或校验的值。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``printable(value, true) .replace``、``printable``。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:799:959:FUNCTION

.. js:function:: shortText(value, max)

   实现 ``shortText`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``20``—``23`` 行。

   **参数**

   ``value``
      待读取、转换或校验的值。

   ``max``
      调用方传入的 ``max`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``chars.length > max ? \x60${chars.slice(0, max - 1).join('')}…\x60 : chars.join('')``。

   **主要协作调用**：``Array.from``、``String``、``chars.slice(0, max - 1).join``、``chars.slice``、``chars.join``。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:981:1086:FUNCTION

.. js:function:: nativeNodes(graph)

   实现 ``nativeNodes`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``25``—``25`` 行。

   **参数**

   ``graph``
      调用方传入的 ``graph`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``(graph.uiWorkflow?.nodes || []).filter``。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:1087:1376:FUNCTION

.. js:function:: canExportComfyWorkflow(graph, format)

   实现 ``canExportComfyWorkflow`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``27``—``31`` 行。

   **参数**

   ``graph``
      调用方传入的 ``graph`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``format``
      调用方传入的 ``format`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``scopedGraph(graph).nodes.length > 0``、``nativeNodes(graph).length > 0``、``['api', 'bundle'].includes(format) && Object.keys(graph.prompt || {}).length > 0``。

   **主要协作调用**：``scopedGraph``、``nativeNodes``、``['api', 'bundle'].includes``、``Object.keys``。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:1376:3826:FUNCTION

.. js:function:: flowchartSvg(graph, title)

   实现 ``flowchartSvg`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``33``—``67`` 行。

   **参数**

   ``graph``
      调用方传入的 ``graph`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``title``
      调用方传入的 ``title`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``\x60<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${right - left} ${bottom - top}" role="img" aria-labelledby="title"> <title id="title">${xml(title)}</title> <rect…``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。

   **主要协作调用**：``scopedGraph``、``layoutGraph``、``root.nodes.every``、``nodes.map``、``nodes.reduce``、``root.edges.map``、``xml``、``shortText``、``wires.join``、``cards.join``。

   **内部回调数量**：5。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:3826:5026:FUNCTION

.. js:function:: buildComfyWorkflowExport(graph, format, name)

   A native canvas keeps its layout. A bundle keeps the CWM rules as well.

   **性质**：同步函数；导出 API；源码第 ``70``—``91`` 行。

   **参数**

   ``graph``
      调用方传入的 ``graph`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``format``
      调用方传入的 ``format`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``name``
      调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{ filename: \x60${base}.svg\x60, type: 'image/svg+xml;charset=utf-8', text: flowchartSvg(graph, name || 'ComfyUI 工作流'), }``、``{ filename: \x60${base}.${format}.json\x60, type: 'application/json;charset=utf-8', text: JSON.stringify(data, null, 2) }``。

   **显式抛出**：``new Error('当前工作流没有可导出的此类内容。')``。

   **主要协作调用**：``canExportComfyWorkflow``、``printable(name || 'ComfyUI 工作流').trim().replace(/[<>:"/\\|?*]/g, '_') .replace(/[. ]+$/g, '').slice``、``printable(name || 'ComfyUI 工作流').trim().replace(/[<>:"/\\|?*]/g, '_') .replace``、``printable(name || 'ComfyUI 工作流').trim().replace``、``printable(name || 'ComfyUI 工作流').trim``、``printable``、``flowchartSvg``、``nativeNodes``、``prepareBindingsForSave``、``JSON.stringify``。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:363:581:FUNCTION

.. rubric:: ``Array.from(String(value ?? '')).filter callback @ 9``

.. code-block:: javascript

   Array.from(String(value ?? '')).filter callback @ 9(character)

作为 ``Array.from(String(value ?? '')).filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``9``—``13`` 行；所属函数 ``printable``。

**参数**

``character``
   调用方传入的 ``character`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``xmlWhitespace && [9, 10, 13].includes(code)``、``code !== 0xfffe && code !== 0xffff && !(code >= 0xd800 && code <= 0xdfff)``。

**主要协作调用**：``character.codePointAt``、``[9, 10, 13].includes``。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:664:778:FUNCTION

.. rubric:: ``printable(value, true) .replace callback @ 16``

.. code-block:: javascript

   printable(value, true) .replace callback @ 16(character)

实现 ``printable(value, true) .replace`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``16``—``18`` 行；所属函数 ``xml``。

**参数**

``character``
   调用方传入的 ``character`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:1032:1085:FUNCTION

.. rubric:: ``(graph.uiWorkflow?.nodes || []).filter callback @ 25``

.. code-block:: javascript

   (graph.uiWorkflow?.nodes || []).filter callback @ 25(node)

作为 ``(graph.uiWorkflow?.nodes || []).filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``25``—``25`` 行；所属函数 ``nativeNodes``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:1524:1610:FUNCTION

.. rubric:: ``root.nodes.every callback @ 35``

.. code-block:: javascript

   root.nodes.every callback @ 35({ position })

作为 ``root.nodes.every callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``35``—``36`` 行；所属函数 ``flowchartSvg``。

**参数**

``{ position }``
   调用方传入的 ``position`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``Number.isFinite``。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:1654:1696:FUNCTION

.. rubric:: ``nodes.map callback @ 37``

.. code-block:: javascript

   nodes.map callback @ 37(node)

作为 ``nodes.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``37``—``37`` 行；所属函数 ``flowchartSvg``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:1732:1937:FUNCTION

.. rubric:: ``nodes.reduce callback @ 38``

.. code-block:: javascript

   nodes.reduce callback @ 38(box, { position: { x, y } })

作为 ``nodes.reduce callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``38``—``41`` 行；所属函数 ``flowchartSvg``。

**参数**

``box``
   调用方传入的 ``box`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``{ position: { x, y } }``
   调用方传入的 ``position: x, y`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``Math.min``、``Math.max``。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:2193:2665:FUNCTION

.. rubric:: ``root.edges.map callback @ 44``

.. code-block:: javascript

   root.edges.map callback @ 44(edge)

作为 ``root.edges.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``44``—``50`` 行；所属函数 ``flowchartSvg``。

**参数**

``edge``
   调用方传入的 ``edge`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``\x60<path d="M ${x1} ${y1} C ${x1 + bend} ${y1},${x2 - bend} ${y2},${x2} ${y2}"><title>${xml(edge.targetHandle)}</title></path>\x60``。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``positions.get``、``String``、``Math.max``、``Math.min``、``Math.abs``、``xml``。

.. CWM-AST-FUNCTION src/features/comfyui/workflowExport.js:2696:3263:FUNCTION

.. rubric:: ``nodes.map callback @ 51``

.. code-block:: javascript

   nodes.map callback @ 51(node)

作为 ``nodes.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``51``—``58`` 行；所属函数 ``flowchartSvg``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``\x60<g transform="translate(${node.position.x} ${node.position.y})"><title>${xml(title)} · ${xml(subtitle)}</title> <rect width="${NODE_WIDTH}" height="${NODE_HEIGHT}" rx="10" fill="…``。

**主要协作调用**：``xml``、``shortText``。
