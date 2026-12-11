src/features/chat/page/utils/compactionJob 模块
==================================================================================================

.. js:module:: src/features/chat/page/utils/compactionJob

Poll the Worker job shared by single and batch context compression.

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/chat/page/utils/compactionJob.js``
* **模块标识**：``src/features/chat/page/utils/compactionJob``
* **顶层函数/组件/Hook**：2
* **类**：0
* **局部函数与匿名回调**：2

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/chat/page/utils/compactionJob.js:84:395:FUNCTION

.. js:function:: waitForPoll(signal)

   实现 ``waitForPoll`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``3``—``12`` 行。

   **参数**

   ``signal``
      AbortSignal，用于取消异步操作。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **副作用**

   * 注册事件、DOM 或运行时订阅。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/chat/page/utils/compactionJob.js:396:1180:FUNCTION

.. js:function:: watchCompactionJob({initialState, read, signal, active, onState, invalidResponse, failed})

   Poll the Worker job shared by single and batch context compression.

   **性质**：异步函数；导出 API；源码第 ``15``—``31`` 行。

   **参数**

   ``{initialState, read, signal, active, onState, invalidResponse, failed}``
      调用方传入的 ``initialState, read, signal, active, onState, invalidResponse, failed`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``null``、``state.result``。

   **显式抛出**：``new Error(invalidResponse)``、``new Error(state.error || failed)``。

   **主要协作调用**：``onState``、``runningStatuses.has``、``waitForPoll``、``active``、``read``。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/chat/page/utils/compactionJob.js:107:394:FUNCTION

.. rubric:: ``anonymous callback @ 3``

.. code-block:: javascript

   anonymous callback @ 3(resolve)

实现 ``anonymous`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``3``—``12`` 行；所属函数 ``waitForPoll``。

**参数**

``resolve``
   调用方传入的 ``resolve`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 注册事件、DOM 或运行时订阅。

**主要协作调用**：``setTimeout``、``signal.addEventListener``、``finish``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/utils/compactionJob.js:138:253:FUNCTION

.. rubric:: ``finish``

.. code-block:: javascript

   finish()

实现 ``finish`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``4``—``8`` 行；所属函数 ``anonymous callback @ 3``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``clearTimeout``、``signal.removeEventListener``、``resolve``。
