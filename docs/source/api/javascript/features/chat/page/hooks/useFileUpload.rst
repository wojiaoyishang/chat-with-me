src/features/chat/page/hooks/useFileUpload 模块
==================================================================================================

.. js:module:: src/features/chat/page/hooks/useFileUpload

该模块实现聊天 Surface、消息树、语音、输入区或消息交互。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/chat/page/hooks/useFileUpload.js``
* **模块标识**：``src/features/chat/page/hooks/useFileUpload``
* **顶层函数/组件/Hook**：1
* **类**：0
* **局部函数与匿名回调**：39

主要依赖
--------------------------------------------------------------------------------

``react``、``sonner``、``@/lib/tools.jsx``、``@/context/useEventStore.jsx``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:244:6467:FUNCTION

.. js:function:: useFileUpload({conversationId, t})

   封装 ``useFileUpload`` Hook，向调用组件提供相关状态、动作与生命周期清理。

   **性质**：同步函数；模块内部入口；源码第 ``6``—``176`` 行。

   **参数**

   ``{conversationId, t}``
      调用方传入的 ``conversationId, t`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``{ uploadFiles, attachments, setAttachments, handleFolderDetected, onAttachmentRemove, handleImagePaste, handleRetryUpload, handleCancelUpload, handleFilePicker, handlePicPicker, h…``。

   **副作用**

   * 发起 HTTP 请求或访问外部服务。
   * 发送本地或远程 CWM 事件/媒体帧。

   **主要协作调用**：``useRef``、``useState``、``useCallback``。

   **内部回调数量**：9。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:514:1006:FUNCTION

.. rubric:: ``useCallback callback @ 12``

.. code-block:: javascript

   useCallback callback @ 12(uploadId, progress)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``12``—``22`` 行；所属函数 ``useFileUpload``。

**参数**

``uploadId``
   目标对象的公共或运行时标识。

``progress``
   调用方传入的 ``progress`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setUploadFiles``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:563:998:FUNCTION

.. rubric:: ``setUploadFiles callback @ 13``

.. code-block:: javascript

   setUploadFiles callback @ 13(previous)

设置与 ``Upload Files`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``13``—``21`` 行；所属函数 ``useCallback callback @ 12``。

**参数**

``previous``
   调用方传入的 ``previous`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``previous``、``next``。

**主要协作调用**：``previous.findIndex``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:624:654:FUNCTION

.. rubric:: ``previous.findIndex callback @ 14``

.. code-block:: javascript

   previous.findIndex callback @ 14(file)

实现 ``previous.findIndex`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``14``—``14`` 行；所属函数 ``setUploadFiles callback @ 13``。

**参数**

``file``
   调用方传入的 ``file`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:1059:1127:FUNCTION

.. rubric:: ``useCallback callback @ 24``

.. code-block:: javascript

   useCallback callback @ 24()

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``24``—``26`` 行；所属函数 ``useFileUpload``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``toast.error``、``t``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:1180:3709:FUNCTION

.. rubric:: ``useCallback callback @ 28``

.. code-block:: javascript

   useCallback callback @ 28(files, items)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``28``—``96`` 行；所属函数 ``useFileUpload``。

**参数**

``files``
   调用方传入的 ``files`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``items`` （默认值 ``[]``）
   待渲染、筛选或合并的数据项数组。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**副作用**

* 发送本地或远程 CWM 事件/媒体帧。

**主要协作调用**：``item.getAsString``、``processSelectedFiles``、``setUploadFiles``、``newUploadFiles.forEach``、``setTimeout``。

**内部回调数量**：4。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:1489:2232:FUNCTION

.. rubric:: ``item.getAsString callback @ 34``

.. code-block:: javascript

   item.getAsString callback @ 34(text)

实现 ``item.getAsString`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``34``—``50`` 行；所属函数 ``useCallback callback @ 28``。

**参数**

``text``
   待展示、发送、解析或朗读的文本。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 发送本地或远程 CWM 事件/媒体帧。

**主要协作调用**：``emitEvent({ event: 'composer.content.get', payload: {}, conversationId: conversationId, localOnly: true, }).then``、``emitEvent``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:1780:2208:FUNCTION

