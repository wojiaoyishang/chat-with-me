src/features/execution/ExecutionTimelineToolDetail 模块
==================================================================================================================

.. js:module:: src/features/execution/ExecutionTimelineToolDetail

该模块实现 CWM 前端中的组件、Hook、状态或辅助逻辑。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/execution/ExecutionTimelineToolDetail.jsx``
* **模块标识**：``src/features/execution/ExecutionTimelineToolDetail``
* **顶层函数/组件/Hook**：1
* **类**：0
* **局部函数与匿名回调**：10

主要依赖
--------------------------------------------------------------------------------

``react``、``lucide-react``、``@/components/markdown/MarkdownRenderer.jsx``、``@/components/markdown/card-block/expandedStore.js``、``@/components/markdown/replacementProjection.js``、``@/components/ui/button.tsx``、``@/lib/apiClient.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:498:885:FUNCTION

.. js:function:: hasReplacement(replacements, id)

   实现 ``hasReplacement`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``9``—``15`` 行。

   **参数**

   ``replacements``
      调用方传入的 ``replacements`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``id``
      调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``false``、``Boolean(text && !/^\[executionWindowTool\]$/i.test(text))``。

   **主要协作调用**：``Object.hasOwn``、``content.trim``、``Boolean``、``/^\[executionWindowTool\]$/i.test``。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:929:5389:FUNCTION

.. rubric:: ``memo callback @ 17``

.. code-block:: javascript

   memo callback @ 17({ executionId, conversationId, messageId, card, revision, liveReplacements, isStreaming, messageIsL…)

实现 ``memo`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``17``—``99`` 行。

**参数**

``{ executionId, conversationId, messageId, card, revision, liveReplacements, isStreaming, messageIsL…``
   调用方传入的 ``executionId, conversationId, messageId, card, revision, liveReplacements, isStreaming, messageIsL…`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``( <div data-execution-tool-detail={toolCallId || undefined}> {!renderLive && ( <Button type="button" variant="ghost" size="sm" aria-expanded={expanded} className="h-7 gap-1 px-2 t…``。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``useState``、``useRef``、``hasReplacement``、``useEffect``、``projectReplacementRefs``。

**内部回调数量**：5。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:1505:1706:FUNCTION

.. rubric:: ``expandInnerTool``

.. code-block:: javascript

   expandInnerTool()

实现 ``expandInnerTool`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``29``—``32`` 行；所属函数 ``memo callback @ 17``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setExpandedValue``、``getExpandedKey``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:1723:1789:FUNCTION

.. rubric:: ``useEffect callback @ 34``

.. code-block:: javascript

   useEffect callback @ 34()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``34``—``36`` 行；所属函数 ``memo callback @ 17``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setExpanded``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:1823:2851:FUNCTION

.. rubric:: ``useEffect callback @ 38``

.. code-block:: javascript

   useEffect callback @ 38()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``38``—``55`` 行；所属函数 ``memo callback @ 17``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => controller.abort()``。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``apiClient.get(\x60/chat/executions/${encodeURIComponent(executionId)}/tool-detail\x60, { params: {conversationId, messageId,…``、``apiClient.get``、``encodeURIComponent``。

**内部回调数量**：3。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:2182:2673:FUNCTION

.. rubric:: ``apiClient.get(\x60/chat/executions/${encodeURIComponent(executionId)}/tool-detail\x60, { params: {conversationId, messageId,… callback @ 43``

.. code-block:: javascript

   apiClient.get(`/chat/executions/${encodeURIComponent(executionId)}/tool-detail`, { params: {conversationId, messageId,… callback @ 43(result)

实现 ``apiClient.get(\x60/chat/executions/${encodeURIComponent(executionId)}/tool-detail\x60, { params: {conversationId, messageId,…`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``43``—``51`` 行；所属函数 ``useEffect callback @ 38``。

**参数**

``result``
   调用方传入的 ``result`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**显式抛出**：``new Error('这条工具调用没有可查看的详情。')``。

**主要协作调用**：``hasReplacement``、``setDetail``、``setError``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:2681:2802:FUNCTION

.. rubric:: ``apiClient.get(\x60/chat/executions/${encodeURIComponent(executionId)}/tool-detail\x60, { params: {conversationId, messageId,… callback @ 51``

.. code-block:: javascript

   apiClient.get(`/chat/executions/${encodeURIComponent(executionId)}/tool-detail`, { params: {conversationId, messageId,… callback @ 51(requestError)

实现 ``apiClient.get(\x60/chat/executions/${encodeURIComponent(executionId)}/tool-detail\x60, { params: {conversationId, messageId,…`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``51``—``53`` 行；所属函数 ``useEffect callback @ 38``。

**参数**

``requestError``
   调用方传入的 ``requestError`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setError``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:2819:2844:FUNCTION

.. rubric:: ``returned callback @ 54``

.. code-block:: javascript

   returned callback @ 54()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``54``—``54`` 行；所属函数 ``useEffect callback @ 38``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``controller.abort``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:3632:3767:FUNCTION

.. rubric:: ``onClick callback @ 68``

.. code-block:: javascript

   onClick callback @ 68()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``68``—``71`` 行；所属函数 ``memo callback @ 17``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``expandInnerTool``、``setExpanded``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:4920:4977:FUNCTION

.. rubric:: ``onClick callback @ 88``

.. code-block:: javascript

   onClick callback @ 88()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``88``—``88`` 行；所属函数 ``memo callback @ 17``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setError``、``setAttempt``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:4953:4973:FUNCTION

.. rubric:: ``setAttempt callback @ 88``

.. code-block:: javascript

   setAttempt callback @ 88(value)

设置与 ``Attempt`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``88``—``88`` 行；所属函数 ``onClick callback @ 88``。

**参数**

``value``
   待读取、转换或校验的值。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。
