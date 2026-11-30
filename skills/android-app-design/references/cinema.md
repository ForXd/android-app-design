# 影视点播：从找片到下次继续

当目标是「做一个类似片库的 Android App」「给现有播放器补导航、选集或续播」或「验证点播端的离线体验」，先确定用户上一次停在哪。第一次来的观众需要找到值得看的内容，回访者往往只想用一次点击回到同一集、同一秒。已有片单、历史和下载时，优先把继续观看放到触手可及的位置。Plex 移动端将继续观看置于首页，并为全局搜索和片单提供稳定入口。[Plex 移动端导航](https://support.plex.tv/articles/navigating-the-mobile-apps/)

## 用一部剧走完整条路径

「帧间」用原创《潮汐之间》演练剧集产品。「潮起」拍海岬灯塔，「回流」看河口沙洲，「归岸」跟随小船驶入夜港。三集分别读取自己的视频与观看进度。《群山来信》和《夜航手记》提供预告海报、详情与片单操作。要把这些入口串成同一套体验，先读[从找片到再次续播的十段搭配](cinema-journey.md)。

| 入口 | 观众想做的事 | 默认动作与验收 |
| --- | --- | --- |
| 发现 | 想看片但没有目标，或者记得片名的一部分 | 海报、片名都进详情。输入「潮」并改变题材，检查两个条件同时生效。零结果提供重置；返回时保留查询和滚动位置。 |
| 详情 | 判断值不值得看，选对集数 | 显示简介、可播放状态、集列表和片单开关。有观看记录的集显示继续；完整看完显示重播；预告海报可收藏。 |
| 观看 | 直接控制时间和注意力 | 按下滑块只预览时间，松手提交一次定位。提供与左右双击等价的可聚焦跳时操作。在有片头标记的区间内提供跳过。片尾可手动下一集，也可取消自动连播。 |
| 偏好 | 调节观看体验后回到原时间 | 当前倍率、字幕语言、音轨、画质限制分开。单档源只展示实际清晰度。切集后从新素材重新读取支持的轨道。 |
| 片库 | 取回收藏、观看位置或离线副本 | 片单按作品保存，历史与下载按集保存。移除一份下载仍可在历史中找到该集。 |
| 恢复 | 保住进度，判断能否继续 | 给出一项可执行的首要动作。超时可重试；已过期授权回详情；设备有完整且有效的副本时从原位置切到本机来源。 |

## 借鉴哪些产品决定

- **Plex 的发现与媒体库。** 看剧和找剧共用目录，但筛选条件要有明确作用范围。这里让题材标签与搜索取交集，把「没有匹配」和「查询失败」放在不同分支。片名能搜到但本站不可播放时，详情仍有价值。[发现与播放来源](https://support.plex.tv/articles/discover/) · [片库筛选与季集层级](https://support.plex.tv/articles/200392126-using-the-library-view/)
- **Netflix 的观看意图和连播偏好。** 「我的片单」表达将来想看，继续观看表达已经看到哪。两者使用独立记录。自动播放下一集可由资料偏好控制；本例默认关闭连播，片尾给出手动下一集。开启后在片尾直接切集，可在结束前关闭该偏好。[我的片单](https://help.netflix.com/en/node/10523) · [下一集自动播放](https://help.netflix.com/en/node/121518)
- **YouTube 的内容能力。** 视频的可选清晰度受原片和设备影响，字幕有对应资产才可选，章节需要时间信息。本例从源文件和轨道清单生成控制项，逐集提供经标注的片头区间。可选菜单避免承诺素材无法兑现的功能。[画质选择](https://support.google.com/youtube/answer/91449?hl=en) · [字幕](https://support.google.com/youtube/answer/100078?hl=en) · [章节](https://support.google.com/youtube/answer/9884579?hl=en)
- **Netflix 的离线入口。** 可以在符合条件的设备上下载可用内容并离线观看。本例把下载资格、文件是否完整和授权有效期分别检查，在出行前把「已排队」与「可离线观看」区别清楚。[离线观看](https://help.netflix.com/en/node/54816)

## 视觉、动效与可操作性

发现页用同一比例的海报形成可扫读顺序，紧跟片名与可用性。详情页出现一项视觉权重最高的动作，文案随状态在「播放」「继续播放」「重播」之间切换。不要仅靠一个三角图标表达预告、单集或正片可用。海报没有加载时仍保留片名、集号和动作按钮。标题文字换行时给按钮单独一行。

暗底播放器把时间轴放在画面下沿，字幕和反馈层留出不同区域。拖动时用固定宽度的前后时间，放手仅定位一次。双击快进可作为额外入口，同时保留读屏可访问的前后跳按钮和有语义的进度条。触控区域以 48dp 起步。系统启用减少动画时，状态仍可通过文字和选中标记理解。播放控制消隐计时应为操作中、暂停、TalkBack 聚焦和打开设置菜单让路。

播放的「意图」与「实际出帧」分开。用户点击暂停，意图立刻改变；加载中断、音频焦点变化也会让实际播放停止。缓冲超过短阈值后再放等待指示，致命错误立即切换可恢复状态。记录片尾以播放器结束事件为准，不能用进度条碰到 100% 推断。为屏幕旋转、跳集、退后台和重新进场景保留同一个播放会话。[Media3 播放事件与错误](https://developer.android.com/media/media3/exoplayer/listening-to-player-events)

## Kotlin 接入顺序

代码放在同一个应用模块，包名为 `studio.frame.cinema`。使用 Jetpack Compose Material 3、AndroidX Core、协程和同版本 Media3 的 `media3-exoplayer`、`media3-ui`。本文示例对照 Media3 1.7.1 接口；库内标注 `@UnstableApi` 的入口其调用方也需显式 opt-in。片库采用本机小规模数据；生产目录、账号和权利服务由宿主注入。

1. 用应用资料 ID 创建并保留一个 `ProfileLibrary(context, profileId)`，把 `cinemaFilms` 传给 `DiscoveryScreen`。用 `film.id` 导航，在返回栈中保存筛选状态。详情的 `onPlay(episode, positionMs)` 从宿主媒体目录按集 ID 解析 URI，再交给播放器。自有资源可换成不同片源。[Discovery.kt](../assets/cinema/Discovery.kt) · [TitleDetails.kt](../assets/cinema/TitleDetails.kt)
2. 宿主在主线程创建一个 `ExoPlayer.Builder(context).build()`，给每项 `MediaItem` 稳定的集 ID。调用 `openEpisode`，将同一个 player 交给 `PlayerSurface`、`WatchControls` 和 `ProgressWriter`。为有标记的集传 `0L until introEndMs`，并传下一集回调；末集传 `null`。前台宿主在离开且不继续时释放播放器。生产环境需要后台或锁屏控制时可由 `MediaSessionService` 唯一持有并释放实例，界面连接该会话。[Playback.kt](../assets/cinema/Playback.kt) · [Library.kt](../assets/cinema/Library.kt) · [播放器生命周期](https://developer.android.com/media/media3/exoplayer/hello-world) · [后台播放服务](https://developer.android.com/media/media3/session/background-playback)
3. 在 `Player.Listener.onTracksChanged` 回调刷新偏好菜单。字幕、音频分别以 `C.TRACK_TYPE_TEXT`、`C.TRACK_TYPE_AUDIO` 枚举可解码轨道。选择时保留 track group 和 index，重建媒体后重新查询。多语言、多码率验收要用带轨道的测试片；单一 MP4 可验证倍速和音量。单独呈现「画质上限」与「当前实际分辨率」。[Tracks.kt](../assets/cinema/Tracks.kt) · [Media3 选轨](https://developer.android.com/media/media3/exoplayer/track-selection)
4. 用户进入全屏时调用 `setImmersive`，退出时执行其返回的恢复函数。PiP 需要播放 Activity 在 Manifest 声明 `android:supportsPictureInPicture="true"`，按 Activity 的旋转和配置变更策略处理重建。视图布局/播放意图变化时调用 `updatePip`；离开播放页面时关闭自动进入。在 `onPictureInPictureModeChanged` 中移除额外控件，保留视频表面。Android 12 及以上可自动进入，较低受支持版本可响应显式按钮或合适的离开事件。真机检查系统开关、回桌面、恢复原集与原时间。[PlayerWindow.kt](../assets/cinema/PlayerWindow.kt) · [系统画中画](https://developer.android.com/develop/ui/views/picture-in-picture) · [沉浸系统栏](https://developer.android.com/develop/ui/views/layout/immersive)
5. 对有权缓存的单文件渐进式视频，通过 `OfflineVideo.get(context).add(downloadId, uri)` 派发下载。每次下载使用作用域内唯一 ID，例如资料 ID 加集 ID；访问宿主再次核验账号和离线授权。应用 Manifest 需声明 `INTERNET`、`FOREGROUND_SERVICE`、`FOREGROUND_SERVICE_DATA_SYNC`，注册非导出的 `studio.frame.cinema.CinemaDownloadService`，指定 `android:foregroundServiceType="dataSync"`。示例由前台点击发命令，活动队列显示时结合 DownloadManager 事件和进度刷新。进程被回收后再次打开能读取持久化队列；需要系统在网络恢复时主动唤醒，可按官方文档增加 Scheduler、相应权限和 RESTART 过滤器。[OfflineVideo.kt](../assets/cinema/OfflineVideo.kt) · [Media3 下载服务配置](https://developer.android.com/media/media3/exoplayer/downloading-media)
6. 已完成且有播放资格时，`offlineSource(downloadId, episodeId)` 构建只读缓存源；返回空时说明本机没有完整副本。将返回值交给 `exoPlayer.setMediaSource(source, resumeMs)`，再 prepare/play。取消下载暂停只清除该项的 stop reason。删除下载不动资料片单或历史。流媒体清单、离线字幕/音轨、DRM 离线许可证分别需要选轨、下载资源及授权续期实现。[OfflineVideo.kt](../assets/cinema/OfflineVideo.kt) · [Media3 下载模型](https://developer.android.com/media/media3/exoplayer/downloading-media)
7. 在 `onPlayerError` 捕获集 ID、位置和播放意图，用 `classifyFailure` 选恢复动作。已经换集时丢弃旧错误的重试。当前错误允许重试时由 `retryHere` 仅执行一次 prepare，并恢复原意图；连续失败时提供返回详情或下载入口。[Recovery.kt](../assets/cinema/Recovery.kt) · [Media3 播放错误](https://developer.android.com/media/media3/exoplayer/listening-to-player-events)

播放器目的地也可以接上 [JourneyNavigator.kt](../assets/cinema/JourneyNavigator.kt)。使用 `rememberJourneyNavigator()` 保存菜单层级，系统返回交给 `CinemaJourneyBack`。明确退出调用 `leavePlayer` 并传 `CinemaExit.DISCOVER`；系统返回使用 `PREVIOUS`，交给宿主弹回原入口。宿主接到焦点标记后，在控件重新挂载时恢复焦点。随包的 CinemaPlaybackHud 已有系统返回处理，采用它时只需将 onExit 接宿主存档与导航。播放期间的定时保存和切集记录仍由 `ProgressWriter` 负责。

## 在手机和平板复用同一播放会话

把长视频播放模块放进已有 Compose 主题。前台视频可在宿主 Activity 用 `private val owner: CinemaPlaybackOwner by viewModels()` 获取配置变化后仍存活的播放器。将 `owner.player`、当前资料的 `ProfileLibrary`、本剧的集列表、片源与片头解析函数传给 `AdaptiveCinema`。已有媒体服务就传其 `MediaController`。实例只由上层的 owner 或服务释放。前台专用 Activity 在 onStop 时按产品策略暂停；已进入可继续播放的 PiP 时保留会话。[AdaptiveCinema.kt](../assets/cinema/AdaptiveCinema.kt)

示例按实际容器宽度决定布局。达到 840dp 同时放选集和视频，紧凑窗口按「选集 → 播放 → 返回选集」逐屏呈现。系统返回和界面返回走同一条暂停路径。窗宽跨过阈值只移动面板，同一播放器、选中 ID 和列表滚动状态保留；进程终止后从逐集历史恢复，需要重新读取媒体时给出继续按钮。验证时在第二集播放到一半拖动自由窗口跨过阈值，再缩回、暂停、旋转，确认集名、位置和暂停状态始终一致。折叠屏有阻挡铰链时可在相同状态 owner 上换为 Material 3 Adaptive 的分栏策略。[Android 自适应标准布局](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts)

## 能力边界与验证

| 能力 | 网页中可以检验 | 在 Android 还要验收 |
| --- | --- | --- |
| 搜索、收藏、继续观看 | 可输入、筛选、切集，刷新后检查本地记录 | 旋转/进程重建、切资料、作品下架、旧进度超出新版时长 |
| 播放、字幕和倍速 | 本地样片真实解码，时间轴、字幕或倍速变化可观察 | 音频焦点、蓝牙耳机拔插、系统缩放字号、视频表面解绑 |
| 多音轨、自适应画质 | 可验证设置入口、原声/静音和源格式说明 | 真实清单、不同语言与音频描述轨道、切网和码率变化 |
| 宽屏、全屏和小窗 | 布局切换、受浏览器支持的全屏、页内迷你窗 | 从播放 Activity 回桌面进入系统 PiP、旋转、展开返回、系统拒绝入口 |
| 下载、离线与异常 | 模拟队列、暂停/继续/删除、无网络及失败分支 | 实际下载字节、低存储、部分缓存、飞行模式冷启动、授权到期、断点重试 |

## 资料、权益、投屏、广告和分享

这些模块可单独嵌入已有点播产品。浏览器里的业务演练入口与主片库分开。四项外部服务通过模拟状态展示分支，分享生成可直接打开的网页链接。

| 业务 | 页面决策 | Android 对接与验证 |
| --- | --- | --- |
| 资料切换 | 成人片架展示三部作品，少儿片架收起《夜航手记》。资料变化时同时更新正在看的内容、片单及历史。 | `ProfileSwitcher` 接收服务端给当前资料的片目集合。切换前保存旧集/旧进度，再清空旧媒体并绑定新资料库。多账号产品应把账号 ID 纳入资料键，家长锁及实际片源访问也由业务层执行。 |
| 会员权益 | 《幕后札记》在未开通时显示入口，模拟开通、取消本次体验与恢复都能观察正文的可见性。 | `EntitlementGate` 注入 `EntitlementBackend`。真实购买、恢复购买、撤销通知后，重新查询服务端授权；异常时提供重试。用户取消续订通常与有效期届满是两次不同事件，按业务给定的到期时间收回内容。 |
| 投屏交接 | 搜索后提供客厅电视和书房投影两个模拟接收端。后者可演练首次失败与重试，停止后回到本机。 | `CastHandoff` 注入 `CastSessionPort`。适配器用 Cast SDK 发现、建立或恢复会话并观察远端状态；接收端确认加载后才暂停本机。停止时携带同集、位置和播放意图返回手机。真机验收断开、收回和不支持的设备能力。 |
| 片前广告 | 演练段长 8 秒，可暂停继续，第 3 秒后允许跳过；也可看完后进入正片。广告计时与正片历史分开。 | `AdBreakUi` 按广告段 ID 处理 SDK 发布的开始、暂停、可跳过和返回正片事件。把 `AdControls` 接到广告适配器；收到允许跳过并完成回调后再切换内容。真实插入、跟踪和可用广告由 IMA 等供应商实现。 |
| 带位置分享 | 接收者得到当前集、当前时刻的公开播放链接。试第 2 集第 7 秒，检查收件端是否到「回流」00:07。 | `CinemaShareLinks` 封装公开地址与白名单校验；用 `shareCinemaMoment` 打开系统分享面板。冷启动与热启动均解析 ACTION_VIEW；检查观看权后调用 `prepareSharedMoment`。跳转位置夹在合法时长内，媒体源由接收 App 的目录决定。 |

业务状态由 [ServiceFlows.kt](../assets/cinema/ServiceFlows.kt) 提供，公开链接与系统分享见 [WatchLinks.kt](../assets/cinema/WatchLinks.kt)。分享格式为 `index.html?ep=2&t=7#watch`；`ep` 从 1 开始、`t` 以秒计，接收端按该集真实媒体时长限制跳转位置。更换成自己的 HTTPS 播放页时，同时设置 Manifest 的 BROWSABLE/VIEW/autoVerify、限定域名与路径，并部署对应签名的 `.well-known/assetlinks.json`。

外部产品与平台资料支持各自的设计分支。Netflix 说明不同资料有独立的成熟度限制和观看活动，Google Play 要求先核验购买再授予权益，Cast 提供带位置的接收端加载，Media3 支持广告插入及 SDK 事件，Android 支持通过系统分享面板发送链接。[Netflix 资料](https://help.netflix.com/en/node/10421) · [Google Play 权益验证](https://developer.android.com/google/play/billing/security) · [Google Cast 发送端](https://developers.google.com/cast/docs/android_sender/integrate) · [Media3 广告](https://developer.android.com/media/media3/exoplayer/ad-insertion) · [Android 分享面板](https://developer.android.com/develop/ui/compose/sharing/send) · [Android App Links](https://developer.android.com/training/app-links/add-applinks)

**影视以外的内容。** 直播需要直播边缘、时移窗口和重新跳到直播；体育需要事件或比赛时间轴；儿童模式需要独立资料和内容控制。只有产品范围覆盖这些类型时才扩展状态模型。三集点播样片足以验证本例的决策链。

### 移动放映中的画幅与防误触

默认完整展示画面；只有用户选择「填充」才裁切。将独立字幕约束在可视画框，片源自带烧录字幕时需要特别检查裁切。锁定后屏蔽播放、跳转和进度输入，显示解锁入口；离开播放表面时清掉临时锁。Android 接入可参照 [DisplayControls.kt](../assets/cinema/DisplayControls.kt)。在实体机用系统返回、TalkBack 和全屏退出重复验证。
