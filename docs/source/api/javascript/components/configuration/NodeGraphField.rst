src/components/configuration/NodeGraphField 模块
====================================================================================================

.. js:module:: src/components/configuration/NodeGraphField

A generic graph-valued form control. The server supplies all field, binding and output policies; the client owns only visual navigation and interaction.

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/components/configuration/NodeGraphField.jsx``
* **模块标识**：``src/components/configuration/NodeGraphField``
* **顶层函数/组件/Hook**：4
* **类**：0
* **局部函数与匿名回调**：67

主要依赖
--------------------------------------------------------------------------------

``react``、``@xyflow/react``、``lucide-react``、``sonner``、``@/components/ui/badge``、``@/components/ui/button``、``@/components/ui/checkbox``、``@/components/ui/dialog``、``@/components/ui/dropdown-menu``、``@/components/ui/input``、``@/components/ui/select``、``@/components/ui/switch``、``@/features/comfyui/ComfyVariadicEditor.jsx``、``@/features/comfyui/workflowExport.js``、``@/lib/downloadBlob.js``、``./nodeGraphModel.js``、``@xyflow/react/dist/style.css``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:1562:1694:FUNCTION

.. js:function:: preview(value)

   实现 ``preview`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``66``—``69`` 行。

   **参数**

   ``value``
      待读取、转换或校验的值。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``String(typeof value === "object" ? JSON.stringify(value) : (value ?? "")) .replace(/\s+/g, " ") .slice``、``String(typeof value === "object" ? JSON.stringify(value) : (value ?? "")) .replace``、``String``、``JSON.stringify``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:1695:4196:FUNCTION

.. js:function:: DiagramNode({ data, selected })

   渲染 ``DiagramNode`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；模块内部入口；源码第 ``71``—``147`` 行。

   **参数**

   ``{ data, selected }``
      调用方传入的 ``data, selected`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``( <div className={\x60w-56 rounded-xl border bg-card p-3 shadow-sm ${selected ? "border-primary ring-2 ring-primary/15" : "border-border"}\x60} > {data.targets.map((id, index) => ( <Han…``。

   **主要协作调用**：``data.targets.map``、``data.sources.map``、``(data.node.inputs || []) .filter((field) => !field.linked) .slice(0, 2) .map``、``(data.node.inputs || []) .filter((field) => !field.linked) .slice``、``(data.node.inputs || []) .filter``。

   **内部回调数量**：5。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:4265:22174:FUNCTION

.. js:function:: GraphCanvas({ graph, onChange, item, renderFields, context, disabled, })

   渲染 ``GraphCanvas`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；模块内部入口；源码第 ``151``—``616`` 行。

   **参数**

   ``{ graph, onChange, item, renderFields, context, disabled, }``
      调用方传入的 ``graph, onChange, item, renderFields, context, disabled,`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``( <div className="flex min-h-0 flex-1 flex-col gap-3"> {graphScopes(graph).size > 1 && ( <nav aria-label="图位置" className="flex flex-wrap items-center gap-1"> {scopeBreadcrumbs(gra…``。

   **主要协作调用**：``useState``、``useReactFlow``、``useNodesInitialized``、``useNodesState``、``useRef``、``useMemo``、``useCallback``、``(graph.nodes || []).find``、``useEffect``、``search.trim().toLowerCase``、``search.trim``、``(graph.nodes || []) .filter((node) => \x60${node.id} ${node.title || ""} ${node.classType || ""} ${(node.inputs || []).map…``。

   **内部回调数量**：24。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:22174:26099:FUNCTION

.. js:function:: NodeGraphField({ item, value, onChange, context, renderFields, })

   A generic graph-valued form control. The server supplies all field, binding and output policies; the client owns only visual navigation and interaction.

   **性质**：同步函数；导出 API；源码第 ``620``—``720`` 行。

   **参数**

   ``{ item, value, onChange, context, renderFields, }``
      调用方传入的 ``item, value, onChange, context, renderFields,`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``( <div className="space-y-3 rounded-xl border bg-muted/10 p-4"> <div className="flex flex-wrap items-center justify-between gap-3"> <div> <p className="text-sm font-medium"> {item…``。

   **副作用**

   * 创建、使用或释放浏览器二进制资源。

   **主要协作调用**：``useState``、``logicalParameters``、``exportOptions.map``、``graph.warnings.map``。

   **内部回调数量**：4。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:1927:2187:FUNCTION

.. rubric:: ``data.targets.map callback @ 76``

.. code-block:: javascript

   data.targets.map callback @ 76(id, index)

作为 ``data.targets.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``76``—``85`` 行；所属函数 ``DiagramNode``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:2214:2475:FUNCTION

.. rubric:: ``data.sources.map callback @ 86``

.. code-block:: javascript

   data.sources.map callback @ 86(id, index)

作为 ``data.sources.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``86``—``95`` 行；所属函数 ``DiagramNode``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:3039:3063:FUNCTION

.. rubric:: ``(data.node.inputs || []) .filter callback @ 109``

.. code-block:: javascript

   (data.node.inputs || []) .filter callback @ 109(field)

作为 ``(data.node.inputs || []) .filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``109``—``109`` 行；所属函数 ``DiagramNode``。

**参数**

``field``
   调用方传入的 ``field`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:3103:3321:FUNCTION

.. rubric:: ``(data.node.inputs || []) .filter((field) => !field.linked) .slice(0, 2) .map callback @ 111``

.. code-block:: javascript

   (data.node.inputs || []) .filter((field) => !field.linked) .slice(0, 2) .map callback @ 111(field)

作为 ``(data.node.inputs || []) .filter((field) => !field.linked) .slice(0, 2) .map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``111``—``116`` 行；所属函数 ``DiagramNode``。

**参数**

``field``
   调用方传入的 ``field`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``preview``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:3970:4079:FUNCTION

.. rubric:: ``onClick callback @ 136``

.. code-block:: javascript

   onClick callback @ 136(event)

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``136``—``139`` 行；所属函数 ``DiagramNode``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``event.stopPropagation``、``data.onEnter``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:4855:4888:FUNCTION

.. rubric:: ``useMemo callback @ 169``

.. code-block:: javascript

   useMemo callback @ 169()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``169``—``169`` 行；所属函数 ``GraphCanvas``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``scopedGraph``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:4937:5018:FUNCTION

.. rubric:: ``useCallback callback @ 170``

.. code-block:: javascript

   useCallback callback @ 170(id)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``170``—``174`` 行；所属函数 ``GraphCanvas``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setScope``、``String``、``setSelected``、``setSearch``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:5069:5114:FUNCTION

.. rubric:: ``(graph.nodes || []).find callback @ 176``

.. code-block:: javascript

   (graph.nodes || []).find callback @ 176(node)

作为 ``(graph.nodes || []).find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``176``—``176`` 行；所属函数 ``GraphCanvas``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:5147:6833:FUNCTION

.. rubric:: ``useMemo callback @ 179``

.. code-block:: javascript

   useMemo callback @ 179()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``179``—``228`` 行；所属函数 ``GraphCanvas``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit…``、``layoutGraph``、``layer.nodes.every``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:5245:5360:FUNCTION

.. rubric:: ``layer.nodes.every callback @ 184``

.. code-block:: javascript

   layer.nodes.every callback @ 184(node)

作为 ``layer.nodes.every callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``184``—``186`` 行；所属函数 ``useMemo callback @ 179``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``Number.isFinite``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:5385:6832:FUNCTION

.. rubric:: ``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit… callback @ 188``

.. code-block:: javascript

   layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit… callback @ 188(node)

实现 ``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit…`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``188``—``228`` 行；所属函数 ``useMemo callback @ 179``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``{ id: String(node.id), type: "diagram", position: node.position, selected: String(node.id) === selectedId, data: { node, onEnter: enter, childCount: node.subgraphId ? related.size…``。

**主要协作调用**：``childScopeNodeIds``、``String``、``bindings .filter((binding) => related.has(String(binding.nodeId))) .map``、``bindings .filter``、``(graph.variadicBindings || EMPTY_ITEMS).filter``、``outputs.some``、``layer.edges .filter((edge) => String(edge.source) === String(node.id)) .map``、``layer.edges .filter``、``layer.edges .filter((edge) => String(edge.target) === String(node.id)) .map``。

**内部回调数量**：8。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:5899:5947:FUNCTION

.. rubric:: ``bindings .filter callback @ 203``

.. code-block:: javascript

   bindings .filter callback @ 203(binding)

作为 ``bindings .filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``203``—``203`` 行；所属函数 ``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit… callback @ 188``。

**参数**

``binding``
   调用方传入的 ``binding`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``related.has``、``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:5970:5995:FUNCTION

.. rubric:: ``bindings .filter((binding) => related.has(String(binding.nodeId))) .map callback @ 204``

.. code-block:: javascript

   bindings .filter((binding) => related.has(String(binding.nodeId))) .map callback @ 204(binding)

作为 ``bindings .filter((binding) => related.has(String(binding.nodeId))) .map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``204``—``204`` 行；所属函数 ``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit… callback @ 188``。

**参数**

``binding``
   调用方传入的 ``binding`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:6092:6155:FUNCTION

.. rubric:: ``(graph.variadicBindings || EMPTY_ITEMS).filter callback @ 207``

.. code-block:: javascript

   (graph.variadicBindings || EMPTY_ITEMS).filter callback @ 207(rule)

作为 ``(graph.variadicBindings || EMPTY_ITEMS).filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``207``—``207`` 行；所属函数 ``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit… callback @ 188``。

**参数**

``rule``
   调用方传入的 ``rule`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``related.has``、``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:6212:6272:FUNCTION

.. rubric:: ``outputs.some callback @ 209``

.. code-block:: javascript

   outputs.some callback @ 209(output)

作为 ``outputs.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``209``—``210`` 行；所属函数 ``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit… callback @ 188``。

**参数**

``output``
   调用方传入的 ``output`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``related.has``、``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:6392:6441:FUNCTION

.. rubric:: ``layer.edges .filter callback @ 215``

.. code-block:: javascript

   layer.edges .filter callback @ 215(edge)

作为 ``layer.edges .filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``215``—``215`` 行；所属函数 ``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit… callback @ 188``。

**参数**

``edge``
   调用方传入的 ``edge`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:6466:6508:FUNCTION

.. rubric:: ``layer.edges .filter((edge) => String(edge.source) === String(node.id)) .map callback @ 216``

.. code-block:: javascript

   layer.edges .filter((edge) => String(edge.source) === String(node.id)) .map callback @ 216(edge)

作为 ``layer.edges .filter((edge) => String(edge.source) === String(node.id)) .map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``216``—``216`` 行；所属函数 ``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit… callback @ 188``。

**参数**

``edge``
   调用方传入的 ``edge`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:6646:6695:FUNCTION

.. rubric:: ``layer.edges .filter callback @ 222``

.. code-block:: javascript

   layer.edges .filter callback @ 222(edge)

作为 ``layer.edges .filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``222``—``222`` 行；所属函数 ``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit… callback @ 188``。

**参数**

``edge``
   调用方传入的 ``edge`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:6720:6766:FUNCTION

.. rubric:: ``layer.edges .filter((edge) => String(edge.target) === String(node.id)) .map callback @ 223``

.. code-block:: javascript

   layer.edges .filter((edge) => String(edge.target) === String(node.id)) .map callback @ 223(edge)

作为 ``layer.edges .filter((edge) => String(edge.target) === String(node.id)) .map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``223``—``223`` 行；所属函数 ``layoutGraph( layer.nodes, layer.edges, layer.nodes.every( (node) => Number.isFinite(node.position?.x) && Number.isFinit… callback @ 188``。

**参数**

``edge``
   调用方传入的 ``edge`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:6910:7125:FUNCTION

.. rubric:: ``useEffect callback @ 231``

.. code-block:: javascript

   useEffect callback @ 231()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``231``—``236`` 行；所属函数 ``GraphCanvas``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setNodes``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:7060:7119:FUNCTION

.. rubric:: ``setNodes callback @ 235``

.. code-block:: javascript

   setNodes callback @ 235(current)

设置与 ``Nodes`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``235``—``235`` 行；所属函数 ``useEffect callback @ 231``。

**参数**

``current``
   调用方传入的 ``current`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``reconcileDiagramNodes``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:7185:7361:FUNCTION

.. rubric:: ``useEffect callback @ 237``

.. code-block:: javascript

   useEffect callback @ 237()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``237``—``241`` 行；所属函数 ``GraphCanvas``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => cancelAnimationFrame(frame)``。

**主要协作调用**：``requestAnimationFrame``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:7273:7309:FUNCTION

.. rubric:: ``requestAnimationFrame callback @ 239``

.. code-block:: javascript

   requestAnimationFrame callback @ 239()

实现 ``requestAnimationFrame`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``239``—``239`` 行；所属函数 ``useEffect callback @ 237``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``flow.fitView``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:7322:7356:FUNCTION

.. rubric:: ``returned callback @ 240``

.. code-block:: javascript

   returned callback @ 240()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``240``—``240`` 行；所属函数 ``useEffect callback @ 237``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``cancelAnimationFrame``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:7406:7807:FUNCTION

.. rubric:: ``useEffect callback @ 242``

.. code-block:: javascript

   useEffect callback @ 242()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``242``—``254`` 行；所属函数 ``GraphCanvas``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => { observer.disconnect(); cancelAnimationFrame(frame); }``。

**主要协作调用**：``observer.observe``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:7534:7657:FUNCTION

.. rubric:: ``anonymous callback @ 245``

.. code-block:: javascript

   anonymous callback @ 245()

实现 ``anonymous`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``245``—``248`` 行；所属函数 ``useEffect callback @ 242``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``cancelAnimationFrame``、``requestAnimationFrame``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:7613:7649:FUNCTION

.. rubric:: ``requestAnimationFrame callback @ 247``

.. code-block:: javascript

   requestAnimationFrame callback @ 247()

实现 ``requestAnimationFrame`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``247``—``247`` 行；所属函数 ``anonymous callback @ 245``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``flow.fitView``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:7724:7802:FUNCTION

.. rubric:: ``returned callback @ 250``

.. code-block:: javascript

   returned callback @ 250()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``250``—``253`` 行；所属函数 ``useEffect callback @ 242``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``observer.disconnect``、``cancelAnimationFrame``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:7834:7878:FUNCTION

.. rubric:: ``update``

.. code-block:: javascript

   update(patch)

更新与 ``update`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``255``—``255`` 行；所属函数 ``GraphCanvas``。

**参数**

``patch``
   调用方传入的 ``patch`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``onChange``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:7895:8168:FUNCTION

.. rubric:: ``focus``

.. code-block:: javascript

   focus(id)

实现 ``focus`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``256``—``268`` 行；所属函数 ``GraphCanvas``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setScope``、``scopeForNode``、``setSelected``、``String``、``setSearch``、``requestAnimationFrame``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:8019:8156:FUNCTION

.. rubric:: ``requestAnimationFrame callback @ 260``

.. code-block:: javascript

   requestAnimationFrame callback @ 260()

实现 ``requestAnimationFrame`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``260``—``266`` 行；所属函数 ``focus``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``flow.fitView``、``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:8281:8483:FUNCTION

.. rubric:: ``(graph.nodes || []) .filter callback @ 272``

.. code-block:: javascript

   (graph.nodes || []) .filter callback @ 272(node)

作为 ``(graph.nodes || []) .filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``272``—``275`` 行；所属函数 ``GraphCanvas``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``\x60${node.id} ${node.title || ""} ${node.classType || ""} ${(node.inputs || []).map((field) => preview(field.value)).join…``、``(node.inputs || []).map((field) => preview(field.value)).join``、``(node.inputs || []).map``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:8383:8414:FUNCTION

.. rubric:: ``(node.inputs || []).map callback @ 273``

.. code-block:: javascript

   (node.inputs || []).map callback @ 273(field)

作为 ``(node.inputs || []).map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``273``—``273`` 行；所属函数 ``(graph.nodes || []) .filter callback @ 272``。

**参数**

``field``
   调用方传入的 ``field`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``preview``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:8546:8837:FUNCTION

.. rubric:: ``setOutput``

.. code-block:: javascript

   setOutput(enabled)

设置与 ``Output`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``279``—``289`` 行；所属函数 ``GraphCanvas``。

**参数**

``enabled``
   调用方传入的 ``enabled`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``update``、``String``、``outputs.filter``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:8748:8816:FUNCTION

.. rubric:: ``outputs.filter callback @ 287``

.. code-block:: javascript

   outputs.filter callback @ 287(entry)

作为 ``outputs.filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``287``—``287`` 行；所属函数 ``setOutput``。

**参数**

``entry``
   调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:8869:8915:FUNCTION

.. rubric:: ``outputs.find callback @ 290``

.. code-block:: javascript

   outputs.find callback @ 290(entry)

作为 ``outputs.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``290``—``290`` 行；所属函数 ``GraphCanvas``。

**参数**

``entry``
   调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:9151:9618:FUNCTION

.. rubric:: ``scopeBreadcrumbs(graph, scopeId).map callback @ 295``

.. code-block:: javascript

   scopeBreadcrumbs(graph, scopeId).map callback @ 295(scope, index)

作为 ``scopeBreadcrumbs(graph, scopeId).map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``295``—``307`` 行；所属函数 ``GraphCanvas``。

**参数**

``scope``
   调用方传入的 ``scope`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:9482:9503:FUNCTION

.. rubric:: ``onClick callback @ 302``

.. code-block:: javascript

   onClick callback @ 302()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``302``—``302`` 行；所属函数 ``scopeBreadcrumbs(graph, scopeId).map callback @ 295``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``enter``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:9911:9951:FUNCTION

.. rubric:: ``onChange callback @ 316``

.. code-block:: javascript

   onChange callback @ 316(event)

处理 ``Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``316``—``316`` 行；所属函数 ``GraphCanvas``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setSearch``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:10249:10865:FUNCTION

.. rubric:: ``matches.map callback @ 322``

.. code-block:: javascript

   matches.map callback @ 322(node)

作为 ``matches.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``322``—``336`` 行；所属函数 ``GraphCanvas``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:10512:10532:FUNCTION

.. rubric:: ``onClick callback @ 327``

.. code-block:: javascript

   onClick callback @ 327()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``327``—``327`` 行；所属函数 ``matches.map callback @ 322``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``focus``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:11113:11164:FUNCTION

.. rubric:: ``onClick callback @ 346``

.. code-block:: javascript

   onClick callback @ 346()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``346``—``346`` 行；所属函数 ``GraphCanvas``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``flow.fitView``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:11580:12038:FUNCTION

.. rubric:: ``layer.edges.map callback @ 357``

.. code-block:: javascript

   layer.edges.map callback @ 357(edge)

作为 ``layer.edges.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``357``—``368`` 行；所属函数 ``GraphCanvas``。

**参数**

``edge``
   调用方传入的 ``edge`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:12066:12099:FUNCTION

.. rubric:: ``onNodeClick callback @ 369``

.. code-block:: javascript

   onNodeClick callback @ 369(_, node)

处理 ``Node Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``369``—``369`` 行；所属函数 ``GraphCanvas``。

**参数**

``_``
   调用方传入的 ``_`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setSelected``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:12132:12220:FUNCTION

.. rubric:: ``onNodeDoubleClick callback @ 370``

.. code-block:: javascript

   onNodeDoubleClick callback @ 370(_, node)

处理 ``Node Double Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``370``—``371`` 行；所属函数 ``GraphCanvas``。

**参数**

``_``
   调用方传入的 ``_`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``enter``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:12263:12480:FUNCTION

.. rubric:: ``onNodeDragStop callback @ 373``

.. code-block:: javascript

   onNodeDragStop callback @ 373()

处理 ``Node Drag Stop`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``373``—``380`` 行；所属函数 ``GraphCanvas``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``onChange``、``updateGraphPositions``、``flow.getNodes``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:13781:13813:FUNCTION

.. rubric:: ``onClick callback @ 415``

.. code-block:: javascript

   onClick callback @ 415()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``415``—``415`` 行；所属函数 ``GraphCanvas``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``enter``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:14304:14354:FUNCTION

.. rubric:: ``onChange callback @ 428``

.. code-block:: javascript

   onChange callback @ 428(variadicBindings)

处理 ``Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``428``—``428`` 行；所属函数 ``GraphCanvas``。

**参数**

``variadicBindings``
   调用方传入的 ``variadicBindings`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``update``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:14435:20616:FUNCTION

.. rubric:: ``(selected.inputs || []).map callback @ 431``

.. code-block:: javascript

   (selected.inputs || []).map callback @ 431(field)

作为 ``(selected.inputs || []).map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``431``—``574`` 行；所属函数 ``GraphCanvas``。

**参数**

``field``
   调用方传入的 ``field`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``( <section key={field.name} className="space-y-3 rounded-xl border p-3" > <div className="flex items-center justify-between gap-2"> <strong className="break-all text-sm"> {field.l…``。

**主要协作调用**：``bindingState``、``logicalParameters(bindings).filter``、``logicalParameters``、``preview``、``state.targets.map``、``reusable.some``、``reusable.map``、``renderFields``。

**内部回调数量**：8。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:14577:14852:FUNCTION

.. rubric:: ``logicalParameters(bindings).filter callback @ 434``

.. code-block:: javascript

   logicalParameters(bindings).filter callback @ 434(parameter)

作为 ``logicalParameters(bindings).filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``434``—``438`` 行；所属函数 ``(selected.inputs || []).map callback @ 431``。

**参数**

``parameter``
   调用方传入的 ``parameter`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``parameter.name.trim``、``(field.allowedKinds || []).some``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:14757:14829:FUNCTION

.. rubric:: ``(field.allowedKinds || []).some callback @ 437``

.. code-block:: javascript

   (field.allowedKinds || []).some callback @ 437(kind)

作为 ``(field.allowedKinds || []).some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``437``—``437`` 行；所属函数 ``logicalParameters(bindings).filter callback @ 434``。

**参数**

``kind``
   调用方传入的 ``kind`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:15922:16221:FUNCTION

.. rubric:: ``onCheckedChange callback @ 462``

.. code-block:: javascript

   onCheckedChange callback @ 462(enabled)

处理 ``Checked Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``462``—``469`` 行；所属函数 ``(selected.inputs || []).map callback @ 431``。

**参数**

``enabled``
   调用方传入的 ``enabled`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``update``、``toggleBinding``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:16770:16801:FUNCTION

.. rubric:: ``onClick callback @ 484``

.. code-block:: javascript

   onClick callback @ 484()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``484``—``484`` 行；所属函数 ``(selected.inputs || []).map callback @ 431``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``focus``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:17555:18012:FUNCTION

.. rubric:: ``state.targets.map callback @ 500``

.. code-block:: javascript

   state.targets.map callback @ 500(target)

作为 ``state.targets.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``500``—``510`` 行；所属函数 ``(selected.inputs || []).map callback @ 431``。

**参数**

``target``
   调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:17833:17859:FUNCTION

.. rubric:: ``onClick callback @ 506``

.. code-block:: javascript

   onClick callback @ 506()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``506``—``506`` 行；所属函数 ``state.targets.map callback @ 500``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``focus``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:18243:18317:FUNCTION

.. rubric:: ``reusable.some callback @ 517``

.. code-block:: javascript

   reusable.some callback @ 517(entry)

作为 ``reusable.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``517``—``517`` 行；所属函数 ``(selected.inputs || []).map callback @ 431``。

**参数**

``entry``
   调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:18514:19074:FUNCTION

.. rubric:: ``onValueChange callback @ 522``

.. code-block:: javascript

   onValueChange callback @ 522(name)

处理 ``Value Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``522``—``535`` 行；所属函数 ``(selected.inputs || []).map callback @ 431``。

**参数**

``name``
   调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``reusable.find``、``update``、``toggleBinding``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:18584:18658:FUNCTION

.. rubric:: ``reusable.find callback @ 524``

.. code-block:: javascript

   reusable.find callback @ 524(entry)

作为 ``reusable.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``524``—``524`` 行；所属函数 ``onValueChange callback @ 522``。

**参数**

``entry``
   调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:19505:19737:FUNCTION

.. rubric:: ``reusable.map callback @ 545``

.. code-block:: javascript

   reusable.map callback @ 545(entry)

作为 ``reusable.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``545``—``549`` 行；所属函数 ``(selected.inputs || []).map callback @ 431``。

**参数**

``entry``
   调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:19981:20284:FUNCTION

.. rubric:: ``renderFields callback @ 557``

.. code-block:: javascript

   renderFields callback @ 557(next)

渲染与 ``Fields`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``557``—``564`` 行；所属函数 ``(selected.inputs || []).map callback @ 431``。

**参数**

``next``
   调用方传入的 ``next`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``update``、``updateBindingMetadata``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:21283:21636:FUNCTION

.. rubric:: ``renderFields callback @ 589``

.. code-block:: javascript

   renderFields callback @ 589(next)

渲染与 ``Fields`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``589``—``596`` 行；所属函数 ``GraphCanvas``。

**参数**

``next``
   调用方传入的 ``next`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``update``、``outputs.map``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:21403:21579:FUNCTION

.. rubric:: ``outputs.map callback @ 591``

.. code-block:: javascript

   outputs.map callback @ 591(entry)

作为 ``outputs.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``591``—``594`` 行；所属函数 ``renderFields callback @ 589``。

**参数**

``entry``
   调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:22733:23010:FUNCTION

.. rubric:: ``exportGraph``

.. code-block:: javascript

   exportGraph(format)

实现 ``exportGraph`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``632``—``639`` 行；所属函数 ``NodeGraphField``。

**参数**

``format``
   调用方传入的 ``format`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 创建、使用或释放浏览器二进制资源。

**主要协作调用**：``buildComfyWorkflowExport``、``downloadBlob``、``toast.error``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:24049:24301:FUNCTION

.. rubric:: ``exportOptions.map callback @ 662``

.. code-block:: javascript

   exportOptions.map callback @ 662({ value: format, label })

作为 ``exportOptions.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``662``—``666`` 行；所属函数 ``NodeGraphField``。

**参数**

``{ value: format, label }``
   调用方传入的 ``value: format, label`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``canExportComfyWorkflow``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:24190:24215:FUNCTION

.. rubric:: ``onSelect callback @ 663``

.. code-block:: javascript

   onSelect callback @ 663()

处理 ``Select`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``663``—``663`` 行；所属函数 ``exportOptions.map callback @ 662``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``exportGraph``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:24521:24540:FUNCTION

.. rubric:: ``onClick callback @ 674``

.. code-block:: javascript

   onClick callback @ 674()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``674``—``674`` 行；所属函数 ``NodeGraphField``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setOpen``。

.. CWM-AST-FUNCTION src/components/configuration/NodeGraphField.jsx:24994:25078:FUNCTION

.. rubric:: ``graph.warnings.map callback @ 688``

.. code-block:: javascript

   graph.warnings.map callback @ 688(warning, index)

作为 ``graph.warnings.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``688``—``690`` 行；所属函数 ``NodeGraphField``。

**参数**

``warning``
   调用方传入的 ``warning`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。
