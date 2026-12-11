新版 Execution Mode / Execution UI
================================================================================

**Execution Mode** 是当前
``ExecutionRuntime`` 的显式工作区：主聊天负责交流与轻量执行轨迹，右侧 Execution Window 负责完整 Tool Calling、
Plan、执行日志、恢复与停止控制。

继续执行复用原助手消息，消息工具栏根据当前会话、消息 ID 对应的服务端执行状态进入只读。
恢复、运行、模型暂停与正在停止期间均隐藏编辑、删除、分支切换和重新生成等操作；
关闭执行窗口或收到旧的 ``readonly=false`` 历史快照不会解除。执行进入终态后，
按消息原有权限恢复操作，显式只读仍然保留。状态订阅只投影布尔值，更新工具栏不会替换正文或媒体。

正文工作过程
--------------------------------------------------------------------------------

``remarkWorkProcess`` 把正文里相邻的思考和轻量工具状态投影为一个 ``WorkProcessGroup``。
执行中的入口默认展开，显示当前动作、操作数量和有依据的经过时间，下方按原始顺序查看分析记录和逐次工具入口。
过程成功完成后，以约 200ms 的高度和透明度过渡自动收起；历史已完成过程初始收起，不闪现明细。
单个工具结束不代表整轮完成，失败、停止、暂停及中断不会触发自动收起。用户手动收起或展开后，
后续流式更新与终态快照保留该选择，完成后也能再次展开。分析正文仍按需展开，以纯文本显示，
不在每次推理 delta 中解析整段 Markdown。

收起时先将明细设为 ``inert`` 与 ``aria-hidden``，CSS 过渡结束后再卸载明细，回收其实时订阅。
后台标签页没有过渡结束事件时由短定时器清理；动画中重新展开会取消清理，不会误卸载已重新显示的内容。
减少动态效果的系统偏好使用无过渡样式。动画只影响过程明细，不移动正文、媒体、用户补充或等待提示。

不同工具可以在同一分组；正文、图片、视频、产物、审批及已经收到的未知组件仍是独立边界。
不同 conversation/run/execution 不合并；历史只读快照和执行窗口继续使用其原有展示。
用户补充及服务端 guidance 等待提示始终在折叠区外可见，失败和停止数量也不能隐藏。

已接收的用户补充、自动化补充及组件响应同时是过程分组边界：其锚点结束前一组，
服务端立即建立新的 continuation 入口，即使模型尚未输出分析或正文，也在补充下方显示后续执行。
连续多次补充保留各自的锚点和先后顺序；实时更新与重新加载使用相同投影。
承载补充的旧 continuation 不作为空提示清理，协作智能体通信仍仅显示在执行窗口。
分组签名只在可见补充边界变化时重算，普通进度变化不会重新挂载正文中的媒体。

同一个外层工具调用可以收到多次 prepare 通知，例如一个工具脚本中的多个子调用。
这些通知只更新原状态节点及其元数据，不重新插入同一 ``statusId`` 的正文引用或重置开始时间。
前端对旧消息里重复的 execution/run/status 引用只显示文档顺序中的第一处，保留其他宿主为空占位，
因此同一补充不会随着重复过程再次出现；真实不同 ID 的补充和不同运行仍分别展示。
该去重不改写保存的消息、普通正文、媒体或历史只读卡片。

用户每次添加新的待发补充都可以再次打断等待。打断唤回模型，不表示原工具失败、取消或重新执行。
``execution_wait_operation(operation_id)`` 默认持续等待原操作完成及其结果发布，等待本身仍可再次打断。
可选 ``timeout_seconds`` 仅限制本次等待；``waitInterrupted`` 和 ``waitTimedOut`` 均不是原操作的终态。

尚未收到 replacement 值的占位与空值一样不显示内容，因此不打断分组。例如工具开始时先写入
``tool-result-*`` 引用，但 backend-only 结果不一定发出前端空帧；不能等刷新补齐空值后才折叠。
占位保留原位置且不设置隐藏标记，后续若收到正文、产物、上下文标记或交互内容，分组拓扑会立即重算，
在原位置显示新内容并拆分过程；不需要等待终态快照，也不能吞掉迟到结果。

每个分组从第一张卡片起就使用稳定宿主和展开键，后续原始宿主保留为空占位，不移动或重新挂载
后面的媒体。结束仅更新状态，不能用替换整段组件树实现收束。思考片段完成、工具完成和整轮完成
分别处理；尾随过程在模型继续输出期间不能过早显示成功。迟到的 continuation 清理不能留下陈旧转圈。

