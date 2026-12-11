src/features/chat/page/components/InspectorMessageBrowser 模块
================================================================================================================================

.. js:module:: src/features/chat/page/components/InspectorMessageBrowser

该模块实现聊天 Surface、消息树、语音、输入区或消息交互。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/chat/page/components/InspectorMessageBrowser.jsx``
* **模块标识**：``src/features/chat/page/components/InspectorMessageBrowser``
* **顶层函数/组件/Hook**：1
* **类**：0
* **局部函数与匿名回调**：35

主要依赖
--------------------------------------------------------------------------------

``react``、``lucide-react``、``react-virtuoso``、``sonner``、``@/components/ui/button``、``@/components/ui/checkbox``、``@/lib/apiClient.js``、``@/context/useEventStore.jsx``、``../../freeze/ConversationFreezeContext.jsx``、``../../ui/message/components/MessageCompactionDialog.jsx``、``../utils/compactionJob.js``、``./MessageSummaryItem.jsx``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:770:10666:FUNCTION

.. js:function:: InspectorMessageBrowser({section, activeMessageId, onJump})

   渲染 ``InspectorMessageBrowser`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；导出 API；源码第 ``17``—``180`` 行。

   **参数**

   ``{section, activeMessageId, onJump}``
      调用方传入的 ``section, activeMessageId, onJump`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``<div className="flex min-h-44 items-center justify-center text-sm text-muted-foreground">暂无可展示的消息摘要。</div>``、``<div className="flex h-full min-h-0 flex-col motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150"> <div className="shrink-0 space-y-2 border-b px-3 py-3 sm:px-4">…``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。
   * 发送本地或远程 CWM 事件/媒体帧。

   **主要协作调用**：``Array.isArray``、``useConversationMutationGuard``、``useState``、``useRef``、``useMemo``、``compactionSelection.messageIds.some``、``Boolean``、``items.findIndex``、``useEffect``。

   **内部回调数量**：19。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:1155:1170:FUNCTION

.. rubric:: ``useState callback @ 22``

.. code-block:: javascript

   useState callback @ 22()

封装 ``State`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``22``—``22`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:1535:1647:FUNCTION

.. rubric:: ``useMemo callback @ 30``

.. code-block:: javascript

   useMemo callback @ 30()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``30``—``31`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``items.filter(item => !item.readonly && item.role !== 'root') .map``、``items.filter``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:1562:1608:FUNCTION

.. rubric:: ``items.filter callback @ 30``

.. code-block:: javascript

   items.filter callback @ 30(item)

作为 ``items.filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``30``—``30`` 行；所属函数 ``useMemo callback @ 30``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:1623:1645:FUNCTION

.. rubric:: ``items.filter(item => !item.readonly && item.role !== 'root') .map callback @ 31``

.. code-block:: javascript

   items.filter(item => !item.readonly && item.role !== 'root') .map callback @ 31(item)

作为 ``items.filter(item => !item.readonly && item.role !== 'root') .map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``31``—``31`` 行；所属函数 ``useMemo callback @ 30``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:1696:2086:FUNCTION

.. rubric:: ``useMemo callback @ 32``

.. code-block:: javascript

   useMemo callback @ 32()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``32``—``39`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``\x60每次最多压缩 ${MAX_COMPACTION_SELECTION} 条消息。\x60``、``'请取消选择已忽略、已压缩或设为不可压缩的消息。'``、``''``。

**主要协作调用**：``items.some``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:1831:2001:FUNCTION

.. rubric:: ``items.some callback @ 34``

.. code-block:: javascript

   items.some callback @ 34(item)

作为 ``items.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``34``—``35`` 行；所属函数 ``useMemo callback @ 32``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``selected.has``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:2275:2319:FUNCTION

.. rubric:: ``compactionSelection.messageIds.some callback @ 42``

.. code-block:: javascript

   compactionSelection.messageIds.some callback @ 42(id)

