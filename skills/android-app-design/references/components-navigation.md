# 导航与路由

根据任务与状态选择组件。网页中的交互和动效参数是本库的 Android 改编。

## 底部导航记住各分区

适合在节目、场馆与个人行程之间反复切换。YouTube Music 将发现内容和管理个人收藏设为并列入口。

- 操作：在「放映」打开一部片，再查看场馆信息。切到「行程」后返回「放映」，再逐层点返回。
- 动效：这里为每个分区分别保存影片和进入深度；底部指示块用 260 毫秒移到新分区，回访可接着原来的页面操作。
- 搭配：适合 3 至 5 个同级目的地。分区内部的返回按钮只退一层，避免把人送回另一个分区。
- Android：用 NavigationBarItem 表达选中状态，rememberSaveable 按分区保存层级与影片，BackHandler 只弹出当前分区。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-bottom-stacks) · [YouTube Music · 浏览音乐与播客](https://support.google.com/youtube/answer/13401025?hl=en) · [FestivalDestinations](../assets/components/navigation/FestivalDestinations.kt)

## 跟手滑动的日期标签

多个相邻日期需要来回对照时，横向翻页能保持时间顺序。Firefox Android 支持横扫地址栏切到相邻标签。

- 操作：拖动海报切换日期，试试拖到一半后松手。也可点日期，或聚焦日期后按左右方向键。
- 动效：影展将手势放在内容区。移动超过页宽 18% 就翻一页，短拖回到原页；内容与下划线在松手后对齐。
- 搭配：搭配三到五个顺序稳定的分组。把纵向滚动留给页面，减少斜向拖动带来的冲突。
- Android：HorizontalPager 和 TabRow 共享 PagerState。点击与方向键均调用 animateScrollToPage，由同一状态驱动选中。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-swipe-tabs) · [Firefox Android · 横扫切换标签页](https://support.mozilla.org/en-US/kb/use-gestures-in-firefox-android) · [FestivalDayPager](../assets/components/navigation/FestivalDayPager.kt)

## 覆盖式节目目录

用于跨多个内容单元快速定位。Gmail Android 将标签入口收进左上角菜单，选择范围时仍能认出原来的收件箱。

- 操作：打开「目录」选「山野单元」。再打开目录试试点遮罩、按 Esc 或用 Tab 在菜单内移动。
- 动效：目录沿前缘滑入 260 毫秒，地板遮罩保留原位置线索。取消回到打开按钮，确认只替换节目单元。
- 搭配：适合较长的垂直分类。保留当前分类标记和显式关闭键，隐藏的内容不参与键盘导航。
- Android：ModalNavigationDrawer 管理遮罩与抽屉动画，rememberDrawerState 配合协程打开和关闭，BackHandler 优先收起抽屉。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-side-drawer) · [Gmail Android · 从菜单管理标签](https://support.google.com/mail/answer/118708?hl=en&co=GENIE.Platform%3DAndroid) · [FestivalDrawer](../assets/components/navigation/FestivalDrawer.kt)

## 侧栏与底栏自适应

平板横向空间充裕时，可把常驻入口移到侧边。Google Photos 在大屏上将底栏换成垂直导航，腾出垂直空间。

- 操作：选「场馆」，再点右上角在侧栏和底栏之间切换，观察是否仍停留在同一个场馆。
- 动效：此缩尺预览在 400 像素处换轴，也允许手动对照。换轴保留栏目与当前内容；分区切换时才移动内容。
- 搭配：用于同一信息结构的手机和平板布局。保持栏目名称、顺序与可达功能一致。
- Android：用 BoxWithConstraints 检查可用宽度，在 600 dp 切换 NavigationBar 和 NavigationRail。选中状态保存在布局分支外。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-adaptive-rail) · [Google Photos · 大屏导航改造](https://developer.android.com/stories/apps/google-photos) · [FestivalAdaptiveRail](../assets/components/navigation/FestivalAdaptiveRail.kt)

## 列表与详情双栏

逐项比对场馆时需要持续看见候选项。Gmail 的阅读窗格允许把列表和正在预览的邮件并排显示。

- 操作：选择一个场馆，再切换另一个；窄屏点「场馆列表」返回。宽屏还可点右上角对照单栏效果。
- 动效：宽屏只替换右栏，窄屏在目录和详情间前后切换。返回把键盘焦点交还给刚才选中的同一行。
- 搭配：适合邮件、会场和笔记。列表与详情应引用同一条选择，调整窗口宽度时能衔接阅读。
- Android：BoxWithConstraints 决定一栏或两栏，rememberSaveable 保存选择。BackHandler 清除当前详情，FocusRequester 将焦点送回原行。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-list-detail) · [Gmail · 列表旁预览邮件](https://support.google.com/mail/answer/9499937?hl=en) · [FestivalListDetail](../assets/components/navigation/FestivalListDetail.kt)

## 路径栏跨层返回

适合有清晰父子层级的资料库。Finder 的路径栏按顺序显示当前位置和上级文件夹，可直接打开上级。

- 操作：进入「潮汐之间」，点路径中最左端的「档案」，再走「山野 → 群山来信」这条支路。
- 动效：点击祖先一次移除它后面的整段路径。前进与返回的内容位移方向相反，返回目录时重新聚焦原来的条目。
- 搭配：让祖先可点、当前位置保持静态。适用于树状的资料库和文件夹，层级名称要能说明内容。
- Android：用可保存的 ArrayList 保存完整路径。点祖先时截断路径，系统返回只去掉末项。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-breadcrumbs) · [Apple Finder · 显示文件及其所在文件夹](https://support.apple.com/en-in/guide/mac-help/mchlp1774/27/mac/27) · [FestivalArchivePath](../assets/components/navigation/FestivalArchivePath.kt)

## 可回退的选座流程

选择依次依赖的任务需要分步核对。Ticketmaster 允许选择具体座位，再检查已选座位；座位选择与最终出票是不同环节。

- 操作：选场次和座位，到核对页再后退修改。试着换到一个会占用原座位的场次，最后生成本地行程。
- 动效：步骤向前或反向滑入，后退保留选择。切场时只清除已经被占的座位；未选座前，「核对行程」不可用。
- 搭配：搭配库存变化或表单分步填写。把改动后的有效性检查放在进入下一步之前。
- Android：rememberSaveable 分开保留当前步骤、场次和座号。AnimatedContent 对比步骤索引，BackHandler 退回上一步。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-step-route) · [Ticketmaster · 选择并核对座位](https://help.ticketmaster.com/hc/en-us/articles/9786899270545-What-is-the-interactive-seat-map-and-how-do-I-use-it) · [FestivalPassRoute](../assets/components/navigation/FestivalPassRoute.kt)

## 滚动收起与回显顶栏

适合长文和节展手记，向下阅读需要空间，反向寻找时需要恢复导航。Android 的 enter-always 顶栏会随反向滚动重新展开。

- 操作：在手记内向下滚动让绿色栏收起，然后轻轻向上滚动。键盘可聚焦阅读区滚动，也可点上下段按钮。
- 动效：在这组笔记里，顶栏偏移随滚动增量变化；反向移动便开始回显。段落计数与跳转依据真实滚动位置。
- 搭配：搭配有稳定滚动容器的长文和列表。为键盘和减少动态效果的用户保留逐段跳转。
- Android：TopAppBarDefaults.enterAlwaysScrollBehavior 接到 Scaffold 的 nestedScroll，LazyColumn 管理文章与程序化段落跳转。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-collapsing-bar) · [Android Developers · Enter always 顶栏](https://developer.android.com/develop/ui/compose/components/app-bars) · [FestivalScrollBar](../assets/components/navigation/FestivalScrollBar.kt)

## 拖动预览并取消返回

从影展详情返回场次时，可以先看见目标页面再决定是否退出。Android 官方示例展示了如何为 JetLagged 的抽屉接入返回手势进度。

- 操作：从详情左边缘向右拖动：短拖松手会回弹，超过宽度 42% 松手会返回。也可点「预览返回」，再选取消或确认。
- 动效：网页模拟前后两层页面，偏移跟随手指；取消时同一详情回到原位。42% 是本演示的松手阈值，Android 由系统判定提交。
- 搭配：适合详情页、编辑前的预览和局部路线。底层预览应显示真实目的地，手势取消时保留当前页内容。
- Android：PredictiveBackHandler 收集系统进度。正常结束才弹出路由，CancellationException 恢复原位。Web 可验证两种分支；系统边缘手势与设备策略需在启用预测返回的 Android 设备上实测。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-predictive-back) · [Android Developers · JetLagged 预测返回交互](https://developer.android.com/develop/ui/compose/system/predictive-back-progress) · [FestivalPredictiveBack](../assets/components/navigation/FestivalPredictiveBack.kt)

## 全局搜索跳转与返回

适合条目分散在不同分区的产品。Slack 的全局搜索能同时找到消息、文件、频道和人员。此处把索引换成影片和场馆。

- 操作：输入「灯塔」，打开一个场馆，按 Esc 或点「搜索结果」。再改用影片筛选，打开影片后返回，检查查询、筛选与焦点。
- 动效：相同查询可以跳转到不同类型的详情。结果页在详情背后保留，返回时恢复查询、类型、内部滚动位置和触发条目。
- 搭配：配合跨分区的统一搜索。用对象类型和次要信息区分同名结果，把进入详情与修改查询分成两步。
- Android：rememberSaveable 分别存储查询、筛选和目的地 ID；LazyListState 在搜索与详情的条件分支外保存。BackHandler 只退出当前详情。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-global-search) · [Slack · 在同一个搜索框定位多种对象](https://slack.com/help/articles/360058495714-Find-information-you-need) · [FestivalSearchRoute](../assets/components/navigation/FestivalSearchRoute.kt)

## 迷你播放器上下展开

观看短片时需要临时浏览目录。YouTube 在播放时下滑或返回可收至迷你播放器，仍保留播放上下文。

- 操作：点底部「播放」，握住横条向上拖；轻拖会归位。展开后向下拖或按 Esc，观察视频时间继续前进。点横条也能切换。
- 动效：演示把同一 video 保留在同一节点，手指纵向行程超过可用距离的 22% 时换挡。取消回到手势起点。
- 搭配：适合影音、播客和语音课。播放、暂停与展开手势使用独立热区。切换展示大小时让播放器实例继续工作。
- Android：ExoPlayer 与 PlayerView 独立于面板大小；手势和键盘按钮修改相同的展开状态，BackHandler 优先收起详情。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-mini-player) · [YouTube Android · 迷你播放器](https://support.google.com/youtube/answer/9162927?co=GENIE.Platform%3DAndroid&hl=en) · [FestivalMiniPlayer](../assets/components/navigation/FestivalMiniPlayer.kt)

## 地图点位与场馆卡联动

访客在地图上辨认场馆，再核实该地点的放映安排。Google Maps 先在地图上选取标记，再从屏幕底部打开地点名称或地址。

- 操作：点地图图钉或下方「下一站」，打开「场次」。拖动地图，或聚焦地图后用方向键平移；点 ◎ 将所选场馆移回中央。
- 动效：点位和地点卡共享一个选中 ID。此处使用原创影展示意地图，在边界内平移；拖动中按 Esc 会回到起点。
- 搭配：适合实体场馆、自助导览及门店发现。平移地图时保留已选地点，地点卡提供等价的非地图导航。
- Android：Canvas 绘制原创海岸，点位与地图共享坐标变换。按比例保存偏移、由同一状态生成场馆名和场次。

[查看预览](https://forxd.github.io/android-app-design/components/#nav-venue-map) · [Google Maps · 点地图标记打开地点卡](https://support.google.com/maps/answer/3184808?co=GENIE.Platform%3DAndroid&hl=en) · [FestivalVenueMap](../assets/components/navigation/FestivalVenueMap.kt)
