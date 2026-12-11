Chat Surface 模块
================================================================================

.. js:module:: src/features/chat/ChatPage
   :no-index:

``ChatPage`` 当前负责 Conversation 加载、消息树、流式 Event、编辑/重生成、摘要、Context、Story、
Workspace 和语音装配，是后续拆分的重要边界。

关键子目录
--------------------------------------------------------------------------------

``page/components``
   Header、加载页、Runtime Inspector、模型预览和导航。

``page/hooks``
   Speech、Window Mode、Upload 等复杂生命周期。

``page/utils``
   消息摘要、网络合并和纯函数。

``ui``
   ChatBox、Message、ToolButtons 和输入交互。

新增代码规则
--------------------------------------------------------------------------------

* 纯数据合并进入 utils；
* 生命周期进入 Hook；
* 视觉组件进入 components；
* 协议逻辑留 Runtime；
* 新领域能力不要继续增加 ChatPage 顶层 state/effect。

完整函数和内部回调见 :doc:`../api/javascript/features/chat/ChatPage` 及
:doc:`../api/javascript/features/index`。


模型与思考选项
--------------------------------------------------------------------------------

ChatBox/ChatPage 不根据 Provider 名称推导思考能力。模型列表和 Conversation ``options`` 都由后端返回
Capability-aware Schema：工具调用思考续传、跨用户 Turn 历史思考回传以及“软思维自动关闭执行规划思考”
分别拥有独立的 ``disabled``/``tips`` 状态。切换模型后应以服务端返回的当前模型 options 为准。

Thinking 卡片仍是可见展示层；跨 Turn reasoning 的精确持久化与 Provider 序列化属于后端职责，前端不得从
Thinking 卡文本重新构造 ``reasoning_content``。

首轮已启用思考的请求在等待首包时显示“分析中”提示，即使正文和工具尚未出现。
分析正文默认展开并实时更新；没有公开文本时明确显示等待或未提供说明。
用户未手动调整时，分析结束平滑收起并合入后续工作过程；组内新分析同样默认展开，手动选择保持优先。
分析与后续工具沿用同一工作过程分组，完成后显示“分析完成”；不将后端、加密续接或占位文案作为分析正文。

会话加载与历史分页
--------------------------------------------------------------------------------

进入已有会话时，并行请求最新的消息页、会话元数据和模型列表；第一批正文返回后立即展示，发送、模型和
会话设置等控件等待自身所需的数据。消息、会话和模型读取不以 30 秒为失败条件；切换会话或后端时取消
尚未完成的读取。真实请求失败后按模块重试，已经可见的正文保持原位。

``GET /chat/messages`` 默认取最新 20 条；向上读取使用 ``prevId``。切换到活动分支上的历史节点时传
``nextId``、``bounded=true``、``limit=20``，读取从锚点起的一页（含锚点）；``haveMoreAfter`` 表示
仍有后续消息。点击“加载后续消息”才以最后一条可见消息作为 ``afterId`` 读取下一页。主动定位某条
消息时，``POST /chat/messages/batch`` 使用 ``aroundMessageId`` 取得附近窗口。

已经显示到最新页时，机器人追加或重连可用 ``afterId`` 串行补齐新增页；停留在选定的历史窗口时不会
自动拉完该窗口之后的历史。同一批在途追加合并处理；服务端确认锚点不再有效，或活动链与已有消息的
前缀冲突时，才重新校验并读取最新页。

消息协调与 ACK 规则
--------------------------------------------------------------------------------

聊天工具菜单与对话工具列表按后端的真实工具身份 ``ToolRef(source, toolset, name)`` 展示和计数。
不同工具共用 ``permissionKey`` 时仍须完整显示；该键只决定共享审批状态，不能作为工具行身份。
共享状态使用后端 ``permissionLabel`` 说明，调整任一行时相关工具同步；真实同工具别名才合并。
默认工具设置中的权限矩阵按业务动作归并，其数量与可调用工具数量分别解释，不更改授权语义。

消息删除等待后端返回 ``parentMessageId``、``activeChildMessageId``、``activeOrder`` 和
``treeRevision`` 后再应用。前端不能自行猜测剩余分支，尤其不能在删除首个兄弟分支时把页面截断，
而后端实际仍选择其他分支。清除已删除的已载子树，按权威活动链更新指针并补载选中分支；
后台广播树变化时所有客户端与 Inspector 重新加载。

