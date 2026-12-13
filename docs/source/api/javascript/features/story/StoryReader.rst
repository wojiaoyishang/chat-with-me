src/features/story/StoryReader 模块
================================================================================

.. js:module:: src/features/story/StoryReader

该模块实现 Story 模式的选择、状态或界面。

.. note::

   本页由 ``docs/tools/generate_javascript_api.mjs`` 通过 TypeScript AST 静态生成。
   它不会启动 Vite、React、WebSocket 或浏览器 API；人工架构章节优先于自动推断。

源码与职责
--------------------------------------------------------------------------------

* **源码文件**：``src/features/story/StoryReader.jsx``
* **模块标识**：``src/features/story/StoryReader``
* **顶层函数/组件/Hook**：1
* **类**：0
* **局部函数与匿名回调**：56

主要依赖
--------------------------------------------------------------------------------

``react``、``lucide-react``、``@/components/ui/button.tsx``、``@/components/ui/slider``、``@/lib/tools.jsx``、``@/components/ui/popover.tsx``、``@/components/markdown/MarkdownRenderer.jsx``、``@/features/chat/ui/message/components/SpeechOverlayHighlighter.jsx``、``@/lib/virtualUrl.js``、``@/features/story/media/StoryMediaDeck.jsx``、``@/features/story/media/StoryVideo.jsx``、``@/features/story/media/StoryMediaEditor.jsx``、``@/features/story/media/storyMediaLayout.js``、``@/features/story/media/storyMediaLifecycle.js``。

顶层函数、组件与 Hook
--------------------------------------------------------------------------------

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:1378:37530:FUNCTION

