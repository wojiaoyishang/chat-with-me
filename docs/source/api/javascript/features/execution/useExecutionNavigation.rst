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
* **局部函数与匿名回调**：20

主要依赖
--------------------------------------------------------------------------------

``react``、``@/components/markdown/card-block/expandedStore.js``、``./executionTimelineModel.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:278:9172:FUNCTION

.. js:function:: useExecutionNavigation({ request, open, execution, timelineItems, ownerMessageId, scrollNode, contentNode, autoFollow, set…)

   封装 ``useExecutionNavigation`` Hook，向调用组件提供相关状态、动作与生命周期清理。

   **性质**：同步函数；导出 API；源码第 ``7``—``166`` 行。

   **参数**

   ``{ request, open, execution, timelineItems, ownerMessageId, scrollNode, contentNode, autoFollow, set…``
      调用方传入的 ``request, open, execution, timelineItems, ownerMessageId, scrollNode, contentNode, autoFollow, set…`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``highlight?.key || null``。

   **副作用**

   * 注册事件、DOM 或运行时订阅。

   **主要协作调用**：``useState``、``useRef``、``useLayoutEffect``、``findExecutionTimelineItem``、``useEffect``。

   **内部回调数量**：3。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:679:1131:FUNCTION

.. rubric:: ``useLayoutEffect callback @ 14``

.. code-block:: javascript

   useLayoutEffect callback @ 14()

作为 React 副作用回调，在依赖变化或组件挂载/卸载时同步外部状态并返回可选清理函数。

**性质**：同步局部函数；源码第 ``14``—``25`` 行；所属函数 ``useExecutionNavigation``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``setNavigation``、``setAutoFollow``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:864:1123:FUNCTION

.. rubric:: ``setNavigation callback @ 20``

.. code-block:: javascript

   setNavigation callback @ 20(previous)

设置与 ``Navigation`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``20``—``24`` 行；所属函数 ``useLayoutEffect callback @ 14``。

**参数**

``previous``
   调用方传入的 ``previous`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``previous?.executionId === executionId ? previous : null``、``previous?.request === request && previous.executionId === executionId ? previous : { request, executionId }``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:1841:8821:FUNCTION

.. rubric:: ``useEffect callback @ 36``

.. code-block:: javascript

   useEffect callback @ 36()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``36``—``157`` 行；所属函数 ``useExecutionNavigation``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => { disposed = true; if (frame !== null) view.cancelAnimationFrame(frame); resizeObserver?.disconnect(); mutationObserver?.disconnect(); contentNode.removeEventListener('load'…``。

**副作用**

* 注册事件、DOM 或运行时订阅。

**主要协作调用**：``setExpandedValue``、``getExpandedKey``、``view.matchMedia``、``resizeObserver?.observe``、``mutationObserver?.observe``、``contentNode.addEventListener``、``scrollNode.addEventListener``、``view.addEventListener``、``schedule``。

**内部回调数量**：10。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:2584:2776:FUNCTION

.. rubric:: ``acknowledge``

.. code-block:: javascript

   acknowledge()

实现 ``acknowledge`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``52``—``56`` 行；所属函数 ``useEffect callback @ 36``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``onHandled``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:2804:2941:FUNCTION

.. rubric:: ``releaseRow``

.. code-block:: javascript

   releaseRow()

实现 ``releaseRow`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``57``—``60`` 行；所属函数 ``useEffect callback @ 36``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:2972:4181:FUNCTION

.. rubric:: ``resolveTarget``

.. code-block:: javascript

   resolveTarget()

解析并确定与 ``Target`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``61``—``79`` 行；所属函数 ``useEffect callback @ 36``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``contentNode.querySelector('[data-execution-guidance-editor]')``、``null``、``row``、``nested || (row.querySelector('[data-execution-detail-ready="true"]') ? row : null)``。

**主要协作调用**：``contentNode.querySelector``、``Array.from(contentNode.querySelectorAll(\x60[${attribute}]\x60)) .find``、``Array.from``、``contentNode.querySelectorAll``、``releaseRow``、``Array.from(row.querySelectorAll('[data-card-block-id]')) .find``、``row.querySelectorAll``、``row.querySelector``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:3307:3376:FUNCTION

.. rubric:: ``Array.from(contentNode.querySelectorAll(\x60[${attribute}]\x60)) .find callback @ 65``

.. code-block:: javascript

   Array.from(contentNode.querySelectorAll(`[${attribute}]`)) .find callback @ 65(node)

作为 ``Array.from(contentNode.querySelectorAll(\x60[${attribute}]\x60)) .find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``65``—``65`` 行；所属函数 ``resolveTarget``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``node.getAttribute``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:3985:4066:FUNCTION

.. rubric:: ``Array.from(row.querySelectorAll('[data-card-block-id]')) .find callback @ 77``

.. code-block:: javascript

   Array.from(row.querySelectorAll('[data-card-block-id]')) .find callback @ 77(node)

作为 ``Array.from(row.querySelectorAll('[data-card-block-id]')) .find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``77``—``77`` 行；所属函数 ``resolveTarget``。

**参数**

``node``
   调用方传入的 ``node`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``node.getAttribute``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:4207:4312:FUNCTION

.. rubric:: ``schedule``

.. code-block:: javascript

   schedule()

实现 ``schedule`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``80``—``82`` 行；所属函数 ``useEffect callback @ 36``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``view.requestAnimationFrame``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:4334:6296:FUNCTION

.. rubric:: ``tick``

.. code-block:: javascript

   tick(timestamp)

实现 ``tick`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``83``—``114`` 行；所属函数 ``useEffect callback @ 36``。

**参数**

``timestamp``
   调用方传入的 ``timestamp`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``resolveTarget``、``scrollNode.getBoundingClientRect``、``target.getBoundingClientRect``、``Math.max``、``Math.min``、``geometry.some``、``Math.abs``、``scrollNode.scrollTo``、``schedule``、``setHighlight``、``target.querySelector('textarea')?.focus``、``target.querySelector``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:5079:5144:FUNCTION

.. rubric:: ``geometry.some callback @ 94``

.. code-block:: javascript

   geometry.some callback @ 94(value, index)

作为 ``geometry.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``94``—``94`` 行；所属函数 ``tick``。

**参数**

``value``
   待读取、转换或校验的值。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``Math.abs``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:6320:6579:FUNCTION

.. rubric:: ``cancel``

.. code-block:: javascript

   cancel()

取消与 ``cancel`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``115``—``121`` 行；所属函数 ``useEffect callback @ 36``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``view.cancelAnimationFrame``、``acknowledge``、``setNavigation``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:6503:6567:FUNCTION

.. rubric:: ``setNavigation callback @ 120``

.. code-block:: javascript

   setNavigation callback @ 120(current)

设置与 ``Navigation`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``120``—``120`` 行；所属函数 ``cancel``。

**参数**

``current``
   调用方传入的 ``current`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:6604:6674:FUNCTION

.. rubric:: ``onWheel``

.. code-block:: javascript

   onWheel(event)

处理 ``Wheel`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``122``—``122`` 行；所属函数 ``useEffect callback @ 36``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``cancel``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:6701:6979:FUNCTION

.. rubric:: ``onKeyDown``

.. code-block:: javascript

   onKeyDown(event)

处理 ``Key Down`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``123``—``126`` 行；所属函数 ``useEffect callback @ 36``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes``、``event.target.closest``、``cancel``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:7010:7090:FUNCTION

.. rubric:: ``onPointerDown``

.. code-block:: javascript

   onPointerDown(event)

处理 ``Pointer Down`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``127``—``127`` 行；所属函数 ``useEffect callback @ 36``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``cancel``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:8098:8814:FUNCTION

.. rubric:: ``returned callback @ 143``

.. code-block:: javascript

   returned callback @ 143()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``143``—``156`` 行；所属函数 ``useEffect callback @ 36``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``view.cancelAnimationFrame``、``resizeObserver?.disconnect``、``mutationObserver?.disconnect``、``contentNode.removeEventListener``、``scrollNode.removeEventListener``、``view.removeEventListener``、``releaseRow``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:8956:9119:FUNCTION

.. rubric:: ``useEffect callback @ 159``

.. code-block:: javascript

   useEffect callback @ 159()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``159``—``163`` 行；所属函数 ``useExecutionNavigation``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => clearTimeout(timer)``。

**主要协作调用**：``setTimeout``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:9039:9063:FUNCTION

.. rubric:: ``setTimeout callback @ 161``

.. code-block:: javascript

   setTimeout callback @ 161()

设置与 ``Timeout`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``161``—``161`` 行；所属函数 ``useEffect callback @ 159``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setHighlight``。

.. CWM-AST-FUNCTION src/features/execution/useExecutionNavigation.js:9086:9112:FUNCTION

.. rubric:: ``returned callback @ 162``

.. code-block:: javascript

   returned callback @ 162()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``162``—``162`` 行；所属函数 ``useEffect callback @ 159``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``clearTimeout``。
