src/features/chat/page/hooks/useMessageNavigation 模块
================================================================================================================

.. js:module:: src/features/chat/page/hooks/useMessageNavigation

该模块实现聊天 Surface、消息树、语音、输入区或消息交互。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/chat/page/hooks/useMessageNavigation.js``
* **模块标识**：``src/features/chat/page/hooks/useMessageNavigation``
* **顶层函数/组件/Hook**：2
* **类**：0
* **局部函数与匿名回调**：10

主要依赖
--------------------------------------------------------------------------------

``react``、``sonner``、``@/lib/apiClient.js``、``@/config.js``、``@/runtime/backend/connection.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:293:945:FUNCTION

.. js:function:: waitForMessage(messageId, scrollToMessage, signal)

   实现 ``waitForMessage`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``7``—``24`` 行。

   **参数**

   ``messageId``
      Message 的公共 UUID。

   ``scrollToMessage``
      调用方传入的 ``scrollToMessage`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``signal``
      AbortSignal，用于取消异步操作。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **副作用**

   * 注册事件、DOM 或运行时订阅。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:946:3755:FUNCTION

.. js:function:: useMessageNavigation({conversationId, scrollToMessage, applyWindow})

   封装 ``useMessageNavigation`` Hook，向调用组件提供相关状态、动作与生命周期清理。

   **性质**：同步函数；导出 API；源码第 ``26``—``88`` 行。

   **参数**

   ``{conversationId, scrollToMessage, applyWindow}``
      调用方传入的 ``conversationId, scrollToMessage, applyWindow`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{jumpToMessage, pendingMessageId, cancelJump}``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。

   **主要协作调用**：``useState``、``useRef``、``useCallback``、``useEffect``。

   **内部回调数量**：3。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:346:944:FUNCTION

.. rubric:: ``anonymous callback @ 7``

.. code-block:: javascript

   anonymous callback @ 7(resolve)

实现 ``anonymous`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``7``—``24`` 行；所属函数 ``waitForMessage``。

**参数**

``resolve``
   调用方传入的 ``resolve`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 注册事件、DOM 或运行时订阅。

**主要协作调用**：``signal.addEventListener``、``requestAnimationFrame``。

**内部回调数量**：3。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:414:548:FUNCTION

.. rubric:: ``finish``

.. code-block:: javascript

   finish(success)

实现 ``finish`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``10``—``14`` 行；所属函数 ``anonymous callback @ 7``。

**参数**

``success``
   调用方传入的 ``success`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``cancelAnimationFrame``、``signal.removeEventListener``、``resolve``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:567:587:FUNCTION

.. rubric:: ``abort``

.. code-block:: javascript

   abort()

实现 ``abort`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``15``—``15`` 行；所属函数 ``anonymous callback @ 7``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``finish``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:607:839:FUNCTION

.. rubric:: ``locate``

.. code-block:: javascript

   locate()

实现 ``locate`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``16``—``21`` 行；所属函数 ``anonymous callback @ 7``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``finish(false)``、``finish(true)``。

**主要协作调用**：``finish``、``scrollToMessage``、``requestAnimationFrame``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:1283:1406:FUNCTION

.. rubric:: ``useCallback callback @ 32``

.. code-block:: javascript

   useCallback callback @ 32()

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``32``—``36`` 行；所属函数 ``useMessageNavigation``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``request.current?.controller.abort``、``setPendingMessageId``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:1427:1592:FUNCTION

.. rubric:: ``useEffect callback @ 37``

.. code-block:: javascript

   useEffect callback @ 37()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``37``—``43`` 行；所属函数 ``useMessageNavigation``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``() => { request.current?.controller.abort(); request.current = null; }``。

**主要协作调用**：``setPendingMessageId``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:1482:1585:FUNCTION

.. rubric:: ``returned callback @ 39``

.. code-block:: javascript

   returned callback @ 39()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``39``—``42`` 行；所属函数 ``useEffect callback @ 37``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``request.current?.controller.abort``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:1652:3632:FUNCTION

.. rubric:: ``useCallback callback @ 45``

.. code-block:: javascript

   useCallback callback @ 45(messageId)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``45``—``85`` 行；所属函数 ``useMessageNavigation``。

**参数**

``messageId``
   Message 的公共 UUID。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``Promise.resolve(false)``、``request.current.promise``、``Promise.resolve(true)``、``operation.promise``。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``Promise.resolve``、``cancelJump``、``scrollToMessage``、``getBackendConnection``、``setPendingMessageId``、``(async () => { try { const data = await apiClient.post(apiEndpoint.CHAT_MESSAGES_BATCH_ENDPOINT, { conversationId, arou…``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:2171:2300:FUNCTION

.. rubric:: ``active``

.. code-block:: javascript

   active()

实现 ``active`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``56``—``57`` 行；所属函数 ``useCallback callback @ 45``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``isCurrentConnection``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useMessageNavigation.js:2331:3588:FUNCTION

.. rubric:: ``anonymous callback @ 58``

.. code-block:: javascript

   async anonymous callback @ 58()

实现 ``anonymous`` 对应的前端处理。

**性质**：异步局部函数；源码第 ``58``—``83`` 行；所属函数 ``useCallback callback @ 45``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``false``、``true``。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**显式抛出**：``new Error('目标消息已变化，请刷新消息列表后重试。')``、``new Error('消息已加载，定位失败，请重试。')``。

**主要协作调用**：``apiClient.post``、``active``、``Array.isArray``、``data.messagesOrder.includes``、``applyWindow``、``waitForMessage``、``toast.error``、``setPendingMessageId``。