.. rubric:: ``emitEvent({ event: 'composer.content.get', payload: {}, conversationId: conversationId, localOnly: true, }).then callback @ 40``

.. code-block:: javascript

   emitEvent({ event: 'composer.content.get', payload: {}, conversationId: conversationId, localOnly: true, }).then callback @ 40(payload)

处理 ``emitEvent({ event: 'composer.content.get', payload: {}, conversationId: conversationId, localOnly: true, }).then callback`` 对应的事件或订阅结果。

**性质**：同步局部函数；源码第 ``40``—``49`` 行；所属函数 ``item.getAsString callback @ 34``。

**参数**

``payload``
   事件或业务操作的结构化载荷。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 发送本地或远程 CWM 事件/媒体帧。

**主要协作调用**：``emitEvent``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:2641:2677:FUNCTION

.. rubric:: ``setUploadFiles callback @ 68``

.. code-block:: javascript

   setUploadFiles callback @ 68(prev)

设置与 ``Upload Files`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``68``—``68`` 行；所属函数 ``useCallback callback @ 28``。

**参数**

``prev``
   状态更新函数接收到的前一状态。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:2712:3611:FUNCTION

.. rubric:: ``newUploadFiles.forEach callback @ 70``

.. code-block:: javascript

   newUploadFiles.forEach callback @ 70(uploadFile)

作为 ``newUploadFiles.forEach callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``70``—``91`` 行；所属函数 ``useCallback callback @ 28``。

**参数**

``uploadFile``
   调用方传入的 ``uploadFile`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``fileUpload``、``uploadIntervals.current.set``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:2762:3002:FUNCTION

.. rubric:: ``handleComplete``

.. code-block:: javascript

   handleComplete(uploadId, attachment)

处理 ``Complete`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``71``—``75`` 行；所属函数 ``newUploadFiles.forEach callback @ 70``。

**参数**

``uploadId``
   目标对象的公共或运行时标识。

``attachment``
   调用方传入的 ``attachment`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``uploadIntervals.current.delete``、``setUploadFiles``、``setAttachments``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:2880:2923:FUNCTION

.. rubric:: ``setUploadFiles callback @ 73``

.. code-block:: javascript

   setUploadFiles callback @ 73(prev)

设置与 ``Upload Files`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``73``—``73`` 行；所属函数 ``handleComplete``。

**参数**

``prev``
   状态更新函数接收到的前一状态。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``prev.filter``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:2900:2922:FUNCTION

.. rubric:: ``prev.filter callback @ 73``

.. code-block:: javascript

   prev.filter callback @ 73(f)

作为 ``prev.filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``73``—``73`` 行；所属函数 ``setUploadFiles callback @ 73``。

**参数**

``f``
   调用方传入的 ``f`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:2957:2986:FUNCTION

.. rubric:: ``setAttachments callback @ 74``

.. code-block:: javascript

   setAttachments callback @ 74(prev)

设置与 ``Attachments`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``74``—``74`` 行；所属函数 ``handleComplete``。

**参数**

``prev``
   状态更新函数接收到的前一状态。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:3136:3520:FUNCTION

.. rubric:: ``fileUpload callback @ 81``

.. code-block:: javascript

   fileUpload callback @ 81(error)

实现 ``fileUpload`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``81``—``87`` 行；所属函数 ``newUploadFiles.forEach callback @ 70``。

**参数**

``error``
   调用方传入的 ``error`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``uploadIntervals.current.delete``、``toast.error``、``t``、``setUploadFiles``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:3371:3479:FUNCTION

.. rubric:: ``setUploadFiles callback @ 84``

.. code-block:: javascript

   setUploadFiles callback @ 84(prev)

设置与 ``Upload Files`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``84``—``85`` 行；所属函数 ``fileUpload callback @ 81``。

**参数**

``prev``
   状态更新函数接收到的前一状态。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``prev.map``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:3412:3478:FUNCTION

.. rubric:: ``prev.map callback @ 85``

.. code-block:: javascript

   prev.map callback @ 85(f)

