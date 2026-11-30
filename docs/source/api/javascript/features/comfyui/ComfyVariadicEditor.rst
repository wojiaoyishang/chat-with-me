src/features/comfyui/ComfyVariadicEditor 模块
==============================================================================================

.. js:module:: src/features/comfyui/ComfyVariadicEditor

该模块实现 CWM 前端中的组件、Hook、状态或辅助逻辑。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/comfyui/ComfyVariadicEditor.jsx``
* **模块标识**：``src/features/comfyui/ComfyVariadicEditor``
* **顶层函数/组件/Hook**：4
* **类**：0
* **局部函数与匿名回调**：35

主要依赖
--------------------------------------------------------------------------------

``react``、``lucide-react``、``@/components/ui/button``、``@/components/ui/input``、``@/components/ui/label``、``@/components/ui/select``、``@/components/ui/spinner``、``@/components/ui/switch``、``./variadicDraft.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:571:770:FUNCTION

.. js:function:: EditorField({ label, children })

   渲染 ``EditorField`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；模块内部入口；源码第 ``11``—``17`` 行。

   **参数**

   ``{ label, children }``
      调用方传入的 ``label, children`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``<div className="min-w-0 space-y-1.5"> <Label htmlFor={id}>{label}</Label> {children(id)} </div>``。

   **主要协作调用**：``useId``、``children``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:770:1192:FUNCTION