.. js:function:: StoryReader({ story, open, onClose, onChangePart, onUpdatePartMedia, onSpeakPart, onStopSpeech, speechState, su…)

   渲染 ``StoryReader`` React 组件，并协调该界面的状态、事件和子组件。

   **性质**：同步函数；导出 API；源码第 ``30``—``802`` 行。

   **参数**

   ``{ story, open, onClose, onChangePart, onUpdatePartMedia, onSpeakPart, onStopSpeech, speechState, su…``
      调用方传入的 ``story, open, onClose, onChangePart, onUpdatePartMedia, onSpeakPart, onStopSpeech, speechState, su…`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

   **返回值**

   根据执行分支返回结果；代表性返回表达式为 ``null``、``( <div className="fixed inset-0 z-[120000] flex flex-col bg-[#fffaf0] text-gray-900"> <StoryMediaEditor target={mediaEditor} onClose={() => setMediaEditor(null)} onSave={onUpdateP…``。

   **副作用**

   * 注册事件、DOM 或运行时订阅。
   * 读取或修改浏览器持久化状态。
   * 读取或修改浏览器全局对象、页面或历史状态。

   **主要协作调用**：``useState``、``useLocalSetting``、``Number.isFinite``、``Number``、``Math.max``、``Math.min``、``useRef``、``useCallback``、``useMemo``、``parts.findIndex``、``resolveResourceUrl``、``Boolean``。

   **内部回调数量**：40。这些回调会在本页“局部函数与匿名回调”中逐项列出。

局部函数与匿名回调
--------------------------------------------------------------------------------

这些函数没有稳定的模块级导出名称，但仍会影响组件生命周期、事件处理和状态更新，因此逐项记录。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:1934:1982:FUNCTION

.. rubric:: ``useState callback @ 48``

.. code-block:: javascript

   useState callback @ 48()

封装 ``State`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``48``—``48`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 读取或修改浏览器持久化状态。

**主要协作调用**：``localStorage.getItem``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:2686:2756:FUNCTION

.. rubric:: ``useState callback @ 59``

.. code-block:: javascript

   useState callback @ 59()

封装 ``State`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``59``—``60`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 读取或修改浏览器全局对象、页面或历史状态。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:3104:3306:FUNCTION

.. rubric:: ``useCallback callback @ 70``

.. code-block:: javascript

   useCallback callback @ 70(video)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``70``—``74`` 行；所属函数 ``StoryReader``。

**参数**

``video``
   调用方传入的 ``video`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:3656:3727:FUNCTION

.. rubric:: ``useMemo callback @ 83``

.. code-block:: javascript

   useMemo callback @ 83()

封装 ``Memo`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``83``—``83`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``[...(story?.parts || [])].sort``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:3693:3726:FUNCTION

.. rubric:: ``[...(story?.parts || [])].sort callback @ 83``

.. code-block:: javascript

   [...(story?.parts || [])].sort callback @ 83(a, b)

作为 ``[...(story?.parts || [])].sort callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``83``—``83`` 行；所属函数 ``useMemo callback @ 83``。

**参数**

``a``
   调用方传入的 ``a`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``b``
   调用方传入的 ``b`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:3814:3850:FUNCTION

.. rubric:: ``parts.findIndex callback @ 87``

.. code-block:: javascript

   parts.findIndex callback @ 87(part)

实现 ``parts.findIndex`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``87``—``87`` 行；所属函数 ``StoryReader``。

**参数**

``part``
   调用方传入的 ``part`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:4733:5056:FUNCTION

.. rubric:: ``useEffect callback @ 103``

.. code-block:: javascript

   useEffect callback @ 103()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``103``—``110`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => { // Strict Mode replays effects while the current viewport is still mounted. if (!viewport.isConnected) releaseStoryMedia(viewport.querySelectorAll('video, audio, img')); }``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:4837:5049:FUNCTION

.. rubric:: ``returned callback @ 106``

.. code-block:: javascript

   returned callback @ 106()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``106``—``109`` 行；所属函数 ``useEffect callback @ 103``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``releaseStoryMedia``、``viewport.querySelectorAll``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:5091:5367:FUNCTION

.. rubric:: ``useEffect callback @ 112``

.. code-block:: javascript

   useEffect callback @ 112()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``112``—``117`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => window.removeEventListener('resize', handleResize)``。

**副作用**

* 注册事件、DOM 或运行时订阅。
* 读取或修改浏览器全局对象、页面或历史状态。

**主要协作调用**：``window.addEventListener``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:5188:5230:FUNCTION

.. rubric:: ``handleResize``

.. code-block:: javascript

   handleResize()

处理 ``Resize`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``114``—``114`` 行；所属函数 ``useEffect callback @ 112``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 读取或修改浏览器全局对象、页面或历史状态。

**主要协作调用**：``setViewportWidth``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:5303:5360:FUNCTION

.. rubric:: ``returned callback @ 116``

.. code-block:: javascript

   returned callback @ 116()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``116``—``116`` 行；所属函数 ``useEffect callback @ 112``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 读取或修改浏览器全局对象、页面或历史状态。

**主要协作调用**：``window.removeEventListener``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:5410:5708:FUNCTION

.. rubric:: ``useCallback callback @ 119``

.. code-block:: javascript

   useCallback callback @ 119(reset)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``119``—``128`` 行；所属函数 ``StoryReader``。

**参数**

``reset`` （默认值 ``false``）
   调用方传入的 ``reset`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``video.pause``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:5755:6311:FUNCTION

.. rubric:: ``useCallback callback @ 130``

.. code-block:: javascript

   useCallback callback @ 130(nextSequence)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``130``—``141`` 行；所属函数 ``StoryReader``。

**参数**

``nextSequence``
   调用方传入的 ``nextSequence`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``onStopSpeech``、``releaseStoryMedia``、``viewport.querySelectorAll``、``setSequence``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:6345:7903:FUNCTION

.. rubric:: ``useEffect callback @ 143``

.. code-block:: javascript

   useEffect callback @ 143()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``143``—``179`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**副作用**

* 读取或修改浏览器持久化状态。

**主要协作调用**：``onStopSpeech``、``setSettingsOpen``、``setPartPickerOpen``、``setMediaEditor``、``setAutoPlayActive``、``setAutoPlayStage``、``pauseVideo``、``Number``、``localStorage.getItem``、``setWaitingForNext``、``setVideoPlaybackError``、``setSuppressedVideoAutoplayKey``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:7827:7860:FUNCTION

.. rubric:: ``parts.some callback @ 178``

.. code-block:: javascript

   parts.some callback @ 178(item)

作为 ``parts.some callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``178``—``178`` 行；所属函数 ``useEffect callback @ 143``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:8010:8551:FUNCTION

.. rubric:: ``useCallback callback @ 181``

.. code-block:: javascript

   useCallback callback @ 181()

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``181``—``195`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setAutoPlayActive``、``setAutoPlayStage``、``setWaitingForNext``、``setVideoDone``、``setSpeechDone``、``setSuppressedVideoAutoplayKey``、``onStopSpeech``、``pauseVideo``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:8619:9088:FUNCTION

.. rubric:: ``useCallback callback @ 197``

.. code-block:: javascript

   useCallback callback @ 197()

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``197``—``208`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setAutoPlayActive``、``setAutoPlayStage``、``pauseVideo``、``releaseStoryMedia``、``viewport.querySelectorAll``、``onClose``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:9129:9783:FUNCTION

.. rubric:: ``useEffect callback @ 210``

.. code-block:: javascript

   useEffect callback @ 210()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``210``—``228`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => window.removeEventListener('keydown', handleKeyDown)``。

**副作用**

* 注册事件、DOM 或运行时订阅。
* 读取或修改浏览器全局对象、页面或历史状态。

**主要协作调用**：``window.addEventListener``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:9203:9642:FUNCTION

.. rubric:: ``handleKeyDown``

.. code-block:: javascript

   handleKeyDown(event)

处理 ``Key Down`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``212``—``225`` 行；所属函数 ``useEffect callback @ 210``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``event.preventDefault``、``setPartPickerOpen``、``setSettingsOpen``、``closeReader``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:9717:9776:FUNCTION

.. rubric:: ``returned callback @ 227``

.. code-block:: javascript

   returned callback @ 227()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``227``—``227`` 行；所属函数 ``useEffect callback @ 210``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 读取或修改浏览器全局对象、页面或历史状态。

**主要协作调用**：``window.removeEventListener``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:9865:9894:FUNCTION

.. rubric:: ``useEffect callback @ 230``

.. code-block:: javascript

   useEffect callback @ 230()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``230``—``230`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:9870:9894:FUNCTION

.. rubric:: ``anonymous callback @ 230``

.. code-block:: javascript

   anonymous callback @ 230()

实现 ``anonymous`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``230``—``230`` 行；所属函数 ``useEffect callback @ 230``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``pauseVideo``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:9926:10127:FUNCTION

.. rubric:: ``useEffect callback @ 232``

.. code-block:: javascript

   useEffect callback @ 232()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``232``—``236`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**副作用**

* 读取或修改浏览器持久化状态。

**主要协作调用**：``localStorage.setItem``、``String``、``onChangePart``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:10226:11642:FUNCTION

.. rubric:: ``useCallback callback @ 239``

.. code-block:: javascript

   async useCallback callback @ 239({ reset = true, playbackKey = '' })

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：异步局部函数；源码第 ``239``—``270`` 行；所属函数 ``StoryReader``。

**参数**

``{ reset = true, playbackKey = '' }`` （默认值 ``{}``）
   调用方传入的 ``reset = true, playbackKey = ''`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``false``、``videoRef.current === video && renderedPartKeyRef.current === targetPartKey``。

**主要协作调用**：``setVideoDone``、``video.pause``、``setVideoPlaybackError``、``video.play``、``console.warn``、``t``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:11881:12206:FUNCTION

.. rubric:: ``useEffect callback @ 276``

.. code-block:: javascript

   useEffect callback @ 276()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``276``—``283`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => window.clearTimeout(timer)``。

**副作用**

* 读取或修改浏览器全局对象、页面或历史状态。

**主要协作调用**：``window.setTimeout``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:12077:12146:FUNCTION

.. rubric:: ``window.setTimeout callback @ 279``

.. code-block:: javascript

   window.setTimeout callback @ 279()

实现 ``window.setTimeout`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``279``—``281`` 行；所属函数 ``useEffect callback @ 276``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``playCurrentVideo``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:12166:12199:FUNCTION

.. rubric:: ``returned callback @ 282``

.. code-block:: javascript

   returned callback @ 282()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``282``—``282`` 行；所属函数 ``useEffect callback @ 276``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 读取或修改浏览器全局对象、页面或历史状态。

**主要协作调用**：``window.clearTimeout``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:12354:12941:FUNCTION

.. rubric:: ``useCallback callback @ 286``

.. code-block:: javascript

   useCallback callback @ 286(playbackKey)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``286``—``299`` 行；所属函数 ``StoryReader``。

**参数**

``playbackKey``
   调用方传入的 ``playbackKey`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``parts.findIndex``、``setWaitingForNext``、``setAutoPlayStage``、``changeSequence``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:12520:12608:FUNCTION

.. rubric:: ``parts.findIndex callback @ 289``

.. code-block:: javascript

   parts.findIndex callback @ 289(item)

实现 ``parts.findIndex`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``289``—``289`` 行；所属函数 ``useCallback callback @ 286``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:13055:13626:FUNCTION

.. rubric:: ``useCallback callback @ 304``

.. code-block:: javascript

   useCallback callback @ 304(playbackKey, targetPart)

封装 ``Callback`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``304``—``314`` 行；所属函数 ``StoryReader``。

**参数**

``playbackKey``
   调用方传入的 ``playbackKey`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``targetPart``
   调用方传入的 ``targetPart`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``Boolean``、``onSpeakPart``、``setSpeechDone``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:13921:15247:FUNCTION

.. rubric:: ``useEffect callback @ 321``

.. code-block:: javascript

   useEffect callback @ 321()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``321``—``354`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``、``() => window.clearTimeout(timer)``。

**副作用**

* 读取或修改浏览器全局对象、页面或历史状态。

**主要协作调用**：``setSuppressedVideoAutoplayKey``、``setWaitingForNext``、``setVideoDone``、``setSpeechDone``、``setVideoPlaybackError``、``onStopSpeech``、``pauseVideo``、``window.setTimeout``。

**内部回调数量**：2。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:14480:15185:FUNCTION

.. rubric:: ``window.setTimeout callback @ 336``

.. code-block:: javascript

   window.setTimeout callback @ 336()

实现 ``window.setTimeout`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``336``—``351`` 行；所属函数 ``useEffect callback @ 321``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``setAutoPlayStage``、``playCurrentVideo``、``startNarration``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:15207:15240:FUNCTION

.. rubric:: ``returned callback @ 353``

.. code-block:: javascript

   returned callback @ 353()

实现 ``returned`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``353``—``353`` 行；所属函数 ``useEffect callback @ 321``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 读取或修改浏览器全局对象、页面或历史状态。

**主要协作调用**：``window.clearTimeout``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:15465:16239:FUNCTION

.. rubric:: ``useEffect callback @ 366``

.. code-block:: javascript

   useEffect callback @ 366()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``366``—``386`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``setSpeechDone``、``['loading', 'playing', 'paused'].includes``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:16352:17001:FUNCTION

.. rubric:: ``useEffect callback @ 388``

.. code-block:: javascript

   useEffect callback @ 388()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``388``—``405`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``advanceAutoPlay``、``setAutoPlayStage``、``playCurrentVideo``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:17240:17909:FUNCTION

.. rubric:: ``useEffect callback @ 418``

.. code-block:: javascript

   useEffect callback @ 418()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``418``—``436`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``setAutoPlayStage``、``setSpeechDone``、``startNarration``、``advanceAutoPlay``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:18031:18292:FUNCTION

.. rubric:: ``useEffect callback @ 438``

.. code-block:: javascript

   useEffect callback @ 438()

封装 ``Effect`` 的 React 状态、订阅与生命周期。

**性质**：同步局部函数；源码第 ``438``—``444`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``parts.find``、``setWaitingForNext``、``changeSequence``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:18145:18184:FUNCTION

.. rubric:: ``parts.find callback @ 440``

.. code-block:: javascript

   parts.find callback @ 440(item)

作为 ``parts.find callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``440``—``440`` 行；所属函数 ``useEffect callback @ 438``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:18811:19090:FUNCTION

.. rubric:: ``setPart``

.. code-block:: javascript

   setPart(next)

设置与 ``Part`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``454``—``462`` 行；所属函数 ``StoryReader``。

**参数**

``next``
   调用方传入的 ``next`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``setPartPickerOpen``、``setMediaEditor``、``setWaitingForNext``、``setSuppressedVideoAutoplayKey``、``changeSequence``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:19114:19252:FUNCTION

.. rubric:: ``editMedia``

.. code-block:: javascript

   editMedia(type)

实现 ``editMedia`` 对应的前端处理。

**性质**：同步局部函数；源码第 ``464``—``468`` 行；所属函数 ``StoryReader``。

**参数**

``type``
   调用方传入的 ``type`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``stopAutoPlay``、``setSettingsOpen``、``setMediaEditor``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:19280:19397:FUNCTION

.. rubric:: ``startAutoPlay``

.. code-block:: javascript

   startAutoPlay()

启动与 ``Auto Play`` 相关的数据或状态。

**性质**：同步局部函数；源码第 ``470``—``474`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``setSuppressedVideoAutoplayKey``、``setAutoPlayActive``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:19428:20465:FUNCTION

.. rubric:: ``handleVideoEnded``

.. code-block:: javascript

   handleVideoEnded(event)

处理 ``Video Ended`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``476``—``498`` 行；所属函数 ``StoryReader``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``playCurrentVideo``、``setVideoDone``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:20499:20862:FUNCTION

.. rubric:: ``handleVideoMetadata``

.. code-block:: javascript

   handleVideoMetadata(event)

处理 ``Video Metadata`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``500``—``508`` 行；所属函数 ``StoryReader``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

根据执行分支返回结果；代表性返回表达式为 ``undefined``。

**主要协作调用**：``Number``、``setVideoMetadata``、``video.getAttribute``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:23523:24231:FUNCTION

.. rubric:: ``additionalImages.map callback @ 567``

.. code-block:: javascript

   additionalImages.map callback @ 567(image, index)

作为 ``additionalImages.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``567``—``579`` 行；所属函数 ``StoryReader``。

**参数**

``image``
   调用方传入的 ``image`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

``index``
   调用方传入的 ``index`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``resolveResourceUrl``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:24503:24529:FUNCTION

.. rubric:: ``onClose callback @ 589``

.. code-block:: javascript

   onClose callback @ 589()

处理 ``Close`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``589``—``589`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setMediaEditor``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:27197:27221:FUNCTION

.. rubric:: ``onClick callback @ 632``

.. code-block:: javascript

   onClick callback @ 632()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``632``—``632`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``editMedia``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:27424:27448:FUNCTION

.. rubric:: ``onClick callback @ 635``

.. code-block:: javascript

   onClick callback @ 635()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``635``—``635`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``editMedia``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:27879:28571:FUNCTION

.. rubric:: ``Object.keys(FONT_SCALES).map callback @ 642``

.. code-block:: javascript

   Object.keys(FONT_SCALES).map callback @ 642(key)

作为 ``Object.keys(FONT_SCALES).map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``642``—``653`` 行；所属函数 ``StoryReader``。

**参数**

``key``
   调用方传入的 ``key`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 读取或修改浏览器持久化状态。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:28033:28224:FUNCTION

.. rubric:: ``onClick callback @ 645``

.. code-block:: javascript

   onClick callback @ 645()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``645``—``648`` 行；所属函数 ``Object.keys(FONT_SCALES).map callback @ 642``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**副作用**

* 读取或修改浏览器持久化状态。

**主要协作调用**：``setFontKey``、``localStorage.setItem``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:29414:29454:FUNCTION

.. rubric:: ``onValueChange callback @ 666``

.. code-block:: javascript

   onValueChange callback @ 666([value])

处理 ``Value Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``666``—``666`` 行；所属函数 ``StoryReader``。

**参数**

``[value]``
   待读取、转换或校验的值。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setVideoVolume``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:30476:30520:FUNCTION

.. rubric:: ``onChange callback @ 683``

.. code-block:: javascript

   onChange callback @ 683(e)

处理 ``Change`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``683``—``683`` 行；所属函数 ``StoryReader``。

**参数**

``e``
   调用方传入的 ``e`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``onSubtitlesToggle``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:33888:33923:FUNCTION

.. rubric:: ``onClick callback @ 742``

.. code-block:: javascript

   onClick callback @ 742()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``742``—``742`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setPart``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:35323:35666:FUNCTION

.. rubric:: ``onOpenAutoFocus callback @ 767``

.. code-block:: javascript

   onOpenAutoFocus callback @ 767(event)

处理 ``Open Auto Focus`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``767``—``772`` 行；所属函数 ``StoryReader``。

**参数**

``event``
   语义事件名或 EventEnvelope。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``event.preventDefault``、``partPickerRef.current?.querySelector``、``current?.focus``、``current?.scrollIntoView``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:36006:37041:FUNCTION

.. rubric:: ``parts.map callback @ 776``

.. code-block:: javascript

   parts.map callback @ 776(item)

作为 ``parts.map callback`` 集合回调，对当前元素执行映射、筛选、排序或归并。

**性质**：同步局部函数；源码第 ``776``—``787`` 行；所属函数 ``StoryReader``。

**参数**

``item``
   调用方传入的 ``item`` 参数；具体结构由调用位置和 TypeScript/JSDoc 约束。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``String``。

**内部回调数量**：1。这些回调也会在本页逐项说明。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:36388:36407:FUNCTION

.. rubric:: ``onClick callback @ 782``

.. code-block:: javascript

   onClick callback @ 782()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``782``—``782`` 行；所属函数 ``parts.map callback @ 776``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setPart``。

.. CWM-AST-FUNCTION src/features/story/StoryReader.jsx:37231:37266:FUNCTION

.. rubric:: ``onClick callback @ 793``

.. code-block:: javascript

   onClick callback @ 793()

处理 ``Click`` 用户交互或运行时事件。

**性质**：同步局部函数；源码第 ``793``—``793`` 行；所属函数 ``StoryReader``。

**参数**

无。

**返回值**

无显式 return；普通函数完成时返回 ``undefined``，React 组件可能通过隐式 JSX 分支返回。

**主要协作调用**：``setPart``。