删除中禁止重复提交和关闭确认框；请求失败保留原状态，切换会话后忽略迟到响应。
回调使用当前会话的分支读取器，不可捕获旧闭包。Inspector 时间线属于当时已发内容的历史快照；
“后端消息”才是当前活动链的即时投影，两者不能混作下一次生成的上下文。

``conversation.messages.loaded`` 发送已载入的活动链消息 ID，后端据此恢复活跃 Run 的 Redis Stream
collector。消息读取与该事件都用 ``executionTimeline=1`` 请求轻量执行投影，详见
:doc:`../architecture/execution_runtime`。前端对 ``message.content.set``、``message.content.delta``
等 Stream lane 事件按 FIFO 应用，因此无需通过业务 ACK 来保证 baseline 与 delta 的先后顺序。

``composer.status.changed`` 也是状态同步事件。``ChatBox`` 只有在 payload 明确声明 ``reply`` 时才发送
``reply_to`` 响应；普通状态广播不得产生无请求的 reply。真正需要用户选择或业务返回值的交互仍按
CWM Protocol 的 request/reply correlation 处理。

这样即使 ChatBox 因路由切换、React 重挂载等原因短暂不可用，也不会阻塞 ChatPage 的消息增量采集。

手动保存系统／助手消息以及创建消息分支采用独立的 ``saving`` 提交状态，在同步与确认期间保持
防重复提交锁和普通禁用按钮，不显示模型生成转圈。用户发送、用户编辑后生成以及显式重生成仍使用
``pending``／``running`` 生命周期；保存确认不会提前释放另一轮真实生成的状态。

模型输入模块来源
--------------------------------------------------------------------------------

V10 起“模型请求”中的每一条消息卡片都会显示：

* ``调用模块``：实际负责本次 HTTP/SDK 调用的 Client ``__module__``，例如
  ``application.llm.openai.responses.client``；
* ``消息序列化``：该条输入使用的 Message serializer 模块和类型；
* ``apiProtocol``：``chat_completions`` 或 ``responses``。

这些字段由后端 Model Call Capture 在请求开始时记录。前端只显示后端提供的真实路径，不根据 Provider
名称或 URL 推断模块来源；旧 Model Call 没有该元数据时显示“旧记录未捕获”。

Runtime Inspector 的 Responses 请求视图
--------------------------------------------------------------------------------

Runtime Inspector 不再把完整 CWM 历史称为 ``Provider Input``。模型请求页明确分成：

* ``CWM Context Projection``：完整逻辑上下文；
* ``Responses Continuation``：显示 ``Provider Linked`` / ``CWM Managed``、``previous_response_id``、
  CWM 消息数、选中的增量消息数、实际 ``input`` item 数以及回退原因；
* ``实际 Provider 请求``：Full Capture 显示脱敏后的真实 Wire Request，Standard Capture 显示从真实
  HTTP/SDK 边界捕获的安全摘要。

因此 OpenAI/Qwen 等使用 ``previous_response_id`` 时，用户可以明确看到“完整 Context Projection”和“本轮
只发送增量 input”同时成立；DeepSeek 等无状态 Responses Provider 则会明确显示 CWM Managed。

Composer Draft 生命周期
--------------------------------------------------------------------------------

V12 起 Chat Composer 的未发送内容完全属于浏览器，不进入 CWM Protocol，也不会同步到后端。实现集中在
``src/features/chat/composer/draftStore.js``。V15 起 Edit/Fork 草稿同时通过
``src/features/chat/composer/messageDraftMount.js`` 挂载到当前 Message 的 ``registerComponent`` runtime mount point；
前者负责刷新后的浏览器持久恢复，后者负责当前页面生命周期内的消息级即时恢复。两层都只存在前端，不进入后端。

每个 Conversation 分别维护以下 Draft Identity：

* ``normal``：普通未发送输入；
* ``edit:<messageId>``：某条消息的未完成编辑；
* ``fork:<messageId>``：某条消息的未完成 Fork 输入。

