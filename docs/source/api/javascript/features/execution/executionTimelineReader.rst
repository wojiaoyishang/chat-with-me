src/features/execution/executionTimelineReader 模块
==========================================================================================================

.. js:module:: src/features/execution/executionTimelineReader

Owns one open execution window. All outstanding reads are cancelled on disposal.

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/execution/executionTimelineReader.js``
* **模块标识**：``src/features/execution/executionTimelineReader``
* **顶层函数/组件/Hook**：2
* **类**：0
* **局部函数与匿名回调**：14

主要依赖
--------------------------------------------------------------------------------

``./executionTimelineModel.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:302:415:FUNCTION

.. js:function:: newExecutionTimelineSnapshot()

   实现 ``newExecutionTimelineSnapshot`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``11``—``16`` 行。

   **参数**

   无。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``newExecutionTimeline``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:416:7234:FUNCTION

.. js:function:: createExecutionTimelineReader({scope, read, publish})

   Owns one open execution window. All outstanding reads are cancelled on disposal.

   **性质**：同步函数；导出 API；源码第 ``19``—``187`` 行。

   **参数**

   ``{scope, read, publish}``
      调用方传入的 ``scope, read, publish`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{ navigate(target, execution) { if (disposed) return; if (target && target !== lastNavigation) { lastNavigation = target; const anchor = executionTimelineAnchor(execution, target)…``。

   **副作用**

   * 改变前端路由或浏览器历史。

   **主要协作调用**：``newExecutionTimelineSnapshot``。

   **内部回调数量**：13。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:870:960:FUNCTION

.. rubric:: ``update``

.. code-block:: javascript

   update(patch)

更新与 ``update`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``29``—``32`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

``patch``
   调用方传入的 ``patch`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``publish``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:982:1301:FUNCTION

.. rubric:: ``readPage``

.. code-block:: javascript

   async readPage(params, controller)

实现 ``readPage`` 对应的前端处理。

**性质**：异步局部函数；源码第 ``33``—``39`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

``params``
   调用方传入的 ``params`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``controller``
   调用方传入的 ``controller`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``page``。

**显式抛出**：``new Error('无法读取这次执行的时间线。')``。

**主要协作调用**：``read``、``sameExecutionTimelineScope``、``Array.isArray``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:1328:1394:FUNCTION

.. rubric:: ``resetSyncRead``

.. code-block:: javascript

   resetSyncRead()

重置与 ``Sync Read`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``40``—``43`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``syncRead?.abort``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:1413:3310:FUNCTION

.. rubric:: ``sync``

.. code-block:: javascript

   async sync()

实现 ``sync`` 对应的前端处理。

**性质**：异步局部函数；源码第 ``45``—``84`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**显式抛出**：``new Error('无法继续同步执行时间线。')``。

**主要协作调用**：``update``、``readPage``、``Array.isArray``、``windowRead?.controller.abort``、``mergeExecutionTimeline``、``newExecutionTimeline``、``loadWindow``、``scheduleSync``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:3337:3522:FUNCTION

.. rubric:: ``scheduleSync``

.. code-block:: javascript

   scheduleSync()

实现 ``scheduleSync`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``86``—``93`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``queueMicrotask``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:3440:3514:FUNCTION

.. rubric:: ``queueMicrotask callback @ 89``

.. code-block:: javascript

   queueMicrotask callback @ 89()

实现 ``queueMicrotask`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``89``—``92`` 行；所属函数 ``scheduleSync``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``sync``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:3547:5192:FUNCTION

.. rubric:: ``loadWindow``

.. code-block:: javascript

   async loadWindow(intent)

加载与 ``Window`` 相关的数据或状态。

**性质**：异步局部函数；源码第 ``95``—``132`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

``intent``
   调用方传入的 ``intent`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**显式抛出**：``new Error('无法重新加载执行时间线。')``、``new Error('没有找到所选的执行记录。')``。

**主要协作调用**：``windowRead?.controller.abort``、``resetSyncRead``、``update``、``readPage``、``loadWindow``、``mergeExecutionTimeline``、``newExecutionTimeline``、``findExecutionTimelineItem``、``intent.onBeforeMerge``、``scheduleSync``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:5207:6287:FUNCTION

.. rubric:: ``navigate``

.. code-block:: javascript

   navigate(target, execution)

实现 ``navigate`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``135``—``157`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

``target``
   调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``execution``
   调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**副作用**

* 改变前端路由或浏览器历史。

**主要协作调用**：``executionTimelineAnchor``、``findExecutionTimelineItem``、``loadWindow``、``windowRead.controller.abort``、``update``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:6288:6403:FUNCTION

.. rubric:: ``loadLatest``

.. code-block:: javascript

   loadLatest()

加载与 ``Latest`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``158``—``160`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``loadWindow``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:6404:6646:FUNCTION

.. rubric:: ``loadOlder``

.. code-block:: javascript

   loadOlder(onBeforeMerge)

加载与 ``Older`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``161``—``165`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

``onBeforeMerge``
   调用方提供的事件回调。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``loadWindow``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:6647:6811:FUNCTION

.. rubric:: ``observeRevision``

.. code-block:: javascript

   observeRevision(value)

实现 ``observeRevision`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``166``—``169`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

``value``
   待读取、转换或校验的值。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``Math.max``、``executionTimelineRevision``、``scheduleSync``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:6812:6902:FUNCTION

.. rubric:: ``reconnect``

.. code-block:: javascript

   reconnect()

实现 ``reconnect`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``170``—``173`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``scheduleSync``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:6903:7091:FUNCTION

.. rubric:: ``retry``

.. code-block:: javascript

   retry()

实现 ``retry`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``174``—``180`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``loadWindow``、``scheduleSync``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineReader.js:7092:7224:FUNCTION

.. rubric:: ``dispose``

.. code-block:: javascript

   dispose()

实现 ``dispose`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``181``—``185`` 行；所属函数 ``createExecutionTimelineReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``windowRead?.controller.abort``、``resetSyncRead``。
