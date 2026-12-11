src/features/execution/executionStatusModel 模块
====================================================================================================

.. js:module:: src/features/execution/executionStatusModel

Public source labels never select a reply target or confer user/system authority.

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/execution/executionStatusModel.js``
* **模块标识**：``src/features/execution/executionStatusModel``
* **顶层函数/组件/Hook**：13
* **类**：0
* **局部函数与匿名回调**：12

主要依赖
--------------------------------------------------------------------------------

``../../components/message/messageOriginModel.js``、``./executionTimelineModel.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:192:798:FUNCTION

.. js:function:: parseExecutionStatus(content, conversationId)

   解析与 ``Execution Status`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``4``—``17`` 行。

   **参数**

   ``content``
      消息、文档或模型输出内容。

   ``conversationId`` （默认值 ``null``）
      Conversation 的公共 UUID。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``null``、``{...parsed, executionId, statusId, conversationId: String(parsed.conversationId || conversationId || '').trim()}``。

   **主要协作调用**：``String(content ?? '').trim``、``String``、``JSON.parse``、``Array.isArray``、``String(parsed.executionId || '').trim``、``String(parsed.statusId || '').trim``、``String(parsed.conversationId || conversationId || '').trim``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:840:1798:FUNCTION

.. js:function:: getExecutionDisplayState(execution)

   读取与 ``Execution Display State`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``19``—``35`` 行。

   **参数**

   ``execution`` （默认值 ``{}``）
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``'failed'``、``'cancelled'``、``'completed'``、``execution.thinking?.paused ? 'paused' : 'running'``。

   **主要协作调用**：``String(execution.inlineState || '').toLowerCase``、``String``、``String(execution.status || '').toLowerCase``、``['blocked', 'failed', 'recoverable_failed'].includes``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:2157:3624:FUNCTION

.. js:function:: projectExecutionStatus(execution, live)

   实现 ``projectExecutionStatus`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``42``—``65`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``live`` （默认值 ``null``）
      调用方传入的 ``live`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``execution``、``{ ...execution, inlineState: node.state, done: TERMINAL_CALL_STATES.has(node.state), label: node.label ?? execution.label, action: node.action ?? execution.action, actionSource: n…``。

   **主要协作调用**：``Number``、``Object.values(live.toolStatusNodes || {}).find``、``Object.values``、``CALL_STATES.has``、``TERMINAL_CALL_STATES.has``。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:3667:3776:FUNCTION

.. js:function:: isWidgetExecutionGuidance(activity)

   判断与 ``Widget Execution Guidance`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``67``—``68`` 行。

   **参数**

   ``activity``
      调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``String(activity?.id || '').startsWith``、``String``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:3817:3934:FUNCTION

.. js:function:: isUserExecutionGuidance(activity)

   判断与 ``User Execution Guidance`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``70``—``71`` 行。

   **参数**

   ``activity``
      调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``isWidgetExecutionGuidance``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:3977:4123:FUNCTION

.. js:function:: isQueuedExecutionGuidance(activity)

   判断与 ``Queued Execution Guidance`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``73``—``74`` 行。

   **参数**

   ``activity``
      调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``isUserExecutionGuidance``、``['pending', 'submitting', 'removed'].includes``、``String(activity?.state || '').toLowerCase``、``String``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:4170:4218:FUNCTION

.. js:function:: isAutomationExecutionGuidance(activity)

   判断与 ``Automation Execution Guidance`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``76``—``76`` 行。

   **参数**

   ``activity``
      调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:4353:4490:FUNCTION

.. js:function:: executionGuidanceOriginLabel(activity)

   实现 ``executionGuidanceOriginLabel`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``79``—``82`` 行。

   **参数**

   ``activity``
      调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``''``、``messageOriginSummary(activity?.displayOrigin)``。

   **主要协作调用**：``isAutomationExecutionGuidance``、``messageOriginSummary``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:4534:4908:FUNCTION

