# 加载与反馈

根据任务与状态选择组件。网页中的交互和动效参数是本库的 Android 改编。

## 等身骨架屏

素材库首次读取时，封面和两行文字都还在路上。

- 操作：观察两张占位卡变为真实镜头，点「重新载入」可再看一次。
- 动效：GitHub Primer 用骨架预留非文字内容。本例按镜头封面的实际尺寸占位，内容就绪后用 190 毫秒淡入。
- 搭配：适合稳定的双列素材架。用加载状态连接占位和结果，避免首屏列表跳动。
- Android：Compose 在同一尺寸的 Box 切换占位与封面，通过插槽传入应用的缩略图。

[查看预览](https://forxd.github.io/android-app-design/components/#asset-skeleton) · [GitHub Primer · SkeletonBox](https://primer.style/product/components/skeleton-box/) · [AssetSkeleton](../assets/components/feedback/AssetSkeleton.kt)

## 可取消的导出进度

剪辑师要把三个镜头的八项信息交给场记。

- 操作：开始导出，在第 5 项遇到模拟读取故障。从断点重试，或取消再开始。网页完成后可下载 TXT 清单。
- 动效：Adobe Spectrum 把任务名称、数值和进度条放在一起。本例按已处理字段更新进度，重试保留前四项。
- 搭配：适合总量可知的导出、下载。失败原因紧邻进度，取消后归零。
- Android：LinearProgressIndicator 读取完成数和总量。退出组合会取消 LaunchedEffect 内的演示任务。

[查看预览](https://forxd.github.io/android-app-design/components/#export-progress) · [Adobe Spectrum · Progress bar](https://react-spectrum.adobe.com/v3/ProgressBar.html) · [ExportProgress](../assets/components/feedback/ExportProgress.kt)

## 下拉收取新消息

审片组想在现有消息上方收取新意见。

- 操作：下拉刷新区超过阈值并松手，或点刷新按钮。连续收取三条后再次刷新会显示已是最新。
- 动效：Gmail 支持从收件箱顶部下拉刷新。本例在松手后才收取数据，新到的意见插在顶部。
- 搭配：搭配可即时阅读的旧内容、明确的刷新按钮和最新状态。
- Android：Material 3 PullToRefreshBox 处理顶部手势，按钮提供等价入口；刷新期间复用同一任务。

[查看预览](https://forxd.github.io/android-app-design/components/#inbox-refresh) · [Gmail 帮助 · Android 收件箱刷新](https://support.google.com/mail/answer/6562?co=GENIE.Platform%3DAndroid&hl=en) · [InboxRefresh](../assets/components/feedback/InboxRefresh.kt)

## 分页失败就地重试

外景镜头索引分批打开，片头已有两条可看。

- 操作：点加载更多，观察第一次失败后原列表仍在。重试后继续加载，直至五段齐全。
- 动效：GitHub API 通过下一页链接逐批取数。本例把读取和失败反馈留在列表尾部，重试原页。
- 搭配：适合片库、评论与活动日志；固定数据标识，合并结果前去重。
- Android：首屏数据与追加请求分别建模。只在请求成功时推进游标，失败保留已展示的行。

[查看预览](https://forxd.github.io/android-app-design/components/#paged-takes) · [GitHub Docs · Using pagination](https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api) · [PagedTakes](../assets/components/feedback/PagedTakes.kt)

## 从空态创建首项

制片室还没有自己的素材集。

- 操作：创建第一个素材集，输入名字再提交；空白提交会提示补填，取消则回到空态。
- 动效：GitHub Primer 的 Blankslate 解释内容缺失并给出下一步。本例让提交成功后的真实名称替代空态。
- 搭配：适合新工作区或首个收藏夹。把空白集合与搜索无结果分开处理。
- Android：用 OutlinedTextField 收集名称，首次提交后校验；创建成功更新集合，再显示新条目。

[查看预览](https://forxd.github.io/android-app-design/components/#first-collection) · [GitHub Primer · Blankslate](https://primer.style/product/components/blankslate/) · [FirstCollection](../assets/components/feedback/FirstCollection.kt)

## 精选标记失败回滚

导演点选夜港镜头，希望立即看到精选状态。

- 操作：点加入精选。第一次请求会失败并恢复原值，第二次确认成功，随后可移除。
- 动效：Apollo Client 把乐观结果与正式数据分开维护。本例即时点亮星标，确认失败后还原请求前的选择。
- 搭配：适合可逆的收藏和关注。给失败提供文字原因，提交期间避免同一项重复请求。
- Android：在提交之前记录原值，显示临时选择；异步结果按当前请求落地或还原。

[查看预览](https://forxd.github.io/android-app-design/components/#optimistic-star) · [Apollo Client · Optimistic mutation results](https://www.apollographql.com/docs/react/performance/optimistic-ui) · [OptimisticStar](../assets/components/feedback/OptimisticStar.kt)

## 发送后撤销

调色意见发出后，剪辑师仍可能需要改动措辞。

- 操作：发送审片意见，在底部撤销发送，查看收件人与原文是否回到草稿；也可关闭提示保留已发送状态。
- 动效：Gmail 的发送反馈提供 Undo。本例采用本地模拟投递，让提示保留到用户撤销或关闭，便于键盘操作。
- 搭配：适合可逆的轻量操作；同步更新发件箱状态，让提示消失后仍能确认结果。
- Android：SnackbarHost 在同一界面提供撤销和关闭，按结果恢复原草稿或保留已发送记录。

[查看预览](https://forxd.github.io/android-app-design/components/#undo-dispatch) · [Gmail 帮助 · Send or unsend messages](https://support.google.com/mail/answer/2819488?hl=en) · [UndoDispatch](../assets/components/feedback/UndoDispatch.kt)

## 保留草稿的错误恢复

场记在离线期间修改声音批注，仍需同步给剪辑组。

- 操作：编辑批注并保存，观察离线错误；恢复连接后再次保存，原文会成为已同步版本。
- 动效：Dropbox 允许离线修改，重新联网后同步。本例保留编辑输入，由用户恢复连接并主动提交。
- 搭配：适合表单和长文本；把可编辑草稿与最后确认的版本分别保存。
- Android：rememberSaveable 保留草稿，单独维护连接和提交状态。生产环境可用 Room 将草稿保存到设备。

[查看预览](https://forxd.github.io/android-app-design/components/#offline-draft) · [Dropbox 帮助 · Access files offline](https://help.dropbox.com/sync/access-files-offline) · [OfflineDraft](../assets/components/feedback/OfflineDraft.kt)

## 同一文件的同步阶段

剪辑师需要确认调色母版是否已到达云端。

- 操作：点同步，依次观察本地版本、加入队列、传送文件和云端就绪，完成后可以重播。
- 动效：Dropbox 区分索引、同步中与已更新。本例固定文件卡位置，让进度节点和说明逐步更新。
- 搭配：适合短任务状态链；保留文件身份，并用文字指出当前环节。
- Android：以有限状态表示队列、传输与就绪，节点从同一状态派生，完成后才开放下一次同步。

[查看预览](https://forxd.github.io/android-app-design/components/#sync-handoff) · [Dropbox 帮助 · Check sync status](https://help.dropbox.com/sync/check-sync-status) · [SyncHandoff](../assets/components/feedback/SyncHandoff.kt)

## 批量选择与计数

场记要把多段已核对的校样归档。

- 操作：选两个镜头后归档，切到已归档页查看计数；再选一个镜头可移回待整理。
- 动效：GitHub Projects 支持多选并归档，归档项也能恢复。本例用缩略图角标标出选择，两个分区同步计数。
- 搭配：适合文件与媒体整理。切分区时清除跨区选择，空选择时禁用操作。
- Android：用稳定 ID 集合保存选择和归档，批量提交后同时更新计数并清除选择。

[查看预览](https://forxd.github.io/android-app-design/components/#batch-archive) · [GitHub Projects · Archiving items](https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-items-in-your-project/archiving-items-from-your-project) · [BatchArchive](../assets/components/feedback/BatchArchive.kt)

## 多任务独立暂停

三个外景镜头同时进入本地上传演练，场记希望优先完成另外两段。

- 操作：开始并行上传，暂停其中一项并观察其余进度。继续该项，待全部完成后可重新排队。
- 动效：FileZilla Pro 支持暂停传输队列而保留任务。本例把控制粒度改为单个镜头，让其余任务继续传输。
- 搭配：适合多文件上传、音频缓存和后台导入；每行显示进度，顶部或底部汇总完成数。
- Android：以稳定文件 ID 维护独立任务状态，各行有独立的 LaunchedEffect，暂停只取消对应文件的工作。

[查看预览](https://forxd.github.io/android-app-design/components/#upload-queue) · [FileZilla Pro · Pause and start a transfer queue](https://filezillapro.com/docs/v3/advanced/clear-pause-and-start-from-the-transfer-queue/) · [UploadQueue](../assets/components/feedback/UploadQueue.kt)

## 慢网下保留旧内容

片场已经保存一版集合通告，网络不稳时仍要能读到时间和地点。

- 操作：检查更新，在慢网和离线阶段继续查看旧通告；恢复联网后观察时间、地点和版本共同更新。
- 动效：Google Maps 允许离线使用保存的区域并在联网后更新。本例改为拍摄通告，用顶部状态条说明副本的时间，收到完整新版后原位替换。
- 搭配：适合时间表、离线阅读与协作看板。明确标出旧版本日期，让用户判断是否仍可采用。
- Android：把最后成功的数据和刷新请求状态拆开；请求失败只改横幅，成功时一次替换完整快照。

[查看预览](https://forxd.github.io/android-app-design/components/#stale-callsheet) · [Google Maps 帮助 · Download areas and navigate offline](https://support.google.com/maps/answer/6291838?hl=en) · [StaleCallsheet](../assets/components/feedback/StaleCallsheet.kt)

## 同主题提醒合并

河口镜头的审片意见分批到达，同一主题共用一张通知卡。

- 操作：接收一批两条消息，展开后逐条标为已读，再收起核对未读数。
- 动效：新消息更新顶层摘要和计数；展开后按最新优先显示。读一条就移动到下一条未读。
- 搭配：高频协作消息按主题聚合；保留具体发送者，以及无需处理其他消息的单条操作。
- Android：按主题及消息 ID 保存读状态，新增消息只扩展既有组，离开时自动取消模拟来信。

[查看预览](https://forxd.github.io/android-app-design/components/#review-bundle) · [iPhone · 展开与收起分组通知](https://support.apple.com/en-lamr/guide/iphone/iph6534c01bc/27/ios/27) · [ReviewBundle](../assets/components/feedback/ReviewBundle.kt)

## 冲突副本逐项核对

机位单的集合时间和地点分别被两人改动。

- 操作：比较两个副本，逐字段选值并保存合并版；也可保留两份，或取消本次比较。
- 动效：先标明差异的份数，再并列两个来源。结果摘要即时映射当前选择，确认后才生成版本。
- 搭配：重要文档优先保住双方修改，给能判断内容的人明确的来源和决定权。
- Android：基于两份不可变来源构建草稿，取消还原旧结果；合并版与保留两份分别形成可观察的输出。

[查看预览](https://forxd.github.io/android-app-design/components/#version-conflict) · [Dropbox · 冲突副本与人工合并](https://help.dropbox.com/organize/conflicted-copy) · [VersionConflict](../assets/components/feedback/VersionConflict.kt)
