src/features/story/media/StoryMediaEditor 模块
================================================================================================

.. js:module:: src/features/story/media/StoryMediaEditor

该模块实现 Story 模式的选择、状态或界面。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/story/media/StoryMediaEditor.jsx``
* **模块标识**：``src/features/story/media/StoryMediaEditor``
* **顶层函数/组件/Hook**：1
* **类**：0
* **局部函数与匿名回调**：31

主要依赖
--------------------------------------------------------------------------------

``react``、``lucide-react``、``@/components/ui/button``、``@/components/ui/input``、``@/components/ui/dialog``、``@/lib/tools.jsx``、``@/lib/virtualUrl.js``、``./storyMediaLayout.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:562:14075:FUNCTION

.. js:function:: StoryMediaEditor({ target, onClose, onSave, t })

   渲染 ``StoryMediaEditor`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；导出 API；源码第 ``17``—``270`` 行。

   **参数**

   ``{ target, onClose, onSave, t }``
      调用方传入的 ``target, onClose, onSave, t`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``( <Dialog open={Boolean(target)} onOpenChange={(open) => { if (!open && !saving) onClose(); }} > <DialogContent overlayClassName="z-[120190]" className={\x60z-[120200] flex max-h-[ca…``。

   **主要协作调用**：``useState``、``useRef``、``useEffect``、``Boolean``、``t``、``images.map``。

   **内部回调数量**：10。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:1050:1490:FUNCTION

.. rubric:: ``useEffect callback @ 28``

.. code-block:: javascript

   useEffect callback @ 28()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``28``—``42`` 行；所属函数 ``StoryMediaEditor``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``() => { const batch = uploadBatch.current; uploadBatch.current = null; batch?.cancel?.(); }``。

**主要协作调用**：``setUrl``、``setImages``、``getStoryPartImages(target?.part).map``、``getStoryPartImages``、``setError``、``setProgress``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:1159:1280:FUNCTION

.. rubric:: ``getStoryPartImages(target?.part).map callback @ 30``

.. code-block:: javascript

   getStoryPartImages(target?.part).map callback @ 30(image)

作为 ``getStoryPartImages(target?.part).map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``30``—``34`` 行；所属函数 ``useEffect callback @ 28``。

**参数**

``image``
   调用方传入的 ``image`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:1347:1483:FUNCTION

.. rubric:: ``returned callback @ 37``

.. code-block:: javascript

   returned callback @ 37()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``37``—``41`` 行；所属函数 ``useEffect callback @ 28``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``batch?.cancel``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:1524:1700:FUNCTION

.. rubric:: ``addImage``

.. code-block:: javascript

   addImage(imageUrl)

新增与 ``Image`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``44``—``47`` 行；所属函数 ``StoryMediaEditor``。

**参数**

``imageUrl`` （默认值 ``''``）
   调用方传入的 ``imageUrl`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setImages``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:1662:1692:FUNCTION

.. rubric:: ``setImages callback @ 46``

.. code-block:: javascript

   setImages callback @ 46(current)

设置与 ``Images`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``46``—``46`` 行；所属函数 ``addImage``。

**参数**

``current``
   调用方传入的 ``current`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:1728:1870:FUNCTION

.. rubric:: ``setImageField``

.. code-block:: javascript

   setImageField(id, field, value)

设置与 ``Image Field`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``49``—``51`` 行；所属函数 ``StoryMediaEditor``。

**参数**

``id``
   调用方传入的 ``id`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``field``
   调用方传入的 ``field`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``value``
   待读取、转换或校验的值。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setImages``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:1771:1862:FUNCTION

.. rubric:: ``setImages callback @ 50``

.. code-block:: javascript

   setImages callback @ 50(current)

设置与 ``Images`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``50``—``50`` 行；所属函数 ``setImageField``。

**参数**

``current``
   调用方传入的 ``current`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``current.map``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:1796:1861:FUNCTION

.. rubric:: ``current.map callback @ 50``

.. code-block:: javascript

   current.map callback @ 50(image)

作为 ``current.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``50``—``50`` 行；所属函数 ``setImages callback @ 50``。

**参数**

``image``
   调用方传入的 ``image`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:1894:2132:FUNCTION

.. rubric:: ``moveImage``

.. code-block:: javascript

   moveImage(index, offset)

实现 ``moveImage`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``53``—``60`` 行；所属函数 ``StoryMediaEditor``。

**参数**

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``offset``
   调用方传入的 ``offset`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setImages``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:1934:2124:FUNCTION

.. rubric:: ``setImages callback @ 54``

.. code-block:: javascript

   setImages callback @ 54(current)

设置与 ``Images`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``54``—``59`` 行；所属函数 ``moveImage``。

**参数**

``current``
   调用方传入的 ``current`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``next``。

**主要协作调用**：``next.splice``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:2153:4307:FUNCTION

.. rubric:: ``upload``

.. code-block:: javascript

   upload(event)

实现 ``upload`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``62``—``111`` 行；所属函数 ``StoryMediaEditor``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``Array.from``、``files.some``、``setError``、``t``、``uploadNext``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:2363:2425:FUNCTION

.. rubric:: ``files.some callback @ 66``

.. code-block:: javascript

   files.some callback @ 66(file)

作为 ``files.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``66``—``66`` 行；所属函数 ``upload``。

**参数**

``file``
   调用方传入的 ``file`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``file.type.startsWith``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:2665:4277:FUNCTION

.. rubric:: ``uploadNext``

.. code-block:: javascript

   uploadNext(index)

实现 ``uploadNext`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``73``—``109`` 行；所属函数 ``upload``。

**参数**

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``setProgress``、``setError``、``batch.errors.join``、``updateProgress``、``fileUpload``。

**内部回调数量**：5。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:3042:3176:FUNCTION

.. rubric:: ``updateProgress``

.. code-block:: javascript

   updateProgress(percent)

更新与 ``Progress`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``82``—``84`` 行；所属函数 ``uploadNext``。

**参数**

``percent``
   调用方传入的 ``percent`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setProgress``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:3202:3334:FUNCTION

.. rubric:: ``fail``

.. code-block:: javascript

   fail(message)

实现 ``fail`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``85``—``88`` 行；所属函数 ``uploadNext``。

**参数**

``message``
   调用方传入的 ``message`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``batch.errors.push``、``uploadNext``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:3476:3532:FUNCTION

.. rubric:: ``fileUpload callback @ 92``

.. code-block:: javascript

   fileUpload callback @ 92(_, percent)

实现 ``fileUpload`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``92``—``92`` 行；所属函数 ``uploadNext``。

**参数**

``_``
   调用方传入的 ``_`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``percent``
   调用方传入的 ``percent`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``updateProgress``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:3533:4123:FUNCTION

.. rubric:: ``fileUpload callback @ 93``

.. code-block:: javascript

   fileUpload callback @ 93(_, attachment)

实现 ``fileUpload`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``93``—``104`` 行；所属函数 ``uploadNext``。

**参数**

``_``
   调用方传入的 ``_`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``attachment``
   调用方传入的 ``attachment`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``artifactPreviewVirtualUrl``、``fail``、``t``、``addImage``、``setUrl``、``uploadNext``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:4124:4251:FUNCTION

.. rubric:: ``fileUpload callback @ 105``

.. code-block:: javascript

   fileUpload callback @ 105(failure)

实现 ``fileUpload`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``105``—``107`` 行；所属函数 ``uploadNext``。

**参数**

``failure``
   调用方传入的 ``failure`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``fail``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:4326:5436:FUNCTION

.. rubric:: ``save``

.. code-block:: javascript

   async save(event)

保存与 ``save`` 相关的数据或状态。

**性质**：异步局部函数；源码第 ``113``—``142`` 行；所属函数 ``StoryMediaEditor``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``event.preventDefault``、``setSaving``、``setError``、``url.trim``、``images.flatMap``、``onSave``、``onClose``、``t``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:4626:5071:FUNCTION

.. rubric:: ``images.flatMap callback @ 122``

.. code-block:: javascript

   images.flatMap callback @ 122(image)

实现 ``images.flatMap`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``122``—``131`` 行；所属函数 ``save``。

**参数**

``image``
   调用方传入的 ``image`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``[]``、``[entry]``。

**主要协作调用**：``image.url.trim``、``image.alt?.trim``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:5529:5603:FUNCTION

.. rubric:: ``onOpenChange callback @ 147``

.. code-block:: javascript

   onOpenChange callback @ 147(open)

处理 ``Open Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``147``—``149`` 行；所属函数 ``StoryMediaEditor``。

**参数**

``open``
   调用方传入的 ``open`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``onClose``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:7174:11504:FUNCTION

.. rubric:: ``images.map callback @ 178``

.. code-block:: javascript

   images.map callback @ 178(image, index)

作为 ``images.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``178``—``222`` 行；所属函数 ``StoryMediaEditor``。

**参数**

``image``
   调用方传入的 ``image`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``t``、``image.url.trim``、``resolveResourceUrl``。

**内部回调数量**：5。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:8334:8360:FUNCTION

.. rubric:: ``onClick callback @ 190``

.. code-block:: javascript

   onClick callback @ 190()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``190``—``190`` 行；所属函数 ``images.map callback @ 178``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``moveImage``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:8869:8894:FUNCTION

.. rubric:: ``onClick callback @ 195``

.. code-block:: javascript

   onClick callback @ 195()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``195``—``195`` 行；所属函数 ``images.map callback @ 178``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``moveImage``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:9388:9464:FUNCTION

.. rubric:: ``onClick callback @ 200``

.. code-block:: javascript

   onClick callback @ 200()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``200``—``200`` 行；所属函数 ``images.map callback @ 178``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setImages``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:9404:9463:FUNCTION

.. rubric:: ``setImages callback @ 200``

.. code-block:: javascript

   setImages callback @ 200(current)

设置与 ``Images`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``200``—``200`` 行；所属函数 ``onClick callback @ 200``。

**参数**

``current``
   调用方传入的 ``current`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``current.filter``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:9432:9462:FUNCTION

.. rubric:: ``current.filter callback @ 200``

.. code-block:: javascript

   current.filter callback @ 200(item)

作为 ``current.filter callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``200``—``200`` 行；所属函数 ``setImages callback @ 200``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:10765:10826:FUNCTION

.. rubric:: ``onChange callback @ 214``

.. code-block:: javascript

   onChange callback @ 214(event)

处理 ``Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``214``—``214`` 行；所属函数 ``images.map callback @ 178``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setImageField``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:11233:11294:FUNCTION

.. rubric:: ``onChange callback @ 218``

.. code-block:: javascript

   onChange callback @ 218(event)

处理 ``Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``218``—``218`` 行；所属函数 ``images.map callback @ 178``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setImageField``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:11691:11707:FUNCTION

.. rubric:: ``onClick callback @ 225``

.. code-block:: javascript

   onClick callback @ 225()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``225``—``225`` 行；所属函数 ``StoryMediaEditor``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``addImage``。

.. CWM-AST-FUNCTION src/features/story/media/StoryMediaEditor.jsx:12338:12375:FUNCTION

.. rubric:: ``onChange callback @ 237``

.. code-block:: javascript

   onChange callback @ 237(event)

处理 ``Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``237``—``237`` 行；所属函数 ``StoryMediaEditor``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setUrl``。