.. js:function:: isVisibleExecutionGuidance(activity)

   判断与 ``Visible Execution Guidance`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``84``—``87`` 行。

   **参数**

   ``activity``
      调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``isWidgetExecutionGuidance``、``isUserExecutionGuidance``、``isAutomationExecutionGuidance``、``isQueuedExecutionGuidance``、``String(activity?.state || '').toLowerCase``、``String``、``['withdrawn', 'replaced'].includes``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:4946:6269:FUNCTION

.. js:function:: getExecutionGuidance(execution, live)

   读取与 ``Execution Guidance`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``89``—``110`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``live`` （默认值 ``null``）
      调用方传入的 ``live`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{prompt, activities: (live?.activities || execution?.activities || []).filter((activity) => isAtAnchor(activity) && isVisibleExecutionGuidance(activity))}``、``{prompt, activities: [...records.values()].filter(isVisibleExecutionGuidance)}``。

   **主要协作调用**：``Object.prototype.hasOwnProperty.call``、``hasPagedExecutionTimeline``、``(live?.activities || execution?.activities || []).filter``、``(execution?.activities || []).filter(isAtAnchor).map``、``(execution?.activities || []).filter``、``isAtAnchor``、``records.set``、``records.delete``、``[...records.values()].filter``、``records.values``。

   **内部回调数量**：3。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:6404:6473:FUNCTION

.. js:function:: hasExecutionGuidanceBoundary(execution)

   实现 ``hasExecutionGuidanceBoundary`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``113``—``113`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``getExecutionGuidance``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:6999:7390:FUNCTION

.. js:function:: getLegacyKnowledgeOperation(names)

   读取与 ``Legacy Knowledge Operation`` 相关的数据或状态。

   **性质**：同步函数；模块内部入口；源码第 ``123``—``129`` 行。

   **参数**

   ``names``
      调用方传入的 ``names`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``null``、``'read'``、``'mutation'``。

   **主要协作调用**：``names.every``、``names.map``、``operations.every``。

   **内部回调数量**：4。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:7434:9765:FUNCTION

.. js:function:: getExecutionStatusGroupKey(execution)

   读取与 ``Execution Status Group Key`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``131``—``161`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``null``、``JSON.stringify([execution.conversationId || '', execution.executionId, execution.runId || '', identity])``。

   **主要协作调用**：``getExecutionDisplayState``、``[...new Set((Array.isArray(execution.toolNames) ? execution.toolNames : []) .map((value) => String(value || '').trim())…``、``(Array.isArray(execution.toolNames) ? execution.toolNames : []) .map((value) => String(value || '').trim()).filter``、``(Array.isArray(execution.toolNames) ? execution.toolNames : []) .map``、``Array.isArray``、``Object.values(execution.toolStatusNodes || {}).find``、``Object.values``、``execution.activities?.find``、``getLegacyKnowledgeOperation``、``String(meta.toolset || (knowledgeOperation ? 'knowledgeNetwork' : '')).trim``、``String``、``String(execution.label || '').trim().replace(/^正在\s*/, '') .replace(/\s*·\s*(?:执行中|已完成|已取消|已停止|失败)\s*$/, '').trim``。

   **内部回调数量**：4。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:2733:2884:FUNCTION

.. rubric:: ``Object.values(live.toolStatusNodes || {}).find callback @ 49``

.. code-block:: javascript

   Object.values(live.toolStatusNodes || {}).find callback @ 49(item)

作为 ``Object.values(live.toolStatusNodes || {}).find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``49``—``50`` 行；所属函数 ``projectExecutionStatus``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:5295:5445:FUNCTION

.. rubric:: ``isAtAnchor``

.. code-block:: javascript

   isAtAnchor(activity)

判断与 ``At Anchor`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``94``—``96`` 行；所属函数 ``getExecutionGuidance``。

**参数**

``activity``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String(activity?.kind || '').toLowerCase``、``String``、``String(activity?.anchorStatusId || '').trim``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:5582:5668:FUNCTION