因此进入 Edit/Fork 前会先保存普通草稿；退出后恢复普通草稿，而不会再把历史消息正文覆盖到原输入。
同一条 Message 的 Edit 与 Fork 草稿彼此独立，切换 Conversation 或刷新后再次进入对应 Edit/Fork 时也会
恢复浏览器本地保存的内容。

Edit/Fork 指示器中的两个退出动作语义不同。每次进入 Edit/Fork 时会先捕获当时恢复出来的内容作为本次
``session baseline``：如果之前存在存档/中断草稿，它就是 baseline；第一次编辑则以服务器消息为起点。``×`` 表示
“不保存本次进入之后的修改”，会把 Message mount point 与本地 Draft Store 的工作副本回滚到该 baseline；如果进入前
没有草稿，则删除临时工作副本即可。存档按钮则保留当前两层工作副本并退出，因此这次存档会成为下一次进入同一
Message + mode 时的新 baseline。这样 ``A → 编辑为 B → 存档 → 再改为 C → ×`` 后，下一次恢复的是 B，而不是 A 或 C。
Edit/Fork Turn 被服务器正式接受后，仍会清理对应的持久 Draft 和消息挂载 Draft。

Draft 还保存当前 Role 和已经上传到服务器的附件元数据。浏览器原始 ``File``/``Blob`` 不可跨刷新安全恢复，
因此不会写入持久草稿；只有含 ``serverId``/``artifactId`` 的 JSON-safe 附件元数据会被保存。
聊天附件的百分比来自浏览器的请求字节进度。每次只替换进度变化的文件条目，使上传列表能正确比较新旧属性，
其他文件保留原引用。100% 表示字节发送完成；此时显示“正在保存”，在服务端成功返回附件信息后才将文件移入附件栏。

发送采用 commit 语义：点击发送后不会立即删除草稿。``turn.start`` 的 ``protocol.reply success`` 是本地
持久草稿的 commit 边界，只删除发送时冻结的那一个 Draft revision；``composer.clear`` 则只负责当前仍挂载的
ChatBox 可见输入清空。这样即使用户在服务器确认前切换 Conversation，已经成功发送的旧草稿也不会在回来时
复活。``composer.message.seeded`` 仅负责建立消息，不再拥有清空 Composer 的副作用。若用户在等待确认时已经
输入了下一条文本/附件，旧 Turn 的 reply/clear 都不会抹掉更新后的 Draft revision。无对话页在首条消息创建
Conversation 后会把 ``__new__`` 草稿迁移到真实 ``conversationId``；迁移时必须以已捕获的 pending commit 快照为准，
不得二次解引用可能已被协议回执清空的 ref，从而避免“无对话 → 有对话”切换期间的空引用崩溃。

本对话工具同步体验
--------------------------------------------------------------------------------

工具集和工具标签直接使用后端统一目录的显示文案。内部 ``name``、``ToolRef`` 与权限键
只作稳定身份，不拿任意工具集标识或服务标题查本地翻译表；缺少显示文案时才显示原名称。
默认工具设置与会话菜单因此使用相同名称，显示分组不新增权限继承关系。

本对话 Tool Permission 仍然以后端为最终事实来源，前端没有把它改成本地配置。工具在本窗口中不再拥有额外的
“启用/停用”开关；``allow``、``ask``、``deny`` 就是完整权限状态，其中 ``deny`` 已经表达“不允许调用”，避免
出现 Switch 与权限按钮两套语义互相重叠。

每个工具始终直接显示“允许 / 询问 / 拒绝”三态选择。普通逐项修改保存在 Dialog draft 中，最后通过
“应用到本对话”一次提交。``+`` 工具按钮和本对话工具区域在存在同步任务时显示同步状态；同一 Conversation 的
权限 mutation 通过前端队列按顺序提交，避免旧 reply 覆盖较新的本地选择。用户发送新 Turn 前仍会等待当前权限
同步队列完成，保证 UI 展示权限与该 Turn 实际使用的权限一致；同步失败时恢复服务端最后确认的 authoritative snapshot。

``ConversationToolsDialog`` 顶部以及每个工具集标题行都提供一键“全部允许 / 全部询问 / 全部拒绝”。批量操作只
处理可修改工具，并通过已有 ``tool.permissions.set`` 一次提交 patch，不逐工具忙等 RPC。工具集级批量操作只提交当前
工具集，不会顺带提交其他工具集中尚未保存的 draft；成功后该组的新权限会成为新的 server-confirmed baseline。