公开思考 replacement 可携带 ``{frontend, workProcess}``，流式批处理只向其文本字段追加 delta。
刷新保留展示身份和时间，签名、原始 reasoning 和 Provider 加密状态不下发至该组件，也不从 UI 回构模型请求。
更新边界由分组拓扑决定，普通思考或工具进度变化不会重跑整个消息的 Markdown 语法树。

Execution Window
--------------------------------------------------------------------------------

内部组件仍复用 ``FloatingDockWindow``，桌面端支持自由拖动、Resize、右侧停靠；停靠后 ChatPage 为窗口真实让出
布局空间。Dock/窗口几何只保存在浏览器 localStorage。

Execution Window 展示：

* Execution Mode 标题与目标；
* Execution Plan；
* 单一“执行时间线”，按后端顺序混排 Execution Mode 期间的可见 Tool 调用、Runtime/Model 状态
  和 ``source=user_guidance`` 用户补充；工具行可展开查看完整 ``Tool Calling`` Card；
* Stop / Continue Execution。

窗口本身没有第二个 guidance 输入框；追加要求仍从正常 ChatBox 发送。

同一个 ``toolCallId`` 已拥有专用工具行时，不额外显示该工具的泛化日志行。用户补充仍以
``source=user_guidance`` 区分，并保留其接收状态。

执行时间线的增量读取
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

客户端通过主 WebSocket 的查询参数 ``executionTimeline=1``、消息 HTTP 请求以及
``conversation.messages.loaded`` 的 ``executionTimeline`` 字段选择轻量投影。服务端继续提供计划、
执行状态和正文锚点所需数据；可分页的快照以 ``timelineVersion: 1`` 标识，``timelineRevision``
用于通知已打开的时间线补取变化。未声明版本的快照沿用原有内嵌活动和工具卡，旧客户端不改变读取方式。

``GET /chat/executions/{executionId}/timeline`` 还需要传 ``conversationId`` 和 ``messageId``；
读取限定在当前用户有权访问的执行及其宿主消息。打开窗口时最多读取最新 24 条；关闭窗口或离开宿主消息
时取消在途读取。以下位置参数互斥：

* ``before=previousCursor``：点击“加载更早记录”时向前分页，保留滚动位置；
* ``after=syncCursor``：执行版本变化或 WebSocket 重连后补取新增、更新和删除记录；
  ``hasMoreChanges`` 为真时继续使用返回的新游标；
* ``aroundActivityId``、``aroundToolCallId`` 或 ``aroundStatusId``：从正文跳转到历史过程时直接
  读取目标附近的窗口，无需逐页读到目标。可用“回到最新”恢复尾部视图。

游标是服务端返回的值，前端按执行作用域原样回传；行按稳定 ID 和版本合并。工具从精简实时状态移出时，
窗口保留已显示的卡片，等分页记录接管或服务端明确撤回。实时工具卡按开始时间和分页记录一起排序；
时间相同时按稳定 ID 排序，正式记录接管时保留卡片位置。这个显示顺序不改变历史分页游标。
已加载的范围内，迟到记录按原顺序插入。
游标失效时只读该执行的最新页，失败后可就地重试，已载的聊天正文不受影响。

工具明细完整时直接复用已到达的实时内容。若只有行内锚点或正文片段，展开卡片时使用同一执行作用域的
``GET /chat/executions/{executionId}/tool-detail`` 加 ``toolCallId`` 补取公开展示内容。
旧执行记录也能由服务端从已有消息历史投影为分页结果。

协作消息
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

``source=agent_message`` 是独立的资料来源，来自当前协作树的持久 SQL 收件箱。
``AgentMessageRecord`` 在执行窗口显示发送者、接收者、内容和投递状态，正文不新增通信卡片。
排队、已接收、用户暂停和自动唤醒上限分开显示；刷新由后端重新投影回执。
普通用户补充继续保留编辑、重写、删除入口，协作资料不得进入这些控件或成为用户补充气泡。

消息不会中断正在输出的模型或工具；在安全边界由后端消费。等待子智能体收到消息可提前返回，
但不代表子智能体完成，前端不能据此结束其工具卡或重置结果槽。
简单助手与 Skills fork 使用独立 Agent Session，共用生成、权限、通信和等待机制。

窗口标题栏提供“自动置底”按钮。默认开启，并随着流式 Tool Card/日志高度变化自动跟随最新内容；用户主动向上
滚动会暂停自动跟随，只有点击按钮才重新启用并立即滚到底部。该状态完全是浏览器 UI 偏好，不进入后端。