.. rubric:: ``(live?.activities || execution?.activities || []).filter callback @ 98``

.. code-block:: javascript

   (live?.activities || execution?.activities || []).filter callback @ 98(activity)

作为 ``(live?.activities || execution?.activities || []).filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``98``—``99`` 行；所属函数 ``getExecutionGuidance``。

**参数**

``activity``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``isAtAnchor``、``isVisibleExecutionGuidance``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:5966:6003:FUNCTION

.. rubric:: ``(execution?.activities || []).filter(isAtAnchor).map callback @ 104``

.. code-block:: javascript

   (execution?.activities || []).filter(isAtAnchor).map callback @ 104(activity)

作为 ``(execution?.activities || []).filter(isAtAnchor).map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``104``—``104`` 行；所属函数 ``getExecutionGuidance``。

**参数**

``activity``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:7051:7097:FUNCTION

.. rubric:: ``names.every callback @ 124``

.. code-block:: javascript

   names.every callback @ 124(name)

作为 ``names.every callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``124``—``124`` 行；所属函数 ``getLegacyKnowledgeOperation``。

**参数**

``name``
   调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``name.startsWith``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:7146:7194:FUNCTION

.. rubric:: ``names.map callback @ 125``

.. code-block:: javascript

   names.map callback @ 125(name)

作为 ``names.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``125``—``125`` 行；所属函数 ``getLegacyKnowledgeOperation``。

**参数**

``name``
   调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``name.slice``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:7222:7264:FUNCTION

.. rubric:: ``operations.every callback @ 126``

.. code-block:: javascript

   operations.every callback @ 126(name)

作为 ``operations.every callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``126``—``126`` 行；所属函数 ``getLegacyKnowledgeOperation``。

**参数**

``name``
   调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``LEGACY_KNOWLEDGE_READS.has``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:7307:7350:FUNCTION

.. rubric:: ``operations.every callback @ 127``

.. code-block:: javascript

   operations.every callback @ 127(name)

作为 ``operations.every callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``127``—``127`` 行；所属函数 ``getLegacyKnowledgeOperation``。

**参数**

``name``
   调用方传入的 ``name`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``LEGACY_KNOWLEDGE_WRITES.has``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:7727:7764:FUNCTION

.. rubric:: ``(Array.isArray(execution.toolNames) ? execution.toolNames : []) .map callback @ 136``

.. code-block:: javascript

   (Array.isArray(execution.toolNames) ? execution.toolNames : []) .map callback @ 136(value)

作为 ``(Array.isArray(execution.toolNames) ? execution.toolNames : []) .map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``136``—``136`` 行；所属函数 ``getExecutionStatusGroupKey``。

**参数**

``value``
   待读取、转换或校验的值。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String(value || '').trim``、``String``。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:7922:7969:FUNCTION

.. rubric:: ``Object.values(execution.toolStatusNodes || {}).find callback @ 138``

.. code-block:: javascript

   Object.values(execution.toolStatusNodes || {}).find callback @ 138(item)

作为 ``Object.values(execution.toolStatusNodes || {}).find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``138``—``138`` 行；所属函数 ``getExecutionStatusGroupKey``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:8022:8148:FUNCTION

.. rubric:: ``execution.activities?.find callback @ 139``

.. code-block:: javascript

   execution.activities?.find callback @ 139(item)

作为 ``execution.activities?.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``139``—``140`` 行；所属函数 ``getExecutionStatusGroupKey``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionStatusModel.js:8903:8956:FUNCTION

.. rubric:: ``(Array.isArray(meta.evidence) ? meta.evidence : []) .filter callback @ 150``

.. code-block:: javascript

   (Array.isArray(meta.evidence) ? meta.evidence : []) .filter callback @ 150(item)

作为 ``(Array.isArray(meta.evidence) ? meta.evidence : []) .filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``150``—``150`` 行；所属函数 ``getExecutionStatusGroupKey``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``['mutation', 'verification'].includes``。
