src/features/execution/useExecutionNavigation 模块
========================================================================================================

.. js:module:: src/features/execution/useExecutionNavigation

该模块实现 CWM 前端中的组件、Hook、状态或辅助逻辑。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/execution/useExecutionNavigation.js``
* **模块标识**：``src/features/execution/useExecutionNavigation``
* **顶层函数/组件/Hook**：1
* **类**：0
* **局部函数与匿名回调**：23

主要依赖
--------------------------------------------------------------------------------

``react``、``@/components/markdown/card-block/expandedStore.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:205:9636:FUNCTION

.. js:function:: useExecutionNavigation({ request, open, execution, timelineItems, ownerMessageId, scrollNode, contentNode, autoFollow, set…)

   封装 ``useExecutionNavigation`` Hook，向调用组件提供相关状态、动作与生命周期清理。

   **性质**：同步函数；导出 API；源码第 ``6``—``172`` 行。

   **参数**

   ``{ request, open, execution, timelineItems, ownerMessageId, scrollNode, contentNode, autoFollow, set…``
      调用方传入的 ``request, open, execution, timelineItems, ownerMessageId, scrollNode, contentNode, autoFollow, set…`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``highlight?.key || null``。

   **副作用**

   * 注册事件、DOM 或运行时订阅。

   **主要协作调用**：``useState``、``useRef``、``useLayoutEffect``、``Object.values(execution.toolStatusNodes || {}) .find``、``Object.values``、``execution.activities?.find``、``timelineItems.find``、``useEffect``。

   **内部回调数量**：6。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:606:1058:FUNCTION

.. rubric:: ``useLayoutEffect callback @ 13``

.. code-block:: javascript

   useLayoutEffect callback @ 13()

作为 React 副作用回调，在依赖变化或组件挂载/卸载时同步外部状态并返回可选清理函数。

**性质**：同步局部函数；源码第 ``13``—``24`` 行；所属函数 ``useExecutionNavigation``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``setNavigation``、``setAutoFollow``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:791:1050:FUNCTION

.. rubric:: ``setNavigation callback @ 19``

.. code-block:: javascript

   setNavigation callback @ 19(previous)

设置与 ``Navigation`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``19``—``23`` 行；所属函数 ``useLayoutEffect callback @ 13``。

**参数**

``previous``
   调用方传入的 ``previous`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``previous?.executionId === executionId ? previous : null``、``previous?.request === request && previous.executionId === executionId ? previous : { request, executionId }``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:1505:1555:FUNCTION

.. rubric:: ``Object.values(execution.toolStatusNodes || {}) .find callback @ 30``

.. code-block:: javascript

   Object.values(execution.toolStatusNodes || {}) .find callback @ 30(node)

作为 ``Object.values(execution.toolStatusNodes || {}) .find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``30``—``30`` 行；所属函数 ``useExecutionNavigation``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:1607:1689:FUNCTION

.. rubric:: ``execution.activities?.find callback @ 31``

.. code-block:: javascript

   execution.activities?.find callback @ 31(activity)

作为 ``execution.activities?.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``31``—``31`` 行；所属函数 ``useExecutionNavigation``。

**参数**

``activity``
   调用方传入的 ``activity`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:1758:2095:FUNCTION

.. rubric:: ``timelineItems.find callback @ 32``

.. code-block:: javascript

   timelineItems.find callback @ 32(entry)

作为 ``timelineItems.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``32``—``36`` 行；所属函数 ``useExecutionNavigation``。

**参数**

``entry``
   调用方传入的 ``entry`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:2402:9285:FUNCTION

.. rubric:: ``useEffect callback @ 42``

.. code-block:: javascript

   useEffect callback @ 42()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``42``—``163`` 行；所属函数 ``useExecutionNavigation``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => { disposed = true; if (frame !== null) view.cancelAnimationFrame(frame); resizeObserver?.disconnect(); mutationObserver?.disconnect(); contentNode.removeEventListener('load'…``。

**副作用**

* 注册事件、DOM 或运行时订阅。

**主要协作调用**：``setExpandedValue``、``getExpandedKey``、``view.matchMedia``、``resizeObserver?.observe``、``mutationObserver?.observe``、``contentNode.addEventListener``、``scrollNode.addEventListener``、``view.addEventListener``、``schedule``。

**内部回调数量**：10。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:3145:3337:FUNCTION

.. rubric:: ``acknowledge``

.. code-block:: javascript

   acknowledge()

实现 ``acknowledge`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``58``—``62`` 行；所属函数 ``useEffect callback @ 42``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``onHandled``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:3365:3502:FUNCTION

.. rubric:: ``releaseRow``

.. code-block:: javascript

   releaseRow()

实现 ``releaseRow`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``63``—``66`` 行；所属函数 ``useEffect callback @ 42``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:3533:4645:FUNCTION

.. rubric:: ``resolveTarget``

.. code-block:: javascript

   resolveTarget()

解析并确定与 ``Target`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``67``—``85`` 行；所属函数 ``useEffect callback @ 42``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``contentNode.querySelector('[data-execution-guidance-editor]')``、``null``、``activeRequest.replacementId ? Array.from(row.querySelectorAll('[data-card-block-id]')) .find((node) => node.getAttribute('data-card-block-id') === activeRequest.replacementId) : r…``。

**主要协作调用**：``contentNode.querySelector``、``Array.from(contentNode.querySelectorAll(\x60[${attribute}]\x60)) .find``、``Array.from``、``contentNode.querySelectorAll``、``releaseRow``、``Array.from(row.querySelectorAll('[data-card-block-id]')) .find``、``row.querySelectorAll``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:3868:3937:FUNCTION

.. rubric:: ``Array.from(contentNode.querySelectorAll(\x60[${attribute}]\x60)) .find callback @ 71``

.. code-block:: javascript

   Array.from(contentNode.querySelectorAll(`[${attribute}]`)) .find callback @ 71(node)

作为 ``Array.from(contentNode.querySelectorAll(\x60[${attribute}]\x60)) .find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``71``—``71`` 行；所属函数 ``resolveTarget``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``node.getAttribute``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:4530:4611:FUNCTION

.. rubric:: ``Array.from(row.querySelectorAll('[data-card-block-id]')) .find callback @ 83``

.. code-block:: javascript

   Array.from(row.querySelectorAll('[data-card-block-id]')) .find callback @ 83(node)

作为 ``Array.from(row.querySelectorAll('[data-card-block-id]')) .find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``83``—``83`` 行；所属函数 ``resolveTarget``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``node.getAttribute``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:4671:4776:FUNCTION

.. rubric:: ``schedule``

.. code-block:: javascript

   schedule()

实现 ``schedule`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``86``—``88`` 行；所属函数 ``useEffect callback @ 42``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``view.requestAnimationFrame``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:4798:6760:FUNCTION

.. rubric:: ``tick``

.. code-block:: javascript

   tick(timestamp)

实现 ``tick`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``89``—``120`` 行；所属函数 ``useEffect callback @ 42``。

**参数**

``timestamp``
   调用方传入的 ``timestamp`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``resolveTarget``、``scrollNode.getBoundingClientRect``、``target.getBoundingClientRect``、``Math.max``、``Math.min``、``geometry.some``、``Math.abs``、``scrollNode.scrollTo``、``schedule``、``setHighlight``、``target.querySelector('textarea')?.focus``、``target.querySelector``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:5543:5608:FUNCTION

.. rubric:: ``geometry.some callback @ 100``

.. code-block:: javascript

   geometry.some callback @ 100(value, index)

作为 ``geometry.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``100``—``100`` 行；所属函数 ``tick``。

**参数**

``value``
   待读取、转换或校验的值。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``Math.abs``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:6784:7043:FUNCTION

.. rubric:: ``cancel``

.. code-block:: javascript

   cancel()

取消与 ``cancel`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``121``—``127`` 行；所属函数 ``useEffect callback @ 42``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``view.cancelAnimationFrame``、``acknowledge``、``setNavigation``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:6967:7031:FUNCTION

.. rubric:: ``setNavigation callback @ 126``

.. code-block:: javascript

   setNavigation callback @ 126(current)

设置与 ``Navigation`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``126``—``126`` 行；所属函数 ``cancel``。

**参数**

``current``
   调用方传入的 ``current`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:7068:7138:FUNCTION

.. rubric:: ``onWheel``

.. code-block:: javascript

   onWheel(event)

处理 ``Wheel`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``128``—``128`` 行；所属函数 ``useEffect callback @ 42``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``cancel``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:7165:7443:FUNCTION

.. rubric:: ``onKeyDown``

.. code-block:: javascript

   onKeyDown(event)

处理 ``Key Down`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``129``—``132`` 行；所属函数 ``useEffect callback @ 42``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes``、``event.target.closest``、``cancel``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:7474:7554:FUNCTION

.. rubric:: ``onPointerDown``

.. code-block:: javascript

   onPointerDown(event)

处理 ``Pointer Down`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``133``—``133`` 行；所属函数 ``useEffect callback @ 42``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``cancel``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:8562:9278:FUNCTION

.. rubric:: ``returned callback @ 149``

.. code-block:: javascript

   returned callback @ 149()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``149``—``162`` 行；所属函数 ``useEffect callback @ 42``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``view.cancelAnimationFrame``、``resizeObserver?.disconnect``、``mutationObserver?.disconnect``、``contentNode.removeEventListener``、``scrollNode.removeEventListener``、``view.removeEventListener``、``releaseRow``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:9420:9583:FUNCTION

.. rubric:: ``useEffect callback @ 165``

.. code-block:: javascript

   useEffect callback @ 165()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``165``—``169`` 行；所属函数 ``useExecutionNavigation``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => clearTimeout(timer)``。

**主要协作调用**：``setTimeout``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:9503:9527:FUNCTION

.. rubric:: ``setTimeout callback @ 167``

.. code-block:: javascript

   setTimeout callback @ 167()

设置与 ``Timeout`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``167``—``167`` 行；所属函数 ``useEffect callback @ 165``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setHighlight``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:9550:9576:FUNCTION

.. rubric:: ``returned callback @ 168``

.. code-block:: javascript

   returned callback @ 168()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``168``—``168`` 行；所属函数 ``useEffect callback @ 165``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``clearTimeout``。
