src/lib/resourceDownload 模块
================================================================================

.. js:module:: src/lib/resourceDownload

该模块提供跨 Feature 复用的浏览器或业务辅助函数。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/lib/resourceDownload.js``
* **模块标识**：``src/lib/resourceDownload``
* **顶层函数/组件/Hook**：4
* **类**：0
* **局部函数与匿名回调**：0

主要依赖
--------------------------------------------------------------------------------

``./virtualUrl.js``、``./apiClient.js``、``@/config.js``、``./downloadBlob.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/lib/resourceDownload.js:186:717:FUNCTION

.. js:function:: isDocumentDownloadUrl(value)

   判断与 ``Document Download Url`` 相关的数据或状态。

   **性质**：同步函数；导出 API；源码第 ``6``—``19`` 行。

   **参数**

   ``value``
      待读取、转换或校验的值。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``( url.origin === base.origin && url.pathname.startsWith(\x60${prefix}/document/\x60) && /^\/document\/[A-Za-z0-9._-]+\/files\/download$/.test(url.pathname.slice(prefix.length)) )``、``false``。

   **副作用**

   * 读取或修改浏览器全局对象、页面或历史状态。

   **主要协作调用**：``base.pathname.replace``、``url.pathname.startsWith``、``/^\/document\/[A-Za-z0-9._-]+\/files\/download$/.test``、``url.pathname.slice``。

.. CWM-AST-FUNCTION src/lib/resourceDownload.js:717:905:FUNCTION

.. js:function:: downloadDocumentResource(url)

   实现 ``downloadDocumentResource`` 对应的前端处理。

   **性质**：异步函数；导出 API；源码第 ``21``—``24`` 行。

   **参数**

   ``url``
      目标 HTTP、WebSocket 或虚拟资源地址。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``downloadAuthorizedResource(url)``。

   **显式抛出**：``new Error('Invalid document download URL')``。

   **主要协作调用**：``isDocumentDownloadUrl``、``downloadAuthorizedResource``。

.. CWM-AST-FUNCTION src/lib/resourceDownload.js:905:1165:FUNCTION

.. js:function:: downloadAttachmentResource(value, filename)

   实现 ``downloadAttachmentResource`` 对应的前端处理。

   **性质**：异步函数；导出 API；源码第 ``26``—``29`` 行。

   **参数**

   ``value``
      待读取、转换或校验的值。

   ``filename``
      调用方传入的 ``filename`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``downloadAuthorizedResource(resolveCwmUrl(value), filename)``。

   **显式抛出**：``new Error('Invalid attachment download URL')``。

   **主要协作调用**：``/^cwm:\/\/artifact\/[A-Za-z0-9._-]+$/.test``、``downloadAuthorizedResource``、``resolveCwmUrl``。

.. CWM-AST-FUNCTION src/lib/resourceDownload.js:1165:2342:FUNCTION

.. js:function:: downloadAuthorizedResource(url, preferredFilename)

   实现 ``downloadAuthorizedResource`` 对应的前端处理。

   **性质**：异步函数；模块内部入口；源码第 ``31``—``58`` 行。

   **参数**

   ``url``
      目标 HTTP、WebSocket 或虚拟资源地址。

   ``preferredFilename``
      调用方传入的 ``preferredFilename`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。
   * 读取或修改浏览器全局对象、页面或历史状态。
   * 创建、使用或释放浏览器二进制资源。

   **显式抛出**：``error``、``new Error(body.msg || 'Download failed')``。

   **主要协作调用**：``apiClient.get``、``JSON.parse``、``error.response.data.text``、``response.headers['content-type']?.includes``、``response.data.text``、``/filename\*=UTF-8''([^;]+)/i.exec``、``/filename="([^"]+)"/i.exec``、``decodeURIComponent``、``downloadBlob``。
