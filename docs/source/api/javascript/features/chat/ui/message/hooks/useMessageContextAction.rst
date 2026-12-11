src/features/chat/ui/message/hooks/useMessageContextAction 模块
==================================================================================================================================

.. js:module:: src/features/chat/ui/message/hooks/useMessageContextAction

该模块实现聊天 Surface、消息树、语音、输入区或消息交互。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/chat/ui/message/hooks/useMessageContextAction.js``
* **模块标识**：``src/features/chat/ui/message/hooks/useMessageContextAction``
* **顶层函数/组件/Hook**：1
* **类**：0
* **局部函数与匿名回调**：7

主要依赖
--------------------------------------------------------------------------------

``react``、``react-i18next``、``sonner``、``@/lib/apiClient.js``、``@/config.js``、``@/context/useEventStore.jsx``、``../../../freeze/ConversationFreezeContext.jsx``、``../../../page/utils/compactionJob.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/chat/ui/message/hooks/useMessageContextAction.js:431:3360:FUNCTION

.. js:function:: useMessageContextAction({conversationId, messageId, toolCallId})

   封装 ``useMessageContextAction`` Hook，向调用组件提供相关状态、动作与生命周期清理。

   **性质**：同步函数；导出 API；源码第 ``10``—``68`` 行。

   **参数**

   ``{conversationId, messageId, toolCallId}``
      目标对象的公共或运行时标识。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{run, pending, error, blocked: freeze.blocked}``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。
   * 发送本地或远程 CWM 事件/媒体帧。

   **主要协作调用**：``useTranslation``、``useConversationMutationGuard``、``useState``、``useRef``、``useEffect``。

   **内部回调数量**：2。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/chat/ui/message/hooks/useMessageContextAction.js:924:1059:FUNCTION

.. rubric:: ``useEffect callback @ 19``

.. code-block:: javascript

   useEffect callback @ 19()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``19``—``23`` 行；所属函数 ``useMessageContextAction``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``() => { request.current?.abort(); request.current = null; }``。

**主要协作调用**：``setPending``、``setError``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/ui/message/hooks/useMessageContextAction.js:992:1052:FUNCTION

.. rubric:: ``returned callback @ 22``

.. code-block:: javascript

   returned callback @ 22()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``22``—``22`` 行；所属函数 ``useEffect callback @ 19``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``request.current?.abort``。

.. CWM-AST-FUNCTION src/features/chat/ui/message/hooks/useMessageContextAction.js:1090:3298:FUNCTION

.. rubric:: ``run``

.. code-block:: javascript

   async run(action, {instruction = ''})

实现 ``run`` 对应的前端处理。

**性质**：异步局部函数；源码第 ``25``—``66`` 行；所属函数 ``useMessageContextAction``。

**参数**

``action``
   调用方传入的 ``action`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``{instruction = ''}`` （默认值 ``{}``）
   调用方传入的 ``instruction = ''`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``false``、``true``。

**副作用**

* 发起 HTTP 请求或访问外部服务。
* 发送本地或远程 CWM 事件/媒体帧。

**显式抛出**：``new Error(t('messageConfig.invalidResponse'))``。

**主要协作调用**：``freeze.canMutate``、``setPending``、``setError``、``encodeURIComponent``、``apiClient.post``、``active``、``watchCompactionJob``、``t``、``Number.isInteger``、``publish``、``toast.success``、``toast.error``。

**内部回调数量**：4。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/ui/message/hooks/useMessageContextAction.js:1354:1434:FUNCTION

.. rubric:: ``active``

.. code-block:: javascript

   active()

实现 ``active`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``30``—``30`` 行；所属函数 ``run``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/ui/message/hooks/useMessageContextAction.js:1459:1540:FUNCTION

.. rubric:: ``publish``

.. code-block:: javascript

   publish(event, payload)

实现 ``publish`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``31``—``31`` 行；所属函数 ``run``。

**参数**

``event``
   语义事件名或 EventEnvelope。

``payload``
   事件或业务操作的结构化载荷。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 发送本地或远程 CWM 事件/媒体帧。

**主要协作调用**：``emitEvent``。

.. CWM-AST-FUNCTION src/features/chat/ui/message/hooks/useMessageContextAction.js:2169:2264:FUNCTION

.. rubric:: ``read``

.. code-block:: javascript

   read(jobId)

实现 ``read`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``44``—``44`` 行；所属函数 ``run``。

**参数**

``jobId``
   目标对象的公共或运行时标识。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``apiClient.get``。

.. CWM-AST-FUNCTION src/features/chat/ui/message/hooks/useMessageContextAction.js:2349:2441:FUNCTION

.. rubric:: ``onState``

.. code-block:: javascript

   onState(value)

处理 ``State`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``46``—``46`` 行；所属函数 ``run``。

**参数**

``value``
   待读取、转换或校验的值。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``publish``。
