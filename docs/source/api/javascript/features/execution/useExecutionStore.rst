src/features/execution/useExecutionStore 模块
==============================================================================================

.. js:module:: src/features/execution/useExecutionStore

Active execution ownership overrides a stale persisted message editability flag.

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/execution/useExecutionStore.js``
* **模块标识**：``src/features/execution/useExecutionStore``
* **顶层函数/组件/Hook**：18
* **类**：0
* **局部函数与匿名回调**：34

主要依赖
--------------------------------------------------------------------------------

``zustand``、``../../lib/structuralShare.js``、``./executionStatusModel.js``、``./executionTimelineModel.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:316:354:FUNCTION

.. js:function:: normalizeId(value)

   规范化与 ``Id`` 相关的数据或状态。

   **性质**：同步函数；模块内部入口；源码第 ``6``—``6`` 行。

   **参数**

   ``value``
      待读取、转换或校验的值。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``String(value || '').trim``、``String``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:487:961:FUNCTION

.. js:function:: isMessageExecutionActive(state, conversationIdValue, messageIdValue)

   判断与 ``Message Execution Active`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``9``—``16`` 行。

   **参数**

   ``state``
      调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``conversationIdValue``
      调用方传入的 ``conversationIdValue`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``messageIdValue``
      调用方传入的 ``messageIdValue`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``false``、``Object.values(executions).some((execution) => execution.active === true && normalizeId(execution.messageId || execution.assistantMessageId) === messageId)``。

   **主要协作调用**：``normalizeId``、``Object.values(executions).some``、``Object.values``。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:986:1150:FUNCTION

.. js:function:: emptySession()

   实现 ``emptySession`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``18``—``25`` 行。

   **参数**

   无。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:1176:1670:FUNCTION

.. js:function:: mergeActivity(activities, incoming)

   合并与 ``Activity`` 相关的数据或状态。

   **性质**：同步函数；模块内部入口；源码第 ``27``—``36`` 行。

   **参数**

   ``activities`` （默认值 ``[]``）
      调用方传入的 ``activities`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``incoming`` （默认值 ``{}``）
      调用方传入的 ``incoming`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``Array.isArray(activities) ? activities : []``、``[...source, incoming].slice(-80)``、``next``。

   **主要协作调用**：``normalizeId``、``Array.isArray``、``source.findIndex``、``[...source, incoming].slice``。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:1717:2099:FUNCTION

.. js:function:: shouldIgnoreExecutionUpdate(previous, incoming)

   实现 ``shouldIgnoreExecutionUpdate`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``38``—``43`` 行。

   **参数**

   ``previous`` （默认值 ``{}``）
      调用方传入的 ``previous`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``incoming`` （默认值 ``{}``）
      调用方传入的 ``incoming`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``false``、``true``、``terminal.includes(previous.status) && incoming.active === true && previous.runId === incoming.runId``。

   **主要协作调用**：``Number``、``terminal.includes``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:2126:3145:FUNCTION

.. js:function:: mergeExecution(previous, incoming)

   合并与 ``Execution`` 相关的数据或状态。

   **性质**：同步函数；模块内部入口；源码第 ``45``—``64`` 行。

   **参数**

   ``previous``
      调用方传入的 ``previous`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``incoming``
      调用方传入的 ``incoming`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``previous``、``shareJsonData(previous, { ...previous, ...(!ignore && { ...incoming, thinking: Number(previous.thinking?.revision || 0) > Number(incoming.thinking?.revision || 0) ? previous.think…``。

   **主要协作调用**：``shouldIgnoreExecutionUpdate``、``Math.max``、``executionTimelineRevision``、``shareJsonData``、``Number``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:3171:3284:FUNCTION

.. js:function:: optionalArray(source, key)

   实现 ``optionalArray`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``66``—``67`` 行。

   **参数**

   ``source``
      调用方传入的 ``source`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``key``
      调用方传入的 ``key`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``Object.hasOwn``、``Array.isArray``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:3315:4213:FUNCTION

