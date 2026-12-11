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
* **顶层函数/组件/Hook**：2
* **类**：0
* **局部函数与匿名回调**：12

主要依赖
--------------------------------------------------------------------------------

``react``、``lucide-react``、``@/components/markdown/MarkdownRenderer.jsx``、``@/components/markdown/card-block/expandedStore.js``、``@/components/markdown/replacementProjection.js``、``@/components/markdown/replacementProtocol.js``、``@/components/ui/button.tsx``、``@/lib/apiClient.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:599:690:FUNCTION

.. js:function:: hasDetailContent(entry)

   实现 ``hasDetailContent`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``10``—``10`` 行。

   **参数**

   ``entry``
      调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``Boolean``、``entry.content.trim``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:717:6549:FUNCTION

.. js:function:: ScopedToolDetail({ executionId, conversationId, messageId, card, revision, liveReplacements, isStreaming, messageIsL…)

   渲染 ``ScopedToolDetail`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；模块内部入口；源码第 ``12``—``114`` 行。

   **参数**

   ``{ executionId, conversationId, messageId, card, revision, liveReplacements, isStreaming, messageIsL…``
      调用方传入的 ``executionId, conversationId, messageId, card, revision, liveReplacements, isStreaming, messageIsL…`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``( <div data-execution-tool-detail={toolCallId || undefined}> {!liveComplete && ( <Button type="button" variant="ghost" size="sm" aria-expanded={expanded} className="h-7 gap-1 px-2…``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。

   **主要协作调用**：``useState``、``useRef``、``useMemo``、``useEffect``、``Boolean``。

   **内部回调数量**：7。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:1233:1432:FUNCTION

.. rubric:: ``useMemo callback @ 22``

.. code-block:: javascript

   useMemo callback @ 22()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``22``—``26`` 行；所属函数 ``ScopedToolDetail``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``next``。

**主要协作调用**：``projectReplacementRefs``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:1521:2191:FUNCTION

.. rubric:: ``useMemo callback @ 27``

.. code-block:: javascript

   useMemo callback @ 27()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``27``—``38`` 行；所属函数 ``ScopedToolDetail``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``{ hasLivePreview, liveComplete: hasLivePreview && (!innerReplacementId || replacementId === innerReplacementId || liveRoot.type === 'toolCalling' || hasDetailContent(liveInner)), }``。

**主要协作调用**：``normalizeReplacementEntry``、``hasDetailContent``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:2275:2476:FUNCTION

.. rubric:: ``expandInnerTool``

.. code-block:: javascript

   expandInnerTool()

实现 ``expandInnerTool`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``40``—``43`` 行；所属函数 ``ScopedToolDetail``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setExpandedValue``、``getExpandedKey``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:2493:2559:FUNCTION

.. rubric:: ``useEffect callback @ 45``

.. code-block:: javascript

   useEffect callback @ 45()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``45``—``47`` 行；所属函数 ``ScopedToolDetail``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setExpanded``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:2593:3933:FUNCTION

.. rubric:: ``useEffect callback @ 49``

.. code-block:: javascript

   useEffect callback @ 49()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``49``—``70`` 行；所属函数 ``ScopedToolDetail``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => controller.abort()``。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``apiClient.get(\x60/chat/executions/${encodeURIComponent(executionId)}/tool-detail\x60, { params: {conversationId, messageId,…``、``apiClient.get``、``encodeURIComponent``。

**内部回调数量**：3。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:2954:3755:FUNCTION

.. rubric:: ``apiClient.get(\x60/chat/executions/${encodeURIComponent(executionId)}/tool-detail\x60, { params: {conversationId, messageId,… callback @ 54``

.. code-block:: javascript

   apiClient.get(`/chat/executions/${encodeURIComponent(executionId)}/tool-detail`, { params: {conversationId, messageId,… callback @ 54(result)

实现 ``apiClient.get(\x60/chat/executions/${encodeURIComponent(executionId)}/tool-detail\x60, { params: {conversationId, messageId,…`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``54``—``66`` 行；所属函数 ``useEffect callback @ 49``。

**参数**

``result``
   调用方传入的 ``result`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**显式抛出**：``new Error('这条工具调用没有可查看的详情。')``。

**主要协作调用**：``hasDetailContent``、``normalizeReplacementEntry``、``setDetail``、``setError``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:3763:3884:FUNCTION

.. rubric:: ``apiClient.get(\x60/chat/executions/${encodeURIComponent(executionId)}/tool-detail\x60, { params: {conversationId, messageId,… callback @ 66``

.. code-block:: javascript

   apiClient.get(`/chat/executions/${encodeURIComponent(executionId)}/tool-detail`, { params: {conversationId, messageId,… callback @ 66(requestError)

实现 ``apiClient.get(\x60/chat/executions/${encodeURIComponent(executionId)}/tool-detail\x60, { params: {conversationId, messageId,…`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``66``—``68`` 行；所属函数 ``useEffect callback @ 49``。

**参数**

``requestError``
   调用方传入的 ``requestError`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setError``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:3901:3926:FUNCTION

.. rubric:: ``returned callback @ 69``

.. code-block:: javascript

   returned callback @ 69()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``69``—``69`` 行；所属函数 ``useEffect callback @ 49``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``controller.abort``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:4713:4848:FUNCTION

.. rubric:: ``onClick callback @ 83``

.. code-block:: javascript

   onClick callback @ 83()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``83``—``86`` 行；所属函数 ``ScopedToolDetail``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``expandInnerTool``、``setExpanded``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:6041:6098:FUNCTION

.. rubric:: ``onClick callback @ 103``

.. code-block:: javascript

   onClick callback @ 103()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``103``—``103`` 行；所属函数 ``ScopedToolDetail``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setError``、``setAttempt``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:6074:6094:FUNCTION

.. rubric:: ``setAttempt callback @ 103``

.. code-block:: javascript

   setAttempt callback @ 103(value)

设置与 ``Attempt`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``103``—``103`` 行；所属函数 ``onClick callback @ 103``。

**参数**

``value``
   待读取、转换或校验的值。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/ExecutionTimelineToolDetail.jsx:6749:6911:FUNCTION

.. rubric:: ``memo callback @ 118``

.. code-block:: javascript

   memo callback @ 118(props)

实现 ``memo`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``118``—``121`` 行。

**参数**

``props``
   React 组件属性。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``JSON.stringify``。
