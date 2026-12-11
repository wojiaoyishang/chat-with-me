src/features/execution/executionTimelineModel 模块
========================================================================================================

.. js:module:: src/features/execution/executionTimelineModel

Compact execution snapshots omit finished cards. An omission isn't a retraction.

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/execution/executionTimelineModel.js``
* **模块标识**：``src/features/execution/executionTimelineModel``
* **顶层函数/组件/Hook**：17
* **类**：0
* **局部函数与匿名回调**：10

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:137:218:FUNCTION

.. js:function:: compareExecutionTimelineRows(left, right)

   实现 ``compareExecutionTimelineRows`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``4``—``5`` 行。

   **参数**

   ``left``
      调用方传入的 ``left`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``right``
      调用方传入的 ``right`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``left.id.localeCompare``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:261:381:FUNCTION

.. js:function:: executionTimelineRevision(value)

   实现 ``executionTimelineRevision`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``7``—``10`` 行。

   **参数**

   ``value``
      待读取、转换或校验的值。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``Number.isFinite(revision) && revision > 0 ? revision : 0``。

   **主要协作调用**：``Number``、``Number.isFinite``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:421:663:FUNCTION

.. js:function:: executionTimelineScope(execution)

   实现 ``executionTimelineScope`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``12``—``16`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``String(execution?.executionId || '').trim``、``String``、``String(execution?.conversationId || '').trim``、``String(execution?.messageId || execution?.assistantMessageId || '').trim``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:706:858:FUNCTION

.. js:function:: hasPagedExecutionTimeline(execution)

   实现 ``hasPagedExecutionTimeline`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``18``—``21`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``Object.values(executionTimelineScope(execution)).every``、``Object.values``、``executionTimelineScope``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:902:1071:FUNCTION

.. js:function:: sameExecutionTimelineScope(scope, result)

   实现 ``sameExecutionTimelineScope`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``23``—``27`` 行。

   **参数**

   ``scope``
      调用方传入的 ``scope`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``result``
      调用方传入的 ``result`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:1095:1429:FUNCTION

.. js:function:: resolveToolId(execution, target)

   解析并确定与 ``Tool Id`` 相关的数据或状态。

   **性质**：同步函数；模块内部入口；源码第 ``29``—``32`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``target``
      调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``execution?.activities?.find``、``Object.values(execution?.toolStatusNodes || {}).find``、``Object.values``。

   **内部回调数量**：2。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:1470:1825:FUNCTION

.. js:function:: executionTimelineAnchor(execution, target)

   实现 ``executionTimelineAnchor`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``34``—``41`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``target``
      调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``null``、``{aroundToolCallId: toolCallId}``、``{aroundActivityId: target.activityId}``、``{aroundStatusId: target.statusId}``。

   **主要协作调用**：``resolveToolId``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:1868:3064:FUNCTION