V42 起工具 Registry 还会提供 ``default / allowedModes / locked``。普通工具缺省 ``default=ask``；locked Tool 不渲染
三态切换按钮，而只显示“系统固定 · 允许/询问/拒绝”徽标，并从所有批量操作中排除。Execution Mode 的
``execution_mode_enter / execution_finish / execution_block`` 是后端 Runtime 控制协议，固定为 ``allow + locked``，用户无法在默认设置、
本对话窗口或快捷菜单中拒绝它们。真正的强制规则仍由后端 Approval Policy 执行。

窗口保存或执行一键权限操作期间，标题区域显示“正在同步工具权限…”，因此保持 server-authoritative 的同步设计时
不会表现为无反馈的忙等。


Execution Runtime / 新 Execution Mode 交互
--------------------------------------------------------------------------------

Execution Mode 是 ``ExecutionRuntime`` 的可见工作区，直接消费统一的执行状态。
普通非 Execution Tool 仍在正文显示 Tool Calling Card；解析为 ``execution.promote=true`` 的 Tool 会自动进入 Execution Mode，
其 Tool Calling 详情在右侧 Execution Window 展示，正文保留轻量 ``executionStatus``、用户补充气泡和 AI 正文。

模型也可以在第一个 promoted Tool 之前调用 ``execution_mode_enter`` 手动进入执行模式。完成/阻塞意图通过
``execution_finish`` / ``execution_block`` Tool Calling 表达；前端不依赖模型正文 JSON 决定执行终态。

当前后端还会兜底模型“忘记调用 ``execution_finish``”的情况：当 ``executionMode.status=active`` 的模型请求以普通正文自然结束、
却没有生命周期 Tool Call 时，Execution Runtime 不会把这段正文当成最终答复发布，而是注入 hidden completion-control
消息并发起专用 ``execution_finish`` 提交轮。Hard Completion Barrier 仍然拥有最终决定权；拒绝后恢复正常工具执行，新的用户
guidance 若在强制提交前到达则优先处理。前端不实现这套判断，只继续投影后端 authoritative snapshot。

只有 active Execution 的纯文本输入才作为 ``execution.guidance.add``；普通生成期间输入继续保留为本地 Draft，
不得隐式抢占。补充消息立即以用户消息变体显示，后端 ``guidancePrompts`` 再把“等待工具调用完成 / 等待模型响应”
投影在补充气泡组下方。

任务内自动压缩开始时，当前会话顶部显示一条“正在压缩任务上下文”，手机上显示短文案“压缩任务中”。
提示随运行状态消失，与普通上下文压缩和正文转发提示分别更新。它不会新增聊天消息。

Execution Window 绑定当前 Execution 的 Assistant ``messageId``。该消息离开当前 ``messagesOrder`` （Branch 切换、Retry/Regenerate、
Edit/Fork 新路径、删除等）时窗口自动关闭。

Execution Window 的时间线按发生顺序混排用户补充、模型/Runtime 活动与工具调用。历史工具详情在展开时读取，
正在流式更新的工具继续使用可用的实时数据。标题栏提供显式自动置底按钮：默认跟随流式增长，用户向上滚动后
暂停，点击按钮才恢复并跳到最新活动。分页、游标及旧服务端兼容见 :doc:`../architecture/execution_runtime`。

消息上下文操作
--------------------------------------------------------------------------------

``MessageSettingsMenu`` 作为消息工具栏的“更多”入口，在“消息配置”下面提供单条消息压缩、
忘记和恢复。``ToolContextActions`` 在已完成的 Tool Calling 卡片右侧提供对应工具结果的操作，
执行窗口复用该卡片。历史快照、根消息及未完成的结果不开放该入口。

``useMessageContextAction`` 使用 HTTP 提交操作，压缩在 Worker 执行。
仅当前有压缩操作时按 ``jobId`` 查询状态，切换消息或卸载页面终止查询。
重复点击、冻结状态及异步回包均经过操作身份检查。失败保留原状态并显示反馈，
完成后发送本地 ``context.state.changed``，局部更新消息标记。
顶端现有压缩提示和按钮加载图标提供过程反馈，继续沿用展开、淡入及减少动画设置。