作为 ``compactionSelection.messageIds.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``42``—``42`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``selected.has``、``eligible.has``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:2453:2495:FUNCTION

.. rubric:: ``items.findIndex callback @ 45``

.. code-block:: javascript

   items.findIndex callback @ 45(item)

实现 ``items.findIndex`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``45``—``45`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:2513:2738:FUNCTION

.. rubric:: ``useEffect callback @ 47``

.. code-block:: javascript

   useEffect callback @ 47()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``47``—``51`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => cancelAnimationFrame(frame)``。

**主要协作调用**：``requestAnimationFrame``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:2602:2680:FUNCTION

.. rubric:: ``requestAnimationFrame callback @ 49``

.. code-block:: javascript

   requestAnimationFrame callback @ 49()

实现 ``requestAnimationFrame`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``49``—``49`` 行；所属函数 ``useEffect callback @ 47``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``virtuoso.current?.scrollToIndex``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:2697:2731:FUNCTION

.. rubric:: ``returned callback @ 50``

.. code-block:: javascript

   returned callback @ 50()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``50``—``50`` 行；所属函数 ``useEffect callback @ 47``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``cancelAnimationFrame``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:2770:3041:FUNCTION

.. rubric:: ``useEffect callback @ 52``

.. code-block:: javascript

   useEffect callback @ 52()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``52``—``58`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setSelected``、``eligible.has``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:2798:2967:FUNCTION

.. rubric:: ``setSelected callback @ 53``

.. code-block:: javascript

   setSelected callback @ 53(previous)

设置与 ``Selected`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``53``—``56`` 行；所属函数 ``useEffect callback @ 52``。

**参数**

``previous``
   调用方传入的 ``previous`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``next.size === previous.size ? previous : next``。

**主要协作调用**：``[...previous].filter``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:2866:2888:FUNCTION

.. rubric:: ``[...previous].filter callback @ 54``

.. code-block:: javascript

   [...previous].filter callback @ 54(id)

作为 ``[...previous].filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``54``—``54`` 行；所属函数 ``setSelected callback @ 53``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``eligible.has``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:3070:3106:FUNCTION

.. rubric:: ``useEffect callback @ 59``

.. code-block:: javascript

   useEffect callback @ 59()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``59``—``59`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:3075:3106:FUNCTION

.. rubric:: ``anonymous callback @ 59``

.. code-block:: javascript

   anonymous callback @ 59()

实现 ``anonymous`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``59``—``59`` 行；所属函数 ``useEffect callback @ 59``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``request.current?.abort``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:3132:3912:FUNCTION

.. rubric:: ``select``

.. code-block:: javascript

   select(index, shiftKey)

实现 ``select`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``61``—``78`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``shiftKey``
   调用方传入的 ``shiftKey`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``eligible.has``、``items.findIndex``、``setSelected``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:3304:3345:FUNCTION

.. rubric:: ``items.findIndex callback @ 64``

.. code-block:: javascript

   items.findIndex callback @ 64(item)

实现 ``items.findIndex`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``64``—``64`` 行；所属函数 ``select``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:3368:3875:FUNCTION

.. rubric:: ``setSelected callback @ 65``

.. code-block:: javascript

   setSelected callback @ 65(previous)

设置与 ``Selected`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``65``—``76`` 行；所属函数 ``select``。

**参数**

``previous``
   调用方传入的 ``previous`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``next``。

**主要协作调用**：``Math.min``、``Math.max``、``items.slice``、``eligible.has``、``next.add``、``next.has``、``next.delete``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:3941:4089:FUNCTION

.. rubric:: ``openCompaction``

.. code-block:: javascript

   openCompaction()

打开与 ``Compaction`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``80``—``84`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setError``、``setCompactionSelection``、``setCompactionOpen``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:4107:6748:FUNCTION

.. rubric:: ``run``

.. code-block:: javascript

   async run(action, instruction)

实现 ``run`` 对应的前端处理。