窗口与消息链绑定
--------------------------------------------------------------------------------

Execution Window 绑定 Execution snapshot 中的 Assistant ``messageId``。``ExecutionHost`` 同时接收当前
ChatPage ``messagesOrder``；只要 owner message 不再属于当前 active branch，窗口立即关闭。

因此 branch switch、Regenerate/Retry、Edit/Fork 产生的新活动路径、删除旧消息或切换 Conversation 都不会让旧执行窗口
悬浮在错误的消息链上。

Execution Mode Tool Calling Surface
--------------------------------------------------------------------------------

后端先读取 Tool metadata 的 ``execution.surface``，再计算当前有效 Card Surface。普通对话中仍遵守
``inline / execution_window / both / hidden`` 配置；但 **Execution Mode active 后，所有非 hidden Tool Call 都统一使用
``execution_window``**，即使该工具本身 ``promote=false``。触发 Execution Mode 的 promoted Tool 自己也直接进入 Execution
Window，不会先在正文完整展示后再搬移。

``hidden``
   Execution 控制工具等内部 Tool 始终保持隐藏，不因为 Execution Mode active 而暴露。

这个规则只改变展示位置：普通工具不会因为进入 Execution Window 就变成 Execution admission/evidence Tool。
实时卡片复用 owner message 的 ``extraInfo.replace[replacementId]``，历史工具卡按需读取同一份
公开内容。正文保留轻量执行运行/完成状态。

Composer steering
--------------------------------------------------------------------------------

普通生成期间，用户输入仍是 browser-local Draft，不能隐式 interrupt-and-send。
只有 ``execution.state.changed`` 表明当前 Execution active 时，纯文本 submit 才变成
``execution.guidance.add``。附件以及结构性的 Edit/Fork 不会静默转换为 guidance。

Guidance bubble 与执行反馈
--------------------------------------------------------------------------------

用户补充首先以“正常用户消息的视觉变体”即时出现：保持右侧用户头像/气泡，但带轻量 ``执行补充`` 标识。
Optimistic projection 只负责即时可见性；服务器 snapshot 仍是状态事实来源。

后端 ``guidancePrompts[statusId]`` 决定：

* ``等待工具调用完成``；
* ``等待模型响应``；
* 模型已经继续后移除反馈。

前端把这条 authoritative feedback 投影在对应补充气泡组下方，形成“我的补充已经被执行接收并正在处理”的视觉反馈，
但不会自行推断 Tool/Model 阶段。

Tool timeline
--------------------------------------------------------------------------------

Execution Mode 中每个可见 Tool Call 都拥有独立 ``executionStatus`` 节点：running → completed / failed / cancelled。
普通非 promoted Tool 只参与这层展示状态，不改变 Completion Barrier 的 evidence 语义。旧 Tool 的状态在原位置
变成终态；新 Tool 获取新 status id，不再复用一个固定全局“正在调用工具”节点。

Execution Window 中的完整 Tool Calling Card 与主聊天中的轻量 status 属于同一个 ``toolCallId``。

轻量状态行使用相同的垂直内边距，避免独立行与折叠组的外边距发生不同程度的折叠。已经清空的
Markdown 工具/控制 replacement 保留稳定的外层引用位置，但内部不生成带间距的空 MarkdownBlock；
后续真实正文到达仍可显示，既有状态行和媒体组件不因清空占位而重建。

任务压缩提示由当前会话正在运行的任务通过 ``execution.state.changed`` 提供，独立于执行窗口选中项。
顶部活动区仅在 ``taskCompaction.state`` 为 ``running`` 时显示提示；压缩结束、任务停止或离开会话后移除。
其他会话或已结束运行的执行快照不会修改当前提示。压缩记录在执行时间线中更新，正文不增加状态节点。

执行结束兜底
--------------------------------------------------------------------------------

Execution Mode 的终态仍由后端生命周期控制。``executionMode.status=active`` 时，普通 Assistant ``stop`` 不会直接变成最终答复；
如果模型在没有生命周期 Tool Call 的情况下自然结束，Execution Runtime 会暂存该轮正文、注入 hidden system 控制提示，
并把下一轮转换为专用 ``execution_finish`` 提交。Provider-native 模式在该轮只暴露 ``execution_finish`` 且要求必须调用工具；文本
Tool 协议则在审批边界拒绝其他工具。前端不会渲染该 hidden 控制过程，也不会自行推断“模型说完成了”就等于完成。