工具结果的 ``contextStatus.revision`` 独立于流式正文保存。
助手消息的已忽略、已压缩标记紧随模型统计徽标，随同一横向区域布局；
用户消息的已忽略标记放在下方工具按钮同一行，仅显示一次，只读消息也可查看标记。
已忽略消息在更多菜单显示“取消忽略”，点击后恢复参与上下文并清除标记。

对话设置的“强制取消所有消息忽略”按钮一次性清除会话各分支的消息与工具结果忽略属性。
“取消所有上下文压缩”按钮通过同一会话接口恢复各分支的压缩消息和工具结果，保留已有忽略状态。
操作后沿用局部版本更新、加载反馈和动画，后续自动压缩继续按会话设置执行。
Runtime Inspector 简要模式支持勾选消息、Shift 连续选择，以及压缩所选、忽略所选和恢复。
手动压缩最多选择 200 条，可填写本次摘要要求。相邻的所选消息可以共享一份摘要，间隔中的未选消息保持原状。
已忽略、已压缩或设为不可压缩的消息不能再次压缩。确认前会检查选择时的消息链版本，
提交后显示进度，成功时局部刷新压缩标记。
忽略会排除原文和附件，压缩会用摘要替代原文。用户消息的忽略标记与工具栏一起显隐并居中对齐。
``messageStreamBatch`` 与历史快照合并按版本保护遗忘或恢复状态，
后续工具日志仍更新同一张卡片，不触发整页消息重载。

机器人正文转发状态
--------------------------------------------------------------------------------

``ChatActivityStatus`` 在聊天顶部与上下文压缩提示共用浮动区域，汇总当前可见分支
待发送和发送中的段数，完成后淡出，不占正文和消息工具栏的位置。
``TooltipInfo`` 从对应消息的 ``extraInfo.bodyForwarding`` 展示提交、失败、待核对、取消
及失败说明；即使模型审计信息关闭也可以打开，不为每一段堆叠卡片。
状态使用完整计数快照及单调版本，实时更新、迟到的生成保存与历史重载都采用同一
合并规则，不能让旧的排队计数恢复加载状态。状态变更不替换正文或重建媒体组件。
组件沿用主题、加载图标和淡入动画，尊重减少动画偏好。

机器人消息追加通过 ``appendedHistory`` 按末条 ID 串行读取有界增量页，校验当前链前缀，
保留历史消息对象、视频播放和流式卡片。重连同样补齐后缀；分支变化、删除或切换后端
使在途增量失效，只有实际结构冲突才重新校验并读取最新消息页。

Workspace 文件传输正文卡
--------------------------------------------------------------------------------

Workspace 文件交换不再把进度状态挂在 ``AttachmentShowcase``。``workspace_import_artifact``、
``workspace_import_archive`` 与 ``workspace_export`` 会在 Assistant 正文创建一个
``workspaceTransfer`` Replace Card；其 host id 使用 ``workspace-transfer:<toolCallId>``，实际传输状态
仍以 ``transferId`` 为权威身份。

卡片持久 payload 只保存稳定/最终快照，实时 ``progress / transferredBytes / totalBytes / stage`` 由
``workspace.transfer.state_changed`` 写入 ``useWorkspaceTransferStore``，组件通过 ``toolCallId`` 找到当前
Transfer 并原地刷新。因此进度变化不会持续改写 Conversation Message。Execution Window 复用同一个
``WorkspaceTransferCard`` 的 compact variant，不维护第二份进度状态。

正文传输区域铺满消息可用宽度，参照待接收用户补充使用中性浅底、圆角细边框，无阴影及独立最大宽度。
首行突出文件名，状态靠右；次行紧凑展示传输方向、大小、结果路径及下载入口。
Execution Window 的 compact variant 使用相同风格，缩小内边距与圆角；两种变体均跟随已有明暗主题。
窄屏时自动换行；导出完成后的原有下载入口保留下载图标，授权链接及进度状态来源保持不变。

``AttachmentShowcase`` 现在只表示文件实体：名称、大小、预览/下载与图片视觉开关。Workspace ->
Conversation 导出完成后仍会生成标准聊天 Attachment，但“传输过程”和“最终文件实体”已彻底解耦。