**性质**：异步局部函数；源码第 ``86``—``136`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

``action``
   调用方传入的 ``action`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``instruction`` （默认值 ``''``）
   调用方传入的 ``instruction`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**副作用**

* 发起 HTTP 请求或访问外部服务。
* 发送本地或远程 CWM 事件/媒体帧。

**显式抛出**：``new Error('上下文操作返回的状态无效。')``。

**主要协作调用**：``freeze.canMutate``、``setPending``、``setError``、``encodeURIComponent``、``apiClient.post``、``active``、``watchCompactionJob``、``Number.isInteger``、``publish``、``toast.success``、``setCompactionOpen``、``setSelected``。

**内部回调数量**：4。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:4565:4598:FUNCTION

.. rubric:: ``active``

.. code-block:: javascript

   active()

实现 ``active`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``92``—``92`` 行；所属函数 ``run``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:4623:4704:FUNCTION

.. rubric:: ``publish``

.. code-block:: javascript

   publish(event, payload)

实现 ``publish`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``93``—``93`` 行；所属函数 ``run``。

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

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:5404:5483:FUNCTION

.. rubric:: ``read``

.. code-block:: javascript

   read(jobId)

实现 ``read`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``108``—``108`` 行；所属函数 ``run``。

**参数**

``jobId``
   目标对象的公共或运行时标识。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``apiClient.get``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:5568:5660:FUNCTION

.. rubric:: ``onState``

.. code-block:: javascript

   onState(value)

处理 ``State`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``110``—``110`` 行；所属函数 ``run``。

**参数**

``value``
   待读取、转换或校验的值。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``publish``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:7350:7386:FUNCTION

.. rubric:: ``onClick callback @ 143``

.. code-block:: javascript

   onClick callback @ 143()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``143``—``143`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setSelected``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:7523:7577:FUNCTION

.. rubric:: ``onClick callback @ 144``

.. code-block:: javascript

   onClick callback @ 144()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``144``—``144`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setSelected``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:7702:7727:FUNCTION

.. rubric:: ``onClick callback @ 145``

.. code-block:: javascript

   onClick callback @ 145()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``145``—``145`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``run``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:7990:8027:FUNCTION

.. rubric:: ``onClick callback @ 148``

.. code-block:: javascript

   onClick callback @ 148()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``148``—``148`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``run``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:8597:8621:FUNCTION

.. rubric:: ``onClick callback @ 154``

.. code-block:: javascript

   onClick callback @ 154()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``154``—``154`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``run``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:9433:9465:FUNCTION

.. rubric:: ``computeItemKey callback @ 164``

.. code-block:: javascript

   computeItemKey callback @ 164(_index, item)

实现 ``computeItemKey`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``164``—``164`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

``_index``
   调用方传入的 ``_index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:9492:10217:FUNCTION

.. rubric:: ``itemContent callback @ 165``

.. code-block:: javascript

   itemContent callback @ 165(index, item)

实现 ``itemContent`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``165``—``174`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``selected.has``、``eligible.has``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:9868:9906:FUNCTION

.. rubric:: ``onClick callback @ 169``

.. code-block:: javascript

   onClick callback @ 169(event)

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``169``—``169`` 行；所属函数 ``itemContent callback @ 165``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``select``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:10142:10172:FUNCTION

.. rubric:: ``onClick callback @ 172``

.. code-block:: javascript

   onClick callback @ 172()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``172``—``172`` 行；所属函数 ``itemContent callback @ 165``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``onJump``。

.. CWM-AST-FUNCTION src/features/chat/page/components/InspectorMessageBrowser.jsx:10331:10374:FUNCTION

.. rubric:: ``onSubmit callback @ 176``

.. code-block:: javascript

   onSubmit callback @ 176(instruction)

处理 ``Submit`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``176``—``176`` 行；所属函数 ``InspectorMessageBrowser``。

**参数**

``instruction``
   调用方传入的 ``instruction`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``run``。