作为 ``prev.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``85``—``85`` 行；所属函数 ``setUploadFiles callback @ 84``。

**参数**

``f``
   调用方传入的 ``f`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:3634:3696:FUNCTION

.. rubric:: ``setTimeout callback @ 93``

.. code-block:: javascript

   setTimeout callback @ 93()

设置与 ``Timeout`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``93``—``95`` 行；所属函数 ``useCallback callback @ 28``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:3793:3906:FUNCTION

.. rubric:: ``useCallback callback @ 98``

.. code-block:: javascript

   useCallback callback @ 98(attachment)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``98``—``100`` 行；所属函数 ``useFileUpload``。

**参数**

``attachment``
   调用方传入的 ``attachment`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setAttachments``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:3834:3898:FUNCTION

.. rubric:: ``setAttachments callback @ 99``

.. code-block:: javascript

   setAttachments callback @ 99(prev)

设置与 ``Attachments`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``99``—``99`` 行；所属函数 ``useCallback callback @ 98``。

**参数**

``prev``
   状态更新函数接收到的前一状态。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``prev.filter``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:3854:3897:FUNCTION

.. rubric:: ``prev.filter callback @ 99``

.. code-block:: javascript

   prev.filter callback @ 99(att)

作为 ``prev.filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``99``—``99`` 行；所属函数 ``setAttachments callback @ 99``。

**参数**

``att``
   调用方传入的 ``att`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:3955:4249:FUNCTION

.. rubric:: ``useCallback callback @ 102``

.. code-block:: javascript

   useCallback callback @ 102(file)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``102``—``112`` 行；所属函数 ``useFileUpload``。

**参数**

``file``
   调用方传入的 ``file`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``handleSelectedFiles``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:4055:4094:FUNCTION

.. rubric:: ``item``

.. code-block:: javascript

   item(index)

实现 ``item`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``106``—``106`` 行；所属函数 ``useCallback callback @ 102``。

**参数**

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:4126:4183:FUNCTION

.. rubric:: ``[Symbol.iterator]``

.. code-block:: javascript

   [Symbol.iterator]()

实现 ``[Symbol.iterator]`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``107``—``109`` 行；所属函数 ``useCallback callback @ 102``。

**参数**

无。

**返回值**

返回迭代器并逐项产生结果。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:4318:5536:FUNCTION

.. rubric:: ``useCallback callback @ 114``

.. code-block:: javascript

   useCallback callback @ 114(uploadId)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``114``—``145`` 行；所属函数 ``useFileUpload``。

**参数**

``uploadId``
   目标对象的公共或运行时标识。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setUploadFiles``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:4357:5528:FUNCTION

.. rubric:: ``setUploadFiles callback @ 115``

.. code-block:: javascript

   setUploadFiles callback @ 115(prev)

设置与 ``Upload Files`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``115``—``144`` 行；所属函数 ``useCallback callback @ 114``。

**参数**

``prev``
   状态更新函数接收到的前一状态。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``prev``、``prev.map(f => f.id === uploadId ? updatedFile : f)``。

**主要协作调用**：``prev.find``、``fileUpload``、``uploadIntervals.current.set``、``prev.map``。

**内部回调数量**：4。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:4409:4431:FUNCTION

.. rubric:: ``prev.find callback @ 116``

.. code-block:: javascript

   prev.find callback @ 116(f)

作为 ``prev.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``116``—``116`` 行；所属函数 ``setUploadFiles callback @ 115``。

**参数**

``f``
   调用方传入的 ``f`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:4672:4882:FUNCTION

.. rubric:: ``handleComplete``

.. code-block:: javascript

   handleComplete(id, attachment)

处理 ``Complete`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``125``—``129`` 行；所属函数 ``setUploadFiles callback @ 115``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``attachment``
   调用方传入的 ``attachment`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``uploadIntervals.current.delete``、``setUploadFiles``、``setAttachments``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:4778:4809:FUNCTION

.. rubric:: ``setUploadFiles callback @ 127``

.. code-block:: javascript

   setUploadFiles callback @ 127(p)

设置与 ``Upload Files`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``127``—``127`` 行；所属函数 ``handleComplete``。

**参数**

``p``
   调用方传入的 ``p`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``p.filter``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:4792:4808:FUNCTION