``execution_finish`` 仍必须通过既有 Hard Completion Barrier。拒绝时后端恢复正常工具选择继续处理 blockers；接受后才进入
``final_response``，此时前端正常流式展示唯一的最终 Assistant 答复。如果强制提交前收到新的用户 guidance，guidance
优先并撤销该次完成提交。

Execution inline 终态同时采用双端防护：后端的 ``continuationStatusId`` 只表示可清空的尾随节点，不再覆盖
``currentStatusId``；``final_response`` 真正结束后，Runtime 才在 Assistant 正文尾部追加一张新的 terminal
``executionStatus``，因此 ``执行完成`` 只拥有一个终态位置。前端把空 replacement 视为删除，不再把空字符串解析为
``{}``；只有明确 ``status=completed`` / ``inlineState=completed`` 的终态快照才会使用默认文案 ``执行完成``。
未知或不完整 payload 不渲染，也不会以 Check 图标兜底。

Stop / Resume
--------------------------------------------------------------------------------

Stop 是 cooperative server operation。前端先看到 server-authoritative ``cancelling``，Worker 真正退出 Agent/Tool、
完成持久化和 Stream cleanup 后才进入 terminal ``cancelled``。

Recoverable Execution 可以通过 ``execution.resume`` 创建新的实际 Run 继续同一 checkpoint；不会恢复旧 Worker。

Tool Call Repair Card
--------------------------------------------------------------------------------

当 Native Tool Calling 使用 ``tool_call_edit`` 修复并重放上一条调用时，后端仍保存原始 Provider helper history，
但会按真实目标 Tool 的 Execution Surface 投影同一张 Tool Calling Card。普通对话中保持目标 Tool 原 surface；
Execution Mode active 后所有非 hidden Repair 目标同样进入 Execution Window。Card 内容中的 ``[TOOL_CALL_REPAIR]`` 是内部标记，
``StatusWidget`` 会移除它并把生命周期标题显示为
``Tool Call Repair`` / ``Tool Call Repair Finished`` / ``Tool Call Repair Failed``，不会把标记泄露给用户。


V57 增加了 Tool Call Repair 的乱序保护：Execution Window 收到 ``toolCallRepair=true`` 的 Tool Card 后，
即使对应 ``message.replacement`` 尚未同步，也会立即显示 ``Tool Call Repair`` 状态卡；终态分别为
``Tool Call Repair Finished`` / ``Tool Call Repair Failed``。replacement 到达后自动改用完整既有 CardBlock，
不会生成第二份 Tool Call 数据。


Tool Calling 自动收缩
--------------------------------------------------------------------------------

界面设置提供两个彼此独立的 browser-local 开关：

* ``正文区域自动收起已完成的工具调用``：默认开启；
* ``执行窗口自动收起已完成的工具调用``：默认关闭。

只有成功完成的 Tool Calling Card 会参与自动收缩。running、failed、cancelled、waiting approval 等需要关注的
状态保持展开；用户对某张卡片的手动展开/收起拥有最高优先级。正文和 Execution Window 使用独立 expansion key，避免
同一 replacement 在不同 surface 之间互相改变展开状态。

连续 Tool Call 与状态文案（V64）
--------------------------------------------------------------------------------

Execution Window 的 Tool Card 标题优先使用后端 Registry ``displayNames``，只有缺失时才显示内部 ``toolNames``。
后端以具体 ``toolCallId`` 保存每次调用状态；Native 调用若在 ``prepare`` 前 abort，provisional Card 会立即标记
``failed``，后续 Repair/下一次调用使用新的独立 timeline item，不会继承旧的 running 状态。

promoted Execution Tool 继续使用工具声明的具体运行文案；仅因为 Execution Mode 已 active 而被搬入窗口的普通 Tool
使用 ``<工具显示名> · 执行中/已完成/失败/已取消``。这项规则只改变展示，不改变工具的 ``promote`` 或 evidence。

自动化投递与普通聊天
--------------------------------------------------------------------------------

后端调度器区分当前执行与普通聊天：执行模式接收 ``source=automation`` 的安全补充，
普通聊天空闲时添加新消息并启动一轮，正在回复时按规则排队或跳过。界面不把自动输入加入
用户待发队列、不开放撤回/重写按钮，也不堆叠正文补充气泡；执行窗口沿用后端提供的
``widgetTitle`` 和接收状态。自动输入不是系统消息，不能扩大工具权限或重置结果槽。