.. js:function:: FieldSelect({ id, options, value, disabled, onChange })

   渲染 ``FieldSelect`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；模块内部入口；源码第 ``19``—``26`` 行。

   **参数**

   ``{ id, options, value, disabled, onChange }``
      调用方传入的 ``id, options, value, disabled, onChange`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``<Select value={value} onValueChange={onChange} disabled={disabled}> <SelectTrigger id={id} className="w-full"><SelectValue placeholder="请选择" /></SelectTrigger> <SelectContent> {op…``。

   **主要协作调用**：``options.map``。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:1192:8465:FUNCTION

.. js:function:: RuleForm({ draft: initial, originalName, graph, config, target, sources, api, onSave, onCancel })

   渲染 ``RuleForm`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；模块内部入口；源码第 ``28``—``130`` 行。

   **参数**

   ``{ draft: initial, originalName, graph, config, target, sources, api, onSave, onCancel }``
      调用方传入的 ``draft: initial, originalName, graph, config, target, sources, api, onSave, onCancel`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``<div className="animate-in fade-in space-y-3 rounded-lg border border-border/80 bg-background p-3 duration-150 motion-reduce:animate-none"> <div className="grid gap-3 sm:grid-cols…``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。

   **主要协作调用**：``useState``、``useRef``、``useEffect``、``sources.find``、``input``、``preview.join``。

   **内部回调数量**：11。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:8465:11111:FUNCTION

.. js:function:: ComfyVariadicEditor({ graph, target, context, disabled, onChange })

   渲染 ``ComfyVariadicEditor`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；导出 API；源码第 ``132``—``169`` 行。

   **参数**

   ``{ graph, target, context, disabled, onChange }``
      调用方传入的 ``graph, target, context, disabled, onChange`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``<section className="space-y-3 rounded-xl border bg-muted/20 p-3"> <div className="flex flex-wrap items-center justify-between gap-2"> <h4 className="flex items-center gap-1.5 text…``。

   **主要协作调用**：``rules.filter``、``useState``、``variadicSources``、``selected.map``。

   **内部回调数量**：5。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:1067:1148:FUNCTION

.. rubric:: ``options.map callback @ 23``

.. code-block:: javascript

   options.map callback @ 23({ value: key, label })

作为 ``options.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``23``—``23`` 行；所属函数 ``FieldSelect``。

**参数**

``{ value: key, label }``
   调用方传入的 ``value: key, label`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:1539:1575:FUNCTION

.. rubric:: ``useEffect callback @ 34``

.. code-block:: javascript

   useEffect callback @ 34()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``34``—``34`` 行；所属函数 ``RuleForm``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:1544:1575:FUNCTION

.. rubric:: ``anonymous callback @ 34``

.. code-block:: javascript

   anonymous callback @ 34()

实现 ``anonymous`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``34``—``34`` 行；所属函数 ``useEffect callback @ 34``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``request.current?.abort``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:1615:1652:FUNCTION

.. rubric:: ``sources.find callback @ 36``

.. code-block:: javascript

   sources.find callback @ 36({ id })

作为 ``sources.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``36``—``36`` 行；所属函数 ``RuleForm``。

**参数**

``{ id }``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:1671:1797:FUNCTION

.. rubric:: ``edit``

.. code-block:: javascript

   edit(patch)

实现 ``edit`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``37``—``41`` 行；所属函数 ``RuleForm``。

**参数**

``patch``
   调用方传入的 ``patch`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setDraft``、``setPreview``、``setError``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:1702:1741:FUNCTION

.. rubric:: ``setDraft callback @ 38``

.. code-block:: javascript

   setDraft callback @ 38(current)

设置与 ``Draft`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``38``—``38`` 行；所属函数 ``edit``。

**参数**

``current``
   调用方传入的 ``current`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:1820:4750:FUNCTION

.. rubric:: ``checkRule``

.. code-block:: javascript

   async checkRule(save)

检查与 ``Rule`` 相关的数据或状态。

**性质**：异步局部函数；源码第 ``42``—``86`` 行；所属函数 ``RuleForm``。

**参数**

``save``
   调用方传入的 ``save`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**显式抛出**：``new Error('请填写参数名称，以及由英文字母、数字、下划线组成的标识。')``、``new Error('参数标识已被使用。')``、``new Error('同一输入组只能设置一个可变入参。')``、``new Error('请选择样板节点和写入字段，并填写有效的目标输入组。')``、``new Error('样板输出编号必须是 0 至 999 之间的整数。')``、``new Error(\x60附件数量范围不合法，最多允许 ${maximum} 项。\x60)``、``new Error('生成的端口已有连线。请调整表达式，或允许替换原有连线。')``。

**主要协作调用**：``setError``、``draft.name.trim``、``draft.label.trim``、``draft.targetGroup.trim``、``draft.portPattern.trim``、``Number``、``request.current?.abort``、``setBusy``、``/^[A-Za-z_][A-Za-z0-9_]{0,99}$/.test``、``graph.bindings?.some``、``graph.variadicBindings?.some``、``source?.fields.includes``。

**内部回调数量**：5。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:2616:2648:FUNCTION

.. rubric:: ``graph.bindings?.some callback @ 57``

.. code-block:: javascript

   graph.bindings?.some callback @ 57({ name })

作为 ``graph.bindings?.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``57``—``57`` 行；所属函数 ``checkRule``。

**参数**

``{ name }``
   调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:2702:2759:FUNCTION

.. rubric:: ``graph.variadicBindings?.some callback @ 58``

.. code-block:: javascript

   graph.variadicBindings?.some callback @ 58({ name })

作为 ``graph.variadicBindings?.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``58``—``58`` 行；所属函数 ``checkRule``。

**参数**

``{ name }``
   调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:2861:2994:FUNCTION

.. rubric:: ``graph.variadicBindings?.some callback @ 60``

.. code-block:: javascript

   graph.variadicBindings?.some callback @ 60(entry)

作为 ``graph.variadicBindings?.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``60``—``61`` 行；所属函数 ``checkRule``。

**参数**

``entry``
   调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:4181:4246:FUNCTION

.. rubric:: ``ports.map callback @ 75``

.. code-block:: javascript

   ports.map callback @ 75(port)

作为 ``ports.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``75``—``75`` 行；所属函数 ``checkRule``。

**参数**

``port``
   调用方传入的 ``port`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:4383:4448:FUNCTION

.. rubric:: ``fullPorts.some callback @ 78``

.. code-block:: javascript

   fullPorts.some callback @ 78(port)

作为 ``fullPorts.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``78``—``78`` 行；所属函数 ``checkRule``。

**参数**

``port``
   调用方传入的 ``port`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``Object.hasOwn``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:4769:4938:FUNCTION

.. rubric:: ``input``

.. code-block:: javascript

   input(key, options)

实现 ``input`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``87``—``88`` 行；所属函数 ``RuleForm``。

**参数**

``key``
   调用方传入的 ``key`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``options`` （默认值 ``{}``）
   调用方传入的可选配置对象。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:4792:4938:FUNCTION

.. rubric:: ``anonymous callback @ 87``

.. code-block:: javascript

   anonymous callback @ 87(id)

实现 ``anonymous`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``87``—``88`` 行；所属函数 ``input``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:4875:4921:FUNCTION

.. rubric:: ``onChange callback @ 88``

.. code-block:: javascript

   onChange callback @ 88(event)

处理 ``Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``88``—``88`` 行；所属函数 ``anonymous callback @ 87``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``edit``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:5527:5749:FUNCTION

.. rubric:: ``anonymous callback @ 95``

.. code-block:: javascript

   anonymous callback @ 95(id)

实现 ``anonymous`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``95``—``96`` 行；所属函数 ``RuleForm``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:5636:5745:FUNCTION

.. rubric:: ``onChange callback @ 96``

.. code-block:: javascript

   onChange callback @ 96(kind)

处理 ``Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``96``—``96`` 行；所属函数 ``anonymous callback @ 95``。

**参数**

``kind``
   调用方传入的 ``kind`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``edit``、``variadicSourceFields``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:5800:6154:FUNCTION

.. rubric:: ``anonymous callback @ 97``

.. code-block:: javascript

   anonymous callback @ 97(id)

实现 ``anonymous`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``97``—``100`` 行；所属函数 ``RuleForm``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``sources.map``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:5850:5928:FUNCTION

.. rubric:: ``sources.map callback @ 97``

.. code-block:: javascript

   sources.map callback @ 97({ id: nodeId, label })

作为 ``sources.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``97``—``97`` 行；所属函数 ``anonymous callback @ 97``。

**参数**

``{ id: nodeId, label }``
   调用方传入的 ``id: nodeId, label`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:5996:6150:FUNCTION

.. rubric:: ``onChange callback @ 98``

.. code-block:: javascript

   onChange callback @ 98(sourceNodeId)

处理 ``Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``98``—``100`` 行；所属函数 ``anonymous callback @ 97``。

**参数**

``sourceNodeId``
   目标对象的公共或运行时标识。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``edit``、``variadicSourceFields``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:6263:6493:FUNCTION

.. rubric:: ``anonymous callback @ 102``

.. code-block:: javascript

   anonymous callback @ 102(id)

实现 ``anonymous`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``102``—``104`` 行；所属函数 ``RuleForm``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``(source?.fields || []).map``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:6360:6398:FUNCTION

.. rubric:: ``onChange callback @ 103``

.. code-block:: javascript

   onChange callback @ 103(sourceField)

处理 ``Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``103``—``103`` 行；所属函数 ``anonymous callback @ 102``。

**参数**

``sourceField``
   调用方传入的 ``sourceField`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``edit``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:6452:6488:FUNCTION

.. rubric:: ``(source?.fields || []).map callback @ 104``

.. code-block:: javascript

   (source?.fields || []).map callback @ 104(value)

作为 ``(source?.fields || []).map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``104``—``104`` 行；所属函数 ``anonymous callback @ 102``。

**参数**

``value``
   待读取、转换或校验的值。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:7662:7708:FUNCTION

.. rubric:: ``onCheckedChange callback @ 116``

.. code-block:: javascript

   onCheckedChange callback @ 116(replaceExisting)

处理 ``Checked Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``116``—``116`` 行；所属函数 ``RuleForm``。

**参数**

``replaceExisting``
   调用方传入的 ``replaceExisting`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``edit``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:8205:8232:FUNCTION

.. rubric:: ``onClick callback @ 124``

.. code-block:: javascript

   onClick callback @ 124()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``124``—``124`` 行；所属函数 ``RuleForm``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``checkRule``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:8317:8343:FUNCTION

.. rubric:: ``onClick callback @ 125``

.. code-block:: javascript

   onClick callback @ 125()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``125``—``125`` 行；所属函数 ``RuleForm``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``checkRule``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:8684:8737:FUNCTION

.. rubric:: ``rules.filter callback @ 135``

.. code-block:: javascript

   rules.filter callback @ 135({ targetNodeId })

作为 ``rules.filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``135``—``135`` 行；所属函数 ``ComfyVariadicEditor``。

**参数**

``{ targetNodeId }``
   调用方传入的 ``targetNodeId`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:9311:9395:FUNCTION

.. rubric:: ``onClick callback @ 143``

.. code-block:: javascript

   onClick callback @ 143()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``143``—``143`` 行；所属函数 ``ComfyVariadicEditor``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setActive``、``suggestVariadicRule``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:9664:10645:FUNCTION

.. rubric:: ``selected.map callback @ 150``

.. code-block:: javascript

   selected.map callback @ 150(rule)

作为 ``selected.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``150``—``161`` 行；所属函数 ``ComfyVariadicEditor``。

**参数**

``rule``
   调用方传入的 ``rule`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``Boolean``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:10276:10326:FUNCTION

.. rubric:: ``onClick callback @ 157``

.. code-block:: javascript

   onClick callback @ 157()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``157``—``157`` 行；所属函数 ``selected.map callback @ 150``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setActive``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:10537:10592:FUNCTION

.. rubric:: ``onClick callback @ 159``

.. code-block:: javascript

   onClick callback @ 159()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``159``—``159`` 行；所属函数 ``selected.map callback @ 150``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``onChange``、``rules.filter``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:10565:10590:FUNCTION

.. rubric:: ``rules.filter callback @ 159``

.. code-block:: javascript

   rules.filter callback @ 159(entry)

作为 ``rules.filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``159``—``159`` 行；所属函数 ``onClick callback @ 159``。

**参数**

``entry``
   调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:10859:10880:FUNCTION

.. rubric:: ``onCancel callback @ 164``

.. code-block:: javascript

   onCancel callback @ 164()

处理 ``Cancel`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``164``—``164`` 行；所属函数 ``ComfyVariadicEditor``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setActive``。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:10890:11088:FUNCTION

.. rubric:: ``onSave callback @ 164``

.. code-block:: javascript

   onSave callback @ 164(rule)

处理 ``Save`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``164``—``167`` 行；所属函数 ``ComfyVariadicEditor``。

**参数**

``rule``
   调用方传入的 ``rule`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``onChange``、``rules.map``、``setActive``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/comfyui/ComfyVariadicEditor.jsx:10959:11019:FUNCTION

.. rubric:: ``rules.map callback @ 165``

.. code-block:: javascript

   rules.map callback @ 165(entry)

作为 ``rules.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``165``—``165`` 行；所属函数 ``onSave callback @ 164``。

**参数**

``entry``
   调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。
