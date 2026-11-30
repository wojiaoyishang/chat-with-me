src/lib/downloadBlob 模块
================================================================================

.. js:module:: src/lib/downloadBlob

Save generated data without navigating away from the current page.

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/lib/downloadBlob.js``
* **模块标识**：``src/lib/downloadBlob``
* **顶层函数/组件/Hook**：1
* **类**：0
* **局部函数与匿名回调**：1

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/lib/downloadBlob.js:0:447:FUNCTION

.. js:function:: downloadBlob(blob, filename)

   Save generated data without navigating away from the current page.

   **性质**：同步函数；导出 API；源码第 ``2``—``14`` 行。

   **参数**

   ``blob``
      调用方传入的 ``blob`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   ``filename``
      调用方传入的 ``filename`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **副作用**

   * 读取或修改浏览器全局对象、页面或历史状态。
   * 创建、使用或释放浏览器二进制资源。

   **主要协作调用**：``URL.createObjectURL``、``document.createElement``、``document.body.append``、``link.click``、``link.remove``、``setTimeout``。

   **内部回调数量**：1。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/lib/downloadBlob.js:395:431:FUNCTION

.. rubric:: ``setTimeout callback @ 12``

.. code-block:: javascript

   setTimeout callback @ 12()

设置与 ``Timeout`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``12``—``12`` 行；所属函数 ``downloadBlob``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 创建、使用或释放浏览器二进制资源。

**主要协作调用**：``URL.revokeObjectURL``。