.. js:function:: findExecutionTimelineItem(execution, rows, target)

   查找与 ``Execution Timeline Item`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``43``—``58`` 行。

   **参数**

   ``execution``
      调用方传入的 ``execution`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``rows``
      调用方传入的 ``rows`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``target``
      调用方传入的 ``target`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``null``、``exactActivity``、``toolCard || exactActivity || rows.find(({activity}) => activity && ( (toolId && activity.kind === 'tool' && activity.toolCallId === toolId) || (target.statusId && activity.statusI…``。

   **主要协作调用**：``rows.find``、``resolveToolId``。

   **内部回调数量**：4。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:3102:3344:FUNCTION

.. js:function:: newExecutionTimeline(liveCards)

   实现 ``newExecutionTimeline`` 对应的前端处理。

   **性质**：同步函数；导出 API；源码第 ``60``—``71`` 行。

   **参数**

   ``liveCards`` （默认值 ``new Map()``）
      调用方传入的 ``liveCards`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:3371:3451:FUNCTION

.. js:function:: isInlineOrHidden(surface)

   判断与 ``Inline Or Hidden`` 相关的数据或状态。

   **性质**：同步函数；模块内部入口；源码第 ``73``—``73`` 行。

   **参数**

   ``surface``
      调用方传入的 ``surface`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``['inline', 'hidden'].includes``、``String(surface || '').toLowerCase``、``String``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:3468:3510:FUNCTION

.. js:function:: liveKey(toolCallId)

   实现 ``liveKey`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``74``—``74`` 行。

   **参数**

   ``toolCallId``
      目标对象的公共或运行时标识。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:3535:3633:FUNCTION

.. js:function:: isRetractedCard(known)

   判断与 ``Retracted Card`` 相关的数据或状态。

   **性质**：同步函数；模块内部入口；源码第 ``75``—``75`` 行。

   **参数**

   ``known``
      调用方传入的 ``known`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``isInlineOrHidden``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:3653:3707:FUNCTION

.. js:function:: finishTime(card)

   实现 ``finishTime`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``76``—``76`` 行。

   **参数**

   ``card``
      调用方传入的 ``card`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **主要协作调用**：``executionTimelineRevision``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:3732:4019:FUNCTION

.. js:function:: withToolStatus(card, status)

   实现 ``withToolStatus`` 对应的前端处理。

   **性质**：同步函数；模块内部入口；源码第 ``78``—``82`` 行。

   **参数**

   ``card``
      调用方传入的 ``card`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``status``
      调用方传入的 ``status`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``card``、``card.state === status.state && card.finishedAt === finishedAt ? card : {...card, state: status.state, finishedAt}``。

   **主要协作调用**：``finishTime``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:4020:5783:FUNCTION

.. js:function:: observeExecutionTimelineTools(state, cards, statusNodes)

   Compact execution snapshots omit finished cards. An omission isn't a retraction.

   **性质**：同步函数；导出 API；源码第 ``85``—``120`` 行。

   **参数**

   ``state``
      调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``cards``
      调用方传入的 ``cards`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``statusNodes``
      调用方传入的 ``statusNodes`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``liveCards === state.liveCards ? state : {...state, liveCards}``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。

   **主要协作调用**：``Array.isArray``、``liveKey``、``state.known.get``、``isInlineOrHidden``、``isRetractedCard``、``setCard``、``(visibleIds ||= new Set(state.rows.map((row) => row.id))).has``、``state.rows.map``、``liveCards.get``、``finishTime``、``withToolStatus``。

   **内部回调数量**：2。这些回调会在本页“局部函数与匿名回调”中逐项列出。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:5805:6173:FUNCTION

.. js:function:: normalizeRow(value)

   规范化与 ``Row`` 相关的数据或状态。

   **性质**：同步函数；模块内部入口；源码第 ``122``—``128`` 行。

   **参数**

   ``value``
      待读取、转换或校验的值。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``null``、``{...value, id, key: id, order, revision: executionTimelineRevision(value.revision)}``。

   **主要协作调用**：``Number``、``Number.isFinite``、``executionTimelineRevision``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:6370:9449:FUNCTION

.. js:function:: mergeExecutionTimeline(state, page, mode)

   合并与 ``Execution Timeline`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``132``—``192`` 行。

   **参数**

   ``state``
      调用方传入的 ``state`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``page``
      调用方传入的 ``page`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``mode``
      调用方传入的 ``mode`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{ rows, known, liveCards, isLatest, minOrder, maxOrder, initialized: true, revision: updateSyncCursor ? Math.max(state.revision, revision) : state.revision, syncCursor: updateSync…``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。

   **主要协作调用**：``executionTimelineRevision``、``(Array.isArray(page.rows) ? page.rows : []).map(normalizeRow).filter``、``(Array.isArray(page.rows) ? page.rows : []).map``、``Array.isArray``、``known.get``、``known.set``、``known.has``、``Math.min``、``Math.max``、``state.rows.map``、``state.liveCards.has``、``visible.add``。

   **内部回调数量**：2。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:1201:1276:FUNCTION

.. rubric:: ``execution?.activities?.find callback @ 31``

.. code-block:: javascript

   execution?.activities?.find callback @ 31(activity)

作为 ``execution?.activities?.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``31``—``31`` 行；所属函数 ``resolveToolId``。

**参数**

``activity``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:1372:1415:FUNCTION

.. rubric:: ``Object.values(execution?.toolStatusNodes || {}).find callback @ 32``

.. code-block:: javascript

   Object.values(execution?.toolStatusNodes || {}).find callback @ 32(node)

作为 ``Object.values(execution?.toolStatusNodes || {}).find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``32``—``32`` 行；所属函数 ``resolveToolId``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:2012:2062:FUNCTION

.. rubric:: ``rows.find callback @ 45``

.. code-block:: javascript

   rows.find callback @ 45({activity})

作为 ``rows.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``45``—``45`` 行；所属函数 ``findExecutionTimelineItem``。

**参数**

``{activity}``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:2278:2387:FUNCTION

.. rubric:: ``rows.find callback @ 47``

.. code-block:: javascript

   rows.find callback @ 47({activity})

作为 ``rows.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``47``—``48`` 行；所属函数 ``findExecutionTimelineItem``。

**参数**

``{activity}``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:2452:2815:FUNCTION

.. rubric:: ``rows.find callback @ 50``

.. code-block:: javascript

   rows.find callback @ 50({card, statusId, activityId})

作为 ``rows.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``50``—``53`` 行；所属函数 ``findExecutionTimelineItem``。

**参数**

``{card, statusId, activityId}``
   目标对象的公共或运行时标识。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``[card.replacementId, card.innerReplacementId].includes``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:2868:3052:FUNCTION

.. rubric:: ``rows.find callback @ 54``

.. code-block:: javascript

   rows.find callback @ 54({activity})

作为 ``rows.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``54``—``57`` 行；所属函数 ``findExecutionTimelineItem``。

**参数**

``{activity}``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:4241:4464:FUNCTION

.. rubric:: ``setCard``

.. code-block:: javascript

   setCard(id, card)

设置与 ``Card`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``87``—``92`` 行；所属函数 ``observeExecutionTimelineTools``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``card``
   调用方传入的 ``card`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``liveCards.get``、``liveCards.set``、``liveCards.delete``。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:4875:4890:FUNCTION

.. rubric:: ``state.rows.map callback @ 102``

.. code-block:: javascript

   state.rows.map callback @ 102(row)

作为 ``state.rows.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``102``—``102`` 行；所属函数 ``observeExecutionTimelineTools``。

**参数**

``row``
   调用方传入的 ``row`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:7596:7611:FUNCTION

.. rubric:: ``state.rows.map callback @ 157``

.. code-block:: javascript

   state.rows.map callback @ 157(row)

作为 ``state.rows.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``157``—``157`` 行；所属函数 ``mergeExecutionTimeline``。

**参数**

``row``
   调用方传入的 ``row`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/executionTimelineModel.js:8168:8194:FUNCTION

.. rubric:: ``[...visible].map callback @ 169``

.. code-block:: javascript

   [...visible].map callback @ 169(id)

作为 ``[...visible].map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``169``—``169`` 行；所属函数 ``mergeExecutionTimeline``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``known.get``。