.. rubric:: ``p.filter callback @ 127``

.. code-block:: javascript

   p.filter callback @ 127(f)

作为 ``p.filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``127``—``127`` 行；所属函数 ``setUploadFiles callback @ 127``。

**参数**

``f``
   调用方传入的 ``f`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:4843:4866:FUNCTION

.. rubric:: ``setAttachments callback @ 128``

.. code-block:: javascript

   setAttachments callback @ 128(p)

设置与 ``Attachments`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``128``—``128`` 行；所属函数 ``handleComplete``。

**参数**

``p``
   调用方传入的 ``p`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:4915:5209:FUNCTION

.. rubric:: ``handleError``

.. code-block:: javascript

   handleError(error)

处理 ``Error`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``130``—``134`` 行；所属函数 ``setUploadFiles callback @ 115``。

**参数**

``error``
   调用方传入的 ``error`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``uploadIntervals.current.delete``、``toast.error``、``t``、``setUploadFiles``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:5120:5193:FUNCTION

.. rubric:: ``setUploadFiles callback @ 133``

.. code-block:: javascript

   setUploadFiles callback @ 133(p)

设置与 ``Upload Files`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``133``—``133`` 行；所属函数 ``handleError``。

**参数**

``p``
   调用方传入的 ``p`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``p.map``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:5131:5192:FUNCTION

.. rubric:: ``p.map callback @ 133``

.. code-block:: javascript

   p.map callback @ 133(f)

作为 ``p.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``133``—``133`` 行；所属函数 ``setUploadFiles callback @ 133``。

**参数**

``f``
   调用方传入的 ``f`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:5476:5516:FUNCTION

.. rubric:: ``prev.map callback @ 143``

.. code-block:: javascript

   prev.map callback @ 143(f)

作为 ``prev.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``143``—``143`` 行；所属函数 ``setUploadFiles callback @ 115``。

**参数**

``f``
   调用方传入的 ``f`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:5604:5864:FUNCTION

.. rubric:: ``useCallback callback @ 147``

.. code-block:: javascript

   useCallback callback @ 147(uploadId)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``147``—``153`` 行；所属函数 ``useFileUpload``。

**参数**

``uploadId``
   目标对象的公共或运行时标识。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 发起 HTTP 请求或访问外部服务。

**主要协作调用**：``uploadIntervals.current.has``、``uploadIntervals.current.get(uploadId)``、``uploadIntervals.current.get``、``uploadIntervals.current.delete``、``setUploadFiles``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:5813:5856:FUNCTION

.. rubric:: ``setUploadFiles callback @ 152``

.. code-block:: javascript

   setUploadFiles callback @ 152(prev)

设置与 ``Upload Files`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``152``—``152`` 行；所属函数 ``useCallback callback @ 147``。

**参数**

``prev``
   状态更新函数接收到的前一状态。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``prev.filter``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:5833:5855:FUNCTION

.. rubric:: ``prev.filter callback @ 152``

.. code-block:: javascript

   prev.filter callback @ 152(f)

作为 ``prev.filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``152``—``152`` 行；所属函数 ``setUploadFiles callback @ 152``。

**参数**

``f``
   调用方传入的 ``f`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:5913:5987:FUNCTION

.. rubric:: ``useCallback callback @ 155``

.. code-block:: javascript

   useCallback callback @ 155()

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``155``—``157`` 行；所属函数 ``useFileUpload``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``createFilePicker('*', handleSelectedFiles)()``。

**主要协作调用**：``createFilePicker('*', handleSelectedFiles)``、``createFilePicker``。

.. CWM-AST-FUNCTION src/features/chat/page/hooks/useFileUpload.js:6054:6134:FUNCTION

.. rubric:: ``useCallback callback @ 159``

.. code-block:: javascript

   useCallback callback @ 159()

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``159``—``161`` 行；所属函数 ``useFileUpload``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``createFilePicker('image/*', handleSelectedFiles)()``。

**主要协作调用**：``createFilePicker('image/*', handleSelectedFiles)``、``createFilePicker``。
