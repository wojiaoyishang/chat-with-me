src/features/execution/ExecutionWindow 模块
==========================================================================================

.. js:module:: src/features/execution/ExecutionWindow

该模块实现 CWM 前端中的组件、Hook、状态或辅助逻辑。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/execution/ExecutionWindow.jsx``
* **模块标识**：``src/features/execution/ExecutionWindow``
* **顶层函数/组件/Hook**：7
* **类**：0
* **局部函数与匿名回调**：24

主要依赖
--------------------------------------------------------------------------------

``@/features/chat/freeze/ConversationFreezeContext.jsx``、``./WidgetResponseDetails.jsx``、``./ExecutionPauseControl.jsx``、``./ExecutionThinkingControl.jsx``、``./ExecutionGuidanceAction.jsx``、``react``、``lucide-react``、``sonner``、``@/context/useEventStore.jsx``、``@/components/markdown/MarkdownRenderer.jsx``、``@/components/window``、``@/components/ui/button.tsx``、``./useExecutionStore.js``、``@/features/workspace/components/WorkspaceTransferCard.jsx``、``./useExecutionNavigation.js``、``./useExecutionAutoFollow.js``、``./useExecutionTimeline.js``、``./ExecutionTimelineToolDetail.jsx``、``./ExecutionGuidanceEditor.jsx``、``./ExecutionOperations.jsx``、``./ExecutionErrorMessage.jsx``、``./ExecutionGuidanceRecord.jsx``、``./AgentMessageRecord.jsx``、``./executionStatusModel.js``、``./executionTimelineModel.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:2006:2142:FUNCTION

.. js:function:: realtimeActionErrorMessage(response, fallback)

   实现 ``realtimeActionErrorMessage`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``41``—``42`` 行。

   **参数**

   ``response``
      调用方传入的 ``response`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``fallback`` （默认值 ``'操作失败'``）
      调用方传入的 ``fallback`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:2162:2443:FUNCTION

.. js:function:: fmtTime(value)

   实现 ``fmtTime`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``44``—``52`` 行。

   **参数**

   ``value``
      待读取、转换或校验的值。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``''``、``new Date(number).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })``。

   **主要协作调用**：``Number``、``Number.isFinite``、``new Date(number).toLocaleTimeString``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:2464:2743:FUNCTION

.. js:function:: PlanIcon({ status })

   渲染 ``PlanIcon`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；模块内部入口；源码第 ``54``—``58`` 行。

   **参数**

   ``{ status }``
      调用方传入的 ``status`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``<CheckCircle2 className="h-4 w-4 text-emerald-500" />``、``<Loader2 className="h-4 w-4 animate-spin text-blue-500" />``、``<CircleDot className="h-4 w-4 text-gray-300" />``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:2768:3198:FUNCTION

.. js:function:: ToolCardIcon({ state })

   渲染 ``ToolCardIcon`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；模块内部入口；源码第 ``60``—``66`` 行。

   **参数**

   ``{ state }``
      调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``<Loader2 className="h-4 w-4 animate-spin text-amber-500" />``、``<CircleAlert className="h-4 w-4 text-red-500" />``、``<Square className="h-4 w-4 text-gray-400" />``、``<CheckCircle2 className="h-4 w-4 text-emerald-500" />``。

   **主要协作调用**：``String(state || '').toLowerCase``、``String``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:3228:4100:FUNCTION

.. js:function:: ActivityStateIcon({ activity, userGuidance })

   渲染 ``ActivityStateIcon`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；模块内部入口；源码第 ``68``—``79`` 行。

   **参数**

   ``{ activity, userGuidance }``
      调用方传入的 ``activity, userGuidance`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``<MessageSquarePlus className="h-3.5 w-3.5 text-blue-500" aria-hidden="true" />``、``<Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" aria-hidden="true" />``、``<CircleAlert className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />``、``<Square className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />``。

   **主要协作调用**：``String(activity?.state || '').toLowerCase``、``String``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:4359:4637:FUNCTION

.. js:function:: workspaceTransferDirectionForCard(card)

   实现 ``workspaceTransferDirectionForCard`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``87``—``94`` 行。

   **参数**

   ``card``
      调用方传入的 ``card`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``direction``、``null``。

   **主要协作调用**：``Array.isArray``、``String(name || '').trim``、``String``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:4667:4809:FUNCTION

.. js:function:: timelineTimestamp(item)

   实现 ``timelineTimestamp`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``96``—``99`` 行。

   **参数**

   ``item``
      调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``Number(item?.card?.startedAt || 0)``、``Number(item?.activity?.time || 0)``。

   **主要协作调用**：``Number``。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:4843:42330:FUNCTION