.. js:function:: normalizeExecution(incoming)

   规范化与 ``Execution`` 相关的数据或状态。

   **性质**：同步函数；模块内部入口；源码第 ``69``—``87`` 行。

   **参数**

   ``incoming`` （默认值 ``{}``）
      调用方传入的 ``incoming`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``null``、``{ ...incoming, executionId, conversationId, // Inline/history nodes are partial projections. Only an explicit server // value can replace an existing queue, action list or other c…``。

   **主要协作调用**：``normalizeId``、``optionalArray``、``Object.hasOwn``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:4246:5499:FUNCTION

.. js:function:: sessionWithExecution(session, incoming)

   实现 ``sessionWithExecution`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``89``—``107`` 行。

   **参数**

   ``session``
      调用方传入的 ``session`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``incoming``
      调用方传入的 ``incoming`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``session``、``{...session, guidanceDrafts: draftsChanged ? drafts : session.guidanceDrafts, guidanceEditor, executions: {...session.executions, [execution.executionId]: execution}}``。

   **主要协作调用**：``mergeExecution``、``Object.entries``、``execution.pendingGuidance?.find``、``execution.activities?.find``。

   **内部回调数量**：2。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:16541:16612:FUNCTION

.. js:function:: upsertExecution(execution)

   实现 ``upsertExecution`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``327``—``327`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``useExecutionStore.getState().upsertExecution``、``useExecutionStore.getState``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:16643:16728:FUNCTION

.. js:function:: openExecution(execution, target)

   打开与 ``Execution`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``328``—``328`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``target``
      调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``useExecutionStore.getState().openExecution``、``useExecutionStore.getState``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:16771:16880:FUNCTION

.. js:function:: consumeExecutionNavigation(conversationId, requestId)

   实现 ``consumeExecutionNavigation`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``329``—``330`` 行。

   **参数**

   ``conversationId``
      Conversation 的公共 UUID。

   ``requestId``
      目标对象的公共或运行时标识。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``useExecutionStore.getState().consumeNavigation``、``useExecutionStore.getState``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:16914:17019:FUNCTION

.. js:function:: openExecutionById(conversationId, executionId)

   打开与 ``Execution By Id`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``331``—``332`` 行。

   **参数**

   ``conversationId``
      Conversation 的公共 UUID。

   ``executionId``
      目标对象的公共或运行时标识。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``useExecutionStore.getState().openById``、``useExecutionStore.getState``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:17060:17155:FUNCTION

.. js:function:: upsertExecutionActivity(execution, activity)

   实现 ``upsertExecutionActivity`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``333``—``334`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``activity``
      调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``useExecutionStore.getState().upsertActivity``、``useExecutionStore.getState``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:17195:17343:FUNCTION

.. js:function:: patchExecutionActivity(conversationId, executionId, activityId, patch)

   实现 ``patchExecutionActivity`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``335``—``336`` 行。

   **参数**

   ``conversationId``
      Conversation 的公共 UUID。

   ``executionId``
      目标对象的公共或运行时标识。

   ``activityId``
      目标对象的公共或运行时标识。

   ``patch``
      调用方传入的 ``patch`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``useExecutionStore.getState().patchActivity``、``useExecutionStore.getState``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:17375:17446:FUNCTION

.. js:function:: closeExecution(conversationId)

   关闭与 ``Execution`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``337``—``337`` 行。

   **参数**

   ``conversationId``
      Conversation 的公共 UUID。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``useExecutionStore.getState().close``、``useExecutionStore.getState``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:17490:17578:FUNCTION

.. js:function:: clearExecutionConversation(conversationId)

   清空与 ``Execution Conversation`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``338``—``339`` 行。

   **参数**

   ``conversationId``
      Conversation 的公共 UUID。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``useExecutionStore.getState().clearConversation``、``useExecutionStore.getState``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:17614:17704:FUNCTION

.. js:function:: openGuidanceEditor(execution, target)

   打开与 ``Guidance Editor`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``340``—``340`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``target``
      调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``useExecutionStore.getState().openGuidanceEditor``、``useExecutionStore.getState``。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:825:956:FUNCTION

.. rubric:: ``Object.values(executions).some callback @ 14``

.. code-block:: javascript

   Object.values(executions).some callback @ 14(execution)

作为 ``Object.values(executions).some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``14``—``15`` 行；所属函数 ``isMessageExecutionActive``。

**参数**

``execution``
   调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``normalizeId``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:1441:1487:FUNCTION

.. rubric:: ``source.findIndex callback @ 31``

.. code-block:: javascript

   source.findIndex callback @ 31(item)

