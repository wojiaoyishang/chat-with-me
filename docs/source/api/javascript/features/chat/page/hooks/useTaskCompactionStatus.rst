src/features/chat/page/hooks/useTaskCompactionStatus 模块
======================================================================================================================

.. js:module:: src/features/chat/page/hooks/useTaskCompactionStatus

Read the current live run, independently of the execution selected in the side panel.

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/chat/page/hooks/useTaskCompactionStatus.js``
* **模块标识**：``src/features/chat/page/hooks/useTaskCompactionStatus``
* **顶层函数/组件/Hook**：2
* **类**：0
* **局部函数与匿名回调**：8

主要依赖
--------------------------------------------------------------------------------

``react``、``@/context/useEventStore.jsx``、``@/runtime/backend/connection.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useTaskCompactionStatus.js:240:275:FUNCTION

.. js:function:: readBackendEpoch()

   实现 ``readBackendEpoch`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``5``—``5`` 行。

   **参数**

   无。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``getBackendConnection``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useTaskCompactionStatus.js:485:4203:FUNCTION

.. js:function:: useTaskCompactionStatus(conversationId)

   Read the current live run, independently of the execution selected in the side panel.

   **性质**：同步函数；导出 API；源码第 ``10``—``86`` 行。

   **参数**

   ``conversationId``
      Conversation 的公共 UUID。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``activity === scope``。

   **副作用**

   * 注册事件、DOM 或运行时订阅。

   **主要协作调用**：``useSyncExternalStore``、``useMemo``、``useState``、``useEffect``。

   **内部回调数量**：2。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useTaskCompactionStatus.js:766:797:FUNCTION

.. rubric:: ``useMemo callback @ 12``

.. code-block:: javascript

   useMemo callback @ 12()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``12``—``12`` 行；所属函数 ``useTaskCompactionStatus``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useTaskCompactionStatus.js:892:4158:FUNCTION

.. rubric:: ``useEffect callback @ 15``

.. code-block:: javascript

   useEffect callback @ 15()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``15``—``83`` 行；所属函数 ``useTaskCompactionStatus``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => { unsubscribe(); unsubscribeTransport(); }``。

**副作用**

* 注册事件、DOM 或运行时订阅。

**主要协作调用**：``onEvent({event: ['execution.state.changed', ...TURN_EVENTS], conversationId: scope.conversationId, direction: 'incoming…``、``onEvent``、``onEvent({event: ['transport.connected', 'transport.disconnected'], directions: ['incoming', 'local'], keepAlive: false}…``。

**内部回调数量**：6。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useTaskCompactionStatus.js:1155:1301:FUNCTION

.. rubric:: ``update``

.. code-block:: javascript

   update(running)

更新与 ``update`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``23``—``27`` 行；所属函数 ``useEffect callback @ 15``。

**参数**

``running``
   调用方传入的 ``running`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``setActivity``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useTaskCompactionStatus.js:1327:1477:FUNCTION

.. rubric:: ``resetRun``

.. code-block:: javascript

   resetRun(nextRunId)

重置与 ``Run`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``28``—``33`` 行；所属函数 ``useEffect callback @ 15``。

**参数**

``nextRunId`` （默认值 ``null``）
   目标对象的公共或运行时标识。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``update``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useTaskCompactionStatus.js:1504:1693:FUNCTION

.. rubric:: ``retireRun``

.. code-block:: javascript

   retireRun(id)

实现 ``retireRun`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``34``—``38`` 行；所属函数 ``useEffect callback @ 15``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``retiredRuns.add``、``retiredRuns.delete``、``retiredRuns.values().next``、``retiredRuns.values``、``resetRun``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useTaskCompactionStatus.js:1894:3678:FUNCTION

.. rubric:: ``onEvent({event: ['execution.state.changed', ...TURN_EVENTS], conversationId: scope.conversationId, direction: 'incoming… callback @ 41``

.. code-block:: javascript

   onEvent({event: ['execution.state.changed', ...TURN_EVENTS], conversationId: scope.conversationId, direction: 'incoming… callback @ 41({event, payload, eventRunId})

处理 ``Event({event: ['execution.state.changed', ...TURN EVENTS], conversation Id: scope.conversation Id, direction: 'incoming…`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``41``—``72`` 行；所属函数 ``useEffect callback @ 15``。

**参数**

``{event, payload, eventRunId}``
   目标对象的公共或运行时标识。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``readBackendEpoch``、``retiredRuns.has``、``retireRun``、``resetRun``、``Number``、``INACTIVE_STATUSES.has``、``update``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useTaskCompactionStatus.js:3856:4053:FUNCTION

.. rubric:: ``onEvent({event: ['transport.connected', 'transport.disconnected'], directions: ['incoming', 'local'], keepAlive: false}… callback @ 74``

.. code-block:: javascript

   onEvent({event: ['transport.connected', 'transport.disconnected'], directions: ['incoming', 'local'], keepAlive: false}… callback @ 74({event})

处理 ``Event({event: ['transport.connected', 'transport.disconnected'], directions: ['incoming', 'local'], keep Alive: false}…`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``74``—``78`` 行；所属函数 ``useEffect callback @ 15``。

**参数**

``{event}``
   语义事件名或 EventEnvelope。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``readBackendEpoch``、``resetRun``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useTaskCompactionStatus.js:4070:4151:FUNCTION

.. rubric:: ``returned callback @ 79``

.. code-block:: javascript

   returned callback @ 79()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``79``—``82`` 行；所属函数 ``useEffect callback @ 15``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 注册事件、DOM 或运行时订阅。

**主要协作调用**：``unsubscribe``、``unsubscribeTransport``。