.. rubric:: ``memo callback @ 102``

.. code-block:: javascript

   memo callback @ 102({ execution, open, onOpenChange, dockTarget = null, dockMount = null, ownerMessage = null, navigati…)

实现 ``memo`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``102``—``648`` 行。

**参数**

``{ execution, open, onOpenChange, dockTarget = null, dockMount = null, ownerMessage = null, navigati…``
   调用方传入的 ``execution, open, onOpenChange, dockTarget = null, dockMount = null, ownerMessage = null, navigati…`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``( <FloatingDockWindow mobileFullscreen open={open} onClose={() => onOpenChange?.(false)} dockTarget={dockTarget} dockMount={dockMount} storageKey="cwm:execution-mode-window:v1" ti…``。

**副作用**

* 发起 HTTP 请求或访问外部服务。
* 发送本地或远程 CWM 事件/媒体帧。

**主要协作调用**：``useConversationMutationGuard``、``useState``、``useExecutionAutoFollow``、``useExecutionTimeline``、``String``、``Boolean``、``useMemo``、``String(execution?.messageId || execution?.assistantMessageId || '').trim``、``findExecutionTimelineItem``、``useExecutionNavigation``、``useRef``、``useLayoutEffect``。

**内部回调数量**：13。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:5998:6050:FUNCTION

.. rubric:: ``useMemo callback @ 115``

.. code-block:: javascript

   useMemo callback @ 115()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``115``—``115`` 行；所属函数 ``memo callback @ 102``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``[...(execution?.activities || [])].slice``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:6113:6429:FUNCTION

.. rubric:: ``useMemo callback @ 117``

.. code-block:: javascript

   useMemo callback @ 117()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``117``—``120`` 行；所属函数 ``memo callback @ 102``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``[...(Array.isArray(execution?.toolCards) ? execution.toolCards : [])] .filter((item) => item && String(item.surface ||…``、``[...(Array.isArray(execution?.toolCards) ? execution.toolCards : [])] .filter``、``Array.isArray``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:6249:6322:FUNCTION

.. rubric:: ``[...(Array.isArray(execution?.toolCards) ? execution.toolCards : [])] .filter callback @ 119``

.. code-block:: javascript

   [...(Array.isArray(execution?.toolCards) ? execution.toolCards : [])] .filter callback @ 119(item)

作为 ``[...(Array.isArray(execution?.toolCards) ? execution.toolCards : [])] .filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``119``—``119`` 行；所属函数 ``useMemo callback @ 117``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:6351:6428:FUNCTION

.. rubric:: ``[...(Array.isArray(execution?.toolCards) ? execution.toolCards : [])] .filter((item) => item && String(item.surface ||… callback @ 120``

.. code-block:: javascript

   [...(Array.isArray(execution?.toolCards) ? execution.toolCards : [])] .filter((item) => item && String(item.surface ||… callback @ 120(left, right)

实现 ``[...(Array.isArray(execution?.toolCards) ? execution.toolCards : [])] .filter((item) => item && String(item.surface ||…`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``120``—``120`` 行；所属函数 ``useMemo callback @ 117``。

**参数**

``left``
   调用方传入的 ``left`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``right``
   调用方传入的 ``right`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``Number``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:6858:8761:FUNCTION

.. rubric:: ``useMemo callback @ 129``

.. code-block:: javascript

   useMemo callback @ 129()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``129``—``165`` 行；所属函数 ``memo callback @ 102``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``[]``、``items``。

**主要协作调用**：``toolCards.forEach``、``activities.forEach``、``items.sort``。

**内部回调数量**：3。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:7007:7417:FUNCTION

.. rubric:: ``toolCards.forEach callback @ 133``

.. code-block:: javascript

   toolCards.forEach callback @ 133(card, index)

作为 ``toolCards.forEach callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``133``—``142`` 行；所属函数 ``useMemo callback @ 129``。

**参数**

``card``
   调用方传入的 ``card`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String(card?.toolCallId || '').trim``、``String``、``cardToolIds.add``、``items.push``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:7452:8464:FUNCTION

.. rubric:: ``activities.forEach callback @ 143``

.. code-block:: javascript

   activities.forEach callback @ 143(activity, index)

作为 ``activities.forEach callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``143``—``158`` 行；所属函数 ``useMemo callback @ 129``。

**参数**

``activity``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``String(activity?.kind || '').toLowerCase``、``String``、``isQueuedExecutionGuidance``、``String(activity?.toolCallId || '').trim``、``cardToolIds.has``、``items.push``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:8491:8721:FUNCTION

.. rubric:: ``items.sort callback @ 159``

.. code-block:: javascript

   items.sort callback @ 159(left, right)

作为 ``items.sort callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``159``—``163`` 行；所属函数 ``useMemo callback @ 129``。

**参数**

``left``
   调用方传入的 ``left`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``right``
   调用方传入的 ``right`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``timeDelta``、``left.ordinal - right.ordinal``。

**主要协作调用**：``timelineTimestamp``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:8835:10431:FUNCTION

.. rubric:: ``useMemo callback @ 166``

.. code-block:: javascript

   useMemo callback @ 166()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``166``—``191`` 行；所属函数 ``memo callback @ 102``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``legacyTimelineItems``、``records``。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``activities.filter((activity) => activity.kind === 'guidance') .map``、``activities.filter``、``settledCards.add``、``currentGuidance.get``、``isQueuedExecutionGuidance``、``records.push``、``settledCards.has``、``timeline.known.has``、``TERMINAL_TOOL_STATES.has``、``String(card.state || '').toLowerCase``、``String``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:8992:9034:FUNCTION

.. rubric:: ``activities.filter callback @ 169``

.. code-block:: javascript

   activities.filter callback @ 169(activity)

作为 ``activities.filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``169``—``169`` 行；所属函数 ``useMemo callback @ 166``。

**参数**

``activity``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:9058:9095:FUNCTION

.. rubric:: ``activities.filter((activity) => activity.kind === 'guidance') .map callback @ 170``

.. code-block:: javascript

   activities.filter((activity) => activity.kind === 'guidance') .map callback @ 170(activity)

作为 ``activities.filter((activity) => activity.kind === 'guidance') .map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``170``—``170`` 行；所属函数 ``useMemo callback @ 166``。

**参数**

``activity``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:10924:11729:FUNCTION

.. rubric:: ``prependHistory``

.. code-block:: javascript

   prependHistory()

实现 ``prependHistory`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``197``—``211`` 行；所属函数 ``memo callback @ 102``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setAutoFollow``、``loadOlder``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:10991:11716:FUNCTION

.. rubric:: ``loadOlder callback @ 199``

.. code-block:: javascript

   loadOlder callback @ 199()

加载与 ``Older`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``199``—``210`` 行；所属函数 ``prependHistory``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``node.getBoundingClientRect``、``Array.from(node.querySelectorAll('[data-execution-timeline-id]')).find``、``Array.from``、``node.querySelectorAll``、``firstVisible?.getBoundingClientRect``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:11257:11443:FUNCTION

.. rubric:: ``Array.from(node.querySelectorAll('[data-execution-timeline-id]')).find callback @ 203``

.. code-block:: javascript

   Array.from(node.querySelectorAll('[data-execution-timeline-id]')).find callback @ 203(item)

作为 ``Array.from(node.querySelectorAll('[data-execution-timeline-id]')).find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``203``—``206`` 行；所属函数 ``loadOlder callback @ 199``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``bounds.bottom > viewport.top && bounds.top < viewport.bottom``。

**主要协作调用**：``item.getBoundingClientRect``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:11756:12377:FUNCTION

.. rubric:: ``useLayoutEffect callback @ 212``

.. code-block:: javascript

   useLayoutEffect callback @ 212()

作为 React 副作用回调，在依赖变化或组件挂载/卸载时同步外部状态并返回可选清理函数。

**性质**：同步局部函数；源码第 ``212``—``222`` 行；所属函数 ``memo callback @ 102``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``Array.from(node.querySelectorAll('[data-execution-timeline-id]')) .find``、``Array.from``、``node.querySelectorAll``、``row.getBoundingClientRect``、``node.getBoundingClientRect``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:12105:12161:FUNCTION

.. rubric:: ``Array.from(node.querySelectorAll('[data-execution-timeline-id]')) .find callback @ 219``

.. code-block:: javascript

   Array.from(node.querySelectorAll('[data-execution-timeline-id]')) .find callback @ 219(item)

作为 ``Array.from(node.querySelectorAll('[data-execution-timeline-id]')) .find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``219``—``219`` 行；所属函数 ``useLayoutEffect callback @ 212``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:12441:12609:FUNCTION

.. rubric:: ``returnToLatest``

.. code-block:: javascript

   returnToLatest()

实现 ``returnToLatest`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``224``—``228`` 行；所属函数 ``memo callback @ 102``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``onNavigationHandled``、``setAutoFollow``、``loadLatest``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:12643:13773:FUNCTION

.. rubric:: ``requestAction``

.. code-block:: javascript

   async requestAction(event)

实现 ``requestAction`` 对应的前端处理。

**性质**：异步局部函数；源码第 ``230``—``257`` 行；所属函数 ``memo callback @ 102``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**副作用**

* 发送本地或远程 CWM 事件/媒体帧。

**显式抛出**：``new Error(realtimeActionErrorMessage(result))``。

**主要协作调用**：``freeze.canMutate``、``setActionPending``、``emitEvent``、``realtimeActionErrorMessage``、``upsertExecution``、``toast.error``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:16140:16179:FUNCTION

.. rubric:: ``onClick callback @ 309``

.. code-block:: javascript

   onClick callback @ 309()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``309``—``309`` 行；所属函数 ``memo callback @ 102``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``requestAction``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:16607:16646:FUNCTION

.. rubric:: ``onClick callback @ 319``

.. code-block:: javascript

   onClick callback @ 319()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``319``—``319`` 行；所属函数 ``memo callback @ 102``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``requestAction``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:17329:17356:FUNCTION

.. rubric:: ``onClose callback @ 338``

.. code-block:: javascript

   onClose callback @ 338()

处理 ``Close`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``338``—``338`` 行；所属函数 ``memo callback @ 102``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``onOpenChange``。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:19678:20199:FUNCTION

.. rubric:: ``execution.plan.map callback @ 378``

.. code-block:: javascript

   execution.plan.map callback @ 378(item)

作为 ``execution.plan.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``378``—``386`` 行；所属函数 ``memo callback @ 102``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/ExecutionWindow.jsx:23607:41759:FUNCTION

.. rubric:: ``timelineItems.map callback @ 433``

.. code-block:: javascript

   timelineItems.map callback @ 433(item, index)

作为 ``timelineItems.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``433``—``634`` 行；所属函数 ``memo callback @ 102``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``( <div key={item.key} className={\x60rounded-xl border border-gray-100 bg-white px-3 py-2 shadow-sm transition-shadow ${highlightedKey === item.key ? 'ring-2 ring-blue-200' : ''}\x60} s…``、``( <div key={item.key} data-execution-timeline-kind="activity" data-execution-activity-source="agent_message" data-execution-timeline-id={item.key} data-execution-activity-id={acti…``、``( <div key={item.key} data-execution-timeline-kind="activity" data-execution-timeline-id={item.key} data-execution-activity-id={activity.id || undefined} data-execution-navigation…``、``( <div key={item.key || \x60${activity.time}-${index}\x60} className={\x60flex gap-3 rounded-lg px-2 py-2 transition hover:bg-gray-50 ${highlightedKey === item.key ? 'ring-2 ring-blue-200'…``。

**主要协作调用**：``String(card?.replacementId || '').trim``、``String``、``Object.prototype.hasOwnProperty.call``、``workspaceTransferDirectionForCard``、``String(execution?.toolStatusNodes?.[card.toolCallId]?.action || card.action || '').trim``、``fmtTime``、``Array.isArray``、``card.displayNames.join``、``card.toolNames.join``、``action.replace``、``String(card.state || '').toLowerCase``、``String(activity?.kind || '').toLowerCase``。
