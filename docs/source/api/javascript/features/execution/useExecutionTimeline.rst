src/features/execution/useExecutionTimeline 模块
====================================================================================================

.. js:module:: src/features/execution/useExecutionTimeline

该模块实现 CWM 前端中的组件、Hook、状态或辅助逻辑。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/execution/useExecutionTimeline.js``
* **模块标识**：``src/features/execution/useExecutionTimeline``
* **顶层函数/组件/Hook**：1
* **类**：0
* **局部函数与匿名回调**：10

主要依赖
--------------------------------------------------------------------------------

``react``、``@/context/useEventStore.jsx``、``@/lib/apiClient.js``、``./executionTimelineModel.js``、``./executionTimelineReader.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:369:2466:FUNCTION

.. js:function:: useExecutionTimeline({execution, open, navigationRequest})

   封装 ``useExecutionTimeline`` Hook，向调用组件提供相关状态、动作与生命周期清理。

   **性质**：同步函数；导出 API；源码第 ``7``—``52`` 行。

   **参数**

   ``{execution, open, navigationRequest}``
      调用方传入的 ``execution, open, navigationRequest`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{ enabled, ...snapshot, loadOlder: useCallback((onBeforeMerge) => readerRef.current?.loadOlder(onBeforeMerge), []), loadLatest: useCallback(() => readerRef.current?.loadLatest(),…``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。
   * 注册事件、DOM 或运行时订阅。
   * 改变前端路由或浏览器历史。

   **主要协作调用**：``Boolean``、``hasPagedExecutionTimeline``、``executionTimelineScope``、``useRef``、``useState``、``useEffect``、``useCallback``。

   **内部回调数量**：7。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:746:1508:FUNCTION

.. rubric:: ``useEffect callback @ 13``

.. code-block:: javascript

   useEffect callback @ 13()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``13``—``30`` 行；所属函数 ``useExecutionTimeline``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => { readerRef.current = null; reader.dispose(); unsubscribe(); }``。

**副作用**

* 发起 HTTP 请求或访问外部服务。
* 注册事件、DOM 或运行时订阅。

**主要协作调用**：``createExecutionTimelineReader``、``setSnapshot``、``newExecutionTimelineSnapshot``、``onEvent({event: 'transport.connected', direction: 'incoming'}).then``、``onEvent``。

**内部回调数量**：3。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:927:1114:FUNCTION

.. rubric:: ``read``

.. code-block:: javascript

   read(params, signal)

实现 ``read`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``17``—``19`` 行；所属函数 ``useEffect callback @ 13``。

**参数**

``params``
   调用方传入的 ``params`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``signal``
   AbortSignal，用于取消异步操作。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``apiClient.get``、``encodeURIComponent``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:1347:1371:FUNCTION

.. rubric:: ``onEvent({event: 'transport.connected', direction: 'incoming'}).then callback @ 24``

.. code-block:: javascript

   onEvent({event: 'transport.connected', direction: 'incoming'}).then callback @ 24()

处理 ``onEvent({event: 'transport.connected', direction: 'incoming'}).then callback`` 对应的事件或订阅结果。

**性质**：同步局部函数；源码第 ``24``—``24`` 行；所属函数 ``useEffect callback @ 13``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``reader.reconnect``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:1388:1501:FUNCTION

.. rubric:: ``returned callback @ 25``

.. code-block:: javascript

   returned callback @ 25()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``25``—``29`` 行；所属函数 ``useEffect callback @ 13``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 注册事件、DOM 或运行时订阅。

**主要协作调用**：``reader.dispose``、``unsubscribe``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:1577:1694:FUNCTION

.. rubric:: ``useEffect callback @ 32``

.. code-block:: javascript

   useEffect callback @ 32()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``32``—``34`` 行；所属函数 ``useExecutionTimeline``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``readerRef.current?.observeTools``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:1813:1923:FUNCTION

.. rubric:: ``useEffect callback @ 36``

.. code-block:: javascript

   useEffect callback @ 36()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``36``—``39`` 行；所属函数 ``useExecutionTimeline``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**副作用**

* 改变前端路由或浏览器历史。

**主要协作调用**：``readerRef.current?.navigate``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:1982:2081:FUNCTION

.. rubric:: ``useEffect callback @ 41``

.. code-block:: javascript

   useEffect callback @ 41()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``41``—``43`` 行；所属函数 ``useExecutionTimeline``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``readerRef.current?.observeRevision``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:2247:2309:FUNCTION

.. rubric:: ``useCallback callback @ 48``

.. code-block:: javascript

   useCallback callback @ 48(onBeforeMerge)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``48``—``48`` 行；所属函数 ``useExecutionTimeline``。

**参数**

``onBeforeMerge``
   调用方提供的事件回调。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``readerRef.current?.loadOlder``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:2348:2385:FUNCTION

.. rubric:: ``useCallback callback @ 49``

.. code-block:: javascript

   useCallback callback @ 49()

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``49``—``49`` 行；所属函数 ``useExecutionTimeline``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``readerRef.current?.loadLatest``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionTimeline.js:2419:2451:FUNCTION

.. rubric:: ``useCallback callback @ 50``

.. code-block:: javascript

   useCallback callback @ 50()

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``50``—``50`` 行；所属函数 ``useExecutionTimeline``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``readerRef.current?.retry``。