实现 ``source.findIndex`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``31``—``31`` 行；所属函数 ``mergeActivity``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``normalizeId``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:4741:4781:FUNCTION

.. rubric:: ``execution.pendingGuidance?.find callback @ 96``

.. code-block:: javascript

   execution.pendingGuidance?.find callback @ 96(item)

作为 ``execution.pendingGuidance?.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``96``—``96`` 行；所属函数 ``sessionWithExecution``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:4826:4958:FUNCTION

.. rubric:: ``execution.activities?.find callback @ 97``

.. code-block:: javascript

   execution.activities?.find callback @ 97(activity)

作为 ``execution.activities?.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``97``—``98`` 行；所属函数 ``sessionWithExecution``。

**参数**

``activity``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:5544:16505:FUNCTION

.. rubric:: ``create callback @ 109``

.. code-block:: javascript

   create callback @ 109(set)

创建与 ``create`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``109``—``325`` 行。

**参数**

``set``
   调用方传入的 ``set`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**内部回调数量**：13。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:5598:6302:FUNCTION

.. rubric:: ``upsertExecution``

.. code-block:: javascript

   upsertExecution(incoming)

实现 ``upsertExecution`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``112``—``128`` 行；所属函数 ``create callback @ 109``。

**参数**

``incoming``
   调用方传入的 ``incoming`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:5626:6301:FUNCTION

.. rubric:: ``set callback @ 113``

.. code-block:: javascript

   set callback @ 113(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``113``—``128`` 行；所属函数 ``upsertExecution``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{ sessions: { ...state.sessions, [conversationId]: { ...nextSession, }, }, }``。

**主要协作调用**：``normalizeExecution``、``emptySession``、``sessionWithExecution``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:6325:7253:FUNCTION

.. rubric:: ``openExecution``

.. code-block:: javascript

   openExecution(incoming, target)

打开与 ``Execution`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``130``—``148`` 行；所属函数 ``create callback @ 109``。

**参数**

``incoming``
   调用方传入的 ``incoming`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``target`` （默认值 ``null``）
   调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:6367:7252:FUNCTION

.. rubric:: ``set callback @ 131``

.. code-block:: javascript

   set callback @ 131(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``131``—``148`` 行；所属函数 ``openExecution``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{ sessions: { ...state.sessions, [conversationId]: { ...sessionWithExecution(session, execution), isOpen: true, activeExecutionId: execution.executionId, navigationRequest: target…``。

**主要协作调用**：``normalizeExecution``、``emptySession``、``sessionWithExecution``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:7271:8023:FUNCTION

.. rubric:: ``openById``

.. code-block:: javascript

   openById(conversationIdValue, executionIdValue)

打开与 ``By Id`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``150``—``167`` 行；所属函数 ``create callback @ 109``。

**参数**

``conversationIdValue``
   调用方传入的 ``conversationIdValue`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``executionIdValue``
   调用方传入的 ``executionIdValue`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:7328:8022:FUNCTION

.. rubric:: ``set callback @ 151``

.. code-block:: javascript

   set callback @ 151(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``151``—``167`` 行；所属函数 ``openById``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{ sessions: { ...state.sessions, [conversationId]: { ...session, isOpen: true, activeExecutionId: executionId, navigationRequest: null, }, }, }``。

**主要协作调用**：``normalizeId``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:8050:8449:FUNCTION

.. rubric:: ``consumeNavigation``

.. code-block:: javascript

   consumeNavigation(conversationIdValue, requestId)

实现 ``consumeNavigation`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``169``—``175`` 行；所属函数 ``create callback @ 109``。

**参数**

``conversationIdValue``
   调用方传入的 ``conversationIdValue`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``requestId``
   目标对象的公共或运行时标识。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:8099:8448:FUNCTION

.. rubric:: ``set callback @ 170``

.. code-block:: javascript

   set callback @ 170(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``170``—``175`` 行；所属函数 ``consumeNavigation``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{ sessions: { ...state.sessions, [conversationId]: { ...session, navigationRequest: null } } }``。

**主要协作调用**：``normalizeId``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:8471:9531:FUNCTION

.. rubric:: ``upsertActivity``

.. code-block:: javascript

   upsertActivity(executionRef, activity)

实现 ``upsertActivity`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``177``—``198`` 行；所属函数 ``create callback @ 109``。

**参数**

``executionRef`` （默认值 ``{}``）
   调用方传入的 ``executionRef`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``activity`` （默认值 ``{}``）
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:8522:9530:FUNCTION

.. rubric:: ``set callback @ 178``

.. code-block:: javascript

   set callback @ 178(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``178``—``198`` 行；所属函数 ``upsertActivity``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{ sessions: { ...state.sessions, [conversationId]: { ...sessionWithExecution(session, execution), }, }, }``。

**主要协作调用**：``normalizeId``、``emptySession``、``normalizeExecution``、``mergeExecution``、``mergeActivity``、``sessionWithExecution``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:9554:11049:FUNCTION

.. rubric:: ``patchActivity``

.. code-block:: javascript

   patchActivity(conversationIdValue, executionIdValue, activityIdValue, patch)

实现 ``patchActivity`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``200``—``228`` 行；所属函数 ``create callback @ 109``。

**参数**

``conversationIdValue``
   调用方传入的 ``conversationIdValue`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``executionIdValue``
   调用方传入的 ``executionIdValue`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``activityIdValue``
   调用方传入的 ``activityIdValue`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``patch`` （默认值 ``{}``）
   调用方传入的 ``patch`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:9640:11048:FUNCTION

.. rubric:: ``set callback @ 201``

.. code-block:: javascript

   set callback @ 201(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``201``—``228`` 行；所属函数 ``patchActivity``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{ sessions: { ...state.sessions, [conversationId]: { ...session, executions: { ...session.executions, [executionId]: { ...execution, activities }, }, }, }, }``。

**主要协作调用**：``normalizeId``、``(execution.activities || []).map``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:10135:10613:FUNCTION

.. rubric:: ``(execution.activities || []).map callback @ 208``

.. code-block:: javascript

   (execution.activities || []).map callback @ 208(item)

作为 ``(execution.activities || []).map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``208``—``215`` 行；所属函数 ``set callback @ 201``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``item``、``{...item, ...patch, id: activityId}``。

**主要协作调用**：``normalizeId``、``['pending', 'failed'].includes``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:11064:11528:FUNCTION

.. rubric:: ``close``

.. code-block:: javascript

   close(conversationIdValue)

关闭与 ``close`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``230``—``241`` 行；所属函数 ``create callback @ 109``。

**参数**

``conversationIdValue``
   调用方传入的 ``conversationIdValue`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:11103:11527:FUNCTION

.. rubric:: ``set callback @ 231``

.. code-block:: javascript

   set callback @ 231(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``231``—``241`` 行；所属函数 ``close``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{ sessions: { ...state.sessions, [conversationId]: { ...session, isOpen: false, navigationRequest: null }, }, }``。

**主要协作调用**：``normalizeId``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:11555:11904:FUNCTION

.. rubric:: ``clearConversation``

.. code-block:: javascript

   clearConversation(conversationIdValue)

清空与 ``Conversation`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``243``—``250`` 行；所属函数 ``create callback @ 109``。

**参数**

``conversationIdValue``
   调用方传入的 ``conversationIdValue`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:11594:11903:FUNCTION

.. rubric:: ``set callback @ 244``

.. code-block:: javascript

   set callback @ 244(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``244``—``250`` 行；所属函数 ``clearConversation``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{ sessions }``。

**主要协作调用**：``normalizeId``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:11932:14314:FUNCTION

.. rubric:: ``openGuidanceEditor``

.. code-block:: javascript

   openGuidanceEditor(incoming, {guidanceId, mode = 'rewrite', timelineActivity = null})

打开与 ``Guidance Editor`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``252``—``286`` 行；所属函数 ``create callback @ 109``。

**参数**

``incoming``
   调用方传入的 ``incoming`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``{guidanceId, mode = 'rewrite', timelineActivity = null}`` （默认值 ``{}``）
   调用方传入的 ``guidanceId, mode = 'rewrite', timelineActivity = null`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``opened``。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:12053:14281:FUNCTION

.. rubric:: ``set callback @ 254``

.. code-block:: javascript

   set callback @ 254(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``254``—``284`` 行；所属函数 ``openGuidanceEditor``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{sessions: {...state.sessions, [cid]: {...session, isOpen: true, activeExecutionId: execution.executionId, guidanceDrafts: {...session.guidanceDrafts, [draftKey]: draft}, guidance…``。

**主要协作调用**：``normalizeExecution``、``emptySession``、``sessionWithExecution``、``current.activities?.find``、``hasPagedExecutionTimeline``、``isUserExecutionGuidance``、``['rewrite', 'correction'].includes``、``Array.isArray``、``source.attachments.map``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:12475:12515:FUNCTION

.. rubric:: ``current.activities?.find callback @ 261``

.. code-block:: javascript

   current.activities?.find callback @ 261(activity)

作为 ``current.activities?.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``261``—``261`` 行；所属函数 ``set callback @ 254``。

**参数**

``activity``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:13500:13521:FUNCTION

.. rubric:: ``source.attachments.map callback @ 272``

.. code-block:: javascript

   source.attachments.map callback @ 272(item)

作为 ``source.attachments.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``272``—``272`` 行；所属函数 ``set callback @ 254``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:14343:14861:FUNCTION

.. rubric:: ``updateGuidanceDraft``

.. code-block:: javascript

   updateGuidanceDraft(cid, draftKey, content)

更新与 ``Guidance Draft`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``288``—``296`` 行；所属函数 ``create callback @ 109``。

**参数**

``cid``
   调用方传入的 ``cid`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``draftKey``
   调用方传入的 ``draftKey`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``content``
   消息、文档或模型输出内容。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:14376:14860:FUNCTION

.. rubric:: ``set callback @ 288``

.. code-block:: javascript

   set callback @ 288(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``288``—``296`` 行；所属函数 ``updateGuidanceDraft``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{sessions: {...state.sessions, [cid]: {...session, guidanceDrafts: { ...session.guidanceDrafts, [draftKey]: {...draft, content, state: 'editing', submissionId: null, submittedCont…``。

**主要协作调用**：``['submitting', 'uncertain', 'sent'].includes``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:14889:15558:FUNCTION

.. rubric:: ``patchGuidanceDraft``

.. code-block:: javascript

   patchGuidanceDraft(cid, draftKey, patch, expectedSubmissionId)

实现 ``patchGuidanceDraft`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``298``—``307`` 行；所属函数 ``create callback @ 109``。

**参数**

``cid``
   调用方传入的 ``cid`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``draftKey``
   调用方传入的 ``draftKey`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``patch``
   调用方传入的 ``patch`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``expectedSubmissionId`` （默认值 ``null``）
   目标对象的公共或运行时标识。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:14949:15557:FUNCTION

.. rubric:: ``set callback @ 298``

.. code-block:: javascript

   set callback @ 298(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``298``—``307`` 行；所属函数 ``patchGuidanceDraft``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{sessions: {...state.sessions, [cid]: {...session, guidanceDrafts: { ...session.guidanceDrafts, [draftKey]: {...draft, ...patch}, }, guidanceEditor: patch.state === 'sent' && sess…``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:15587:15853:FUNCTION

.. rubric:: ``closeGuidanceEditor``

.. code-block:: javascript

   closeGuidanceEditor(cid, executionId)

关闭与 ``Guidance Editor`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``309``—``313`` 行；所属函数 ``create callback @ 109``。

**参数**

``cid``
   调用方传入的 ``cid`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``executionId``
   目标对象的公共或运行时标识。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:15614:15852:FUNCTION

.. rubric:: ``set callback @ 309``

.. code-block:: javascript

   set callback @ 309(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``309``—``313`` 行；所属函数 ``closeGuidanceEditor``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{sessions: {...state.sessions, [cid]: {...session, guidanceEditor: null}}}``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:15882:16500:FUNCTION

.. rubric:: ``reopenGuidanceDraft``

.. code-block:: javascript

   reopenGuidanceDraft(cid, executionId, draftKey)

实现 ``reopenGuidanceDraft`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``315``—``324`` 行；所属函数 ``create callback @ 109``。

**参数**

``cid``
   调用方传入的 ``cid`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``executionId``
   目标对象的公共或运行时标识。

``draftKey``
   调用方传入的 ``draftKey`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 更新 React 或全局 Store 状态。

**主要协作调用**：``set``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionStore.js:15919:16499:FUNCTION

.. rubric:: ``set callback @ 315``

.. code-block:: javascript

   set callback @ 315(state)

设置与 ``set`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``315``—``324`` 行；所属函数 ``reopenGuidanceDraft``。

**参数**

``state``
   调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``state``、``{sessions: {...state.sessions, [cid]: {...session, guidanceEditor: {executionId, draftKey}, navigationSequence: requestId, navigationRequest: {guidanceEditor: true, requestId}}}}``。
