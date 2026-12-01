# 按钮、输入与浮层

根据任务与状态选择组件。网页中的交互和动效参数是本库的 Android 改编。

## 分裂式插站按钮

海岬灯塔是北岸散步的候选地点。

- 操作：点主键把灯塔加到末站，或开箭头菜单插在第一、第二站。撤销后可比较顺序。
- 动效：按钮两半共用轮廓；菜单贴住箭头，提交后站次立即更新。
- 搭配：适合一个高频默认动作加两个低频变体，与紧凑行程条配对。
- Android：Button 与 DropdownMenu 共用同一插入函数，保存位置避免重复添加，撤销后恢复按钮。

[查看预览](https://forxd.github.io/android-app-design/components/#route-split) · [Gmail · 默认发送与定时发送](https://support.google.com/mail/answer/9214606?co=GENIE.Platform%3DDesktop&hl=en) · [SplitRouteButton](../assets/components/controls/RouteActions.kt)

## 展开式札记按钮

在山线手帐里把路上观察追加到札记。

- 操作：点写札记，输入一句话后保存；按取消或 Esc 丢弃这次草稿。
- 动效：浮动按钮让位给编辑区和软键盘，保存后最新一条落在列表首位。
- 搭配：适合一个主创作动作与短输入共处；长文章改用独立编辑页。
- Android：ExtendedFloatingActionButton 展开输入，FocusRequester 交接焦点。保存空白被阻止，返回仅收起编辑。

[查看预览](https://forxd.github.io/android-app-design/components/#field-fab) · [Google Keep · 新建与编辑笔记](https://support.google.com/keep/answer/2888240?hl=en) · [FieldNoteFab](../assets/components/controls/RouteActions.kt)

## 交通方式分段控件

在车站与灯塔之间比较步行、骑行和公交。

- 操作：切换交通方式，或聚焦选项后按左右键，看地图路径、预计时间和距离一起改变。
- 动效：选中胶囊即时落位，地图保留两个端点，只重画被选中的线路。
- 搭配：互斥且数量少的策略适合分段选择；共享地图有助于对照。
- Android：以互斥选项作为路线、时间和距离的唯一输入。Canvas 用实际容器尺寸绘制折线。

[查看预览](https://forxd.github.io/android-app-design/components/#travel-mode) · [Google Maps · 按交通方式选路线](https://support.google.com/maps/answer/144339?hl=en) · [TravelModeSelector](../assets/components/controls/RouteSelections.kt)

## 多条件路线筛选

用湖景、骑行或沿途补给挑一条适合的步道。

- 操作：分别点选条件观察交集，三个全选触发空结果；可一键清除。
- 动效：每次只变动芯片勾选与结果列表，零结果保留可操作的原条件。
- 搭配：配对有真实属性的结果列表，选择多个条件时让组合规则可预测。
- Android：FilterChip 的 selected 与结果共享同一集合；同时满足全部条件才保留该路线。

[查看预览](https://forxd.github.io/android-app-design/components/#amenity-chips) · [Airbnb · Using search filters](https://www.airbnb.com/help/article/479) · [TrailFilterChips](../assets/components/controls/RouteSelections.kt)

## 同行邮箱即时校验

把旅伴的邮箱加入当前行程的本地名单。

- 操作：输入不完整的邮箱观察错误，再补全提交；同一邮箱不能重复加入。
- 动效：错误显示在输入旁并保留原文。成功时新增名单行，焦点留在输入。
- 搭配：适合短收集流程与已添加名单搭配；添加可重复，校验要说明如何修正。
- Android：OutlinedTextField 使用邮件键盘、isError 与 supportingText，规范化大小写并拒绝重复地址。

[查看预览](https://forxd.github.io/android-app-design/components/#crew-email) · [Google Drive · 按邮箱添加共享对象](https://support.google.com/drive/answer/7166529?hl=en) · [CrewEmailField](../assets/components/controls/FieldInputs.kt)

## 键盘可选地点建议

把想去的渡口或书店加入停靠清单。

- 操作：输入「白」或拼音，用方向键选建议、回车加入；按 Esc 关闭并保留输入。
- 动效：建议跟随查询变化；高亮与文字输入分开，选择后地点移入清单。
- 搭配：适合目的地、联系人等实体输入；建议给名称和地区，避免同名误选。
- Android：文本框保留焦点，过滤本地地点与已选集合；处理方向键、回车、Esc 及直接点击。

[查看预览](https://forxd.github.io/android-app-design/components/#stop-combobox) · [Google Maps · 搜索地点](https://support.google.com/maps/answer/3092445?hl=en) · [StopSuggestions](../assets/components/controls/FieldInputs.kt)

## 双端住宿预算

为松风谷选定每晚最低与最高价格，筛出能住的旅店。

- 操作：调整最低和最高金额，观察范围内的价位与住宿数量；两个端点可以相等。
- 动效：价位图中只有选中区间着色，端点改变后一并更新预算与住宿名单。
- 搭配：配对分布图和替代输入；拖动只改本地草案，接远程搜索时在释放后请求。
- Android：RangeSlider 同时保存上下界，以同一闭区间筛住宿；分布图与文字使用同一价格清单。

[查看预览](https://forxd.github.io/android-app-design/components/#stay-budget) · [Airbnb · Using search filters](https://www.airbnb.com/help/article/479) · [StayBudgetRange](../assets/components/controls/RouteSelections.kt)

## 地点锚定菜单

白沙渡口可置顶，也可移到第二天再去。

- 操作：打开地点旁的更多，置顶或移日；再次展开有相应反向动作。Esc 还原焦点。
- 动效：菜单从触发点附近展开，状态变化留在原卡片内，其他行程不受影响。
- 搭配：适合某一项的低频操作；菜单名带地点，避免批量与单项操作混淆。
- Android：用 Box 锚定 DropdownMenu，按当前状态生成反向动作；置顶与行程日期分别存储。

[查看预览](https://forxd.github.io/android-app-design/components/#stop-overflow) · [Google Maps · 管理地点列表](https://support.google.com/maps/answer/7280933?hl=en) · [PlaceOverflowMenu](../assets/components/controls/TripLayers.kt)

## 分层住宿筛选抽屉

为同行人设定住处的床位要求，然后一次应用。

- 操作：打开筛选、进入床位、选至少两张，再应用；关闭整层会丢弃未应用修改。
- 动效：底部面板接住注意力，二级选项留在面板内。返回上层保留草稿，关闭回触发键。
- 搭配：适合长筛选表与结果预估；即时偏好可直接提交，组合条件用草稿。
- Android：ModalBottomSheet 只持有草稿，子页返回到父页，确认后才提交。关闭、下滑和取消均不写结果。

[查看预览](https://forxd.github.io/android-app-design/components/#stay-sheet) · [Airbnb · Using search filters](https://www.airbnb.com/help/article/479) · [StayFilterSheet](../assets/components/controls/TripLayers.kt)

## 移除停靠点确认框

第二天行程有两个地点，需要撤下傍晚的渡口。

- 操作：点移除，先试保留，再确认；撤销按钮能把 16:40 的站点放回原位置。
- 动效：对话框点名对象与时间，默认焦点给安全动作；结果在原列表中呈现。
- 搭配：适合有后果的单项修改。存在可靠回滚时给撤销，确认内容避免泛泛的“确定吗”。
- Android：AlertDialog 映射保留与移除；仅确认时修改列表，撤销恢复原位置，焦点回到当前可操作的按钮。

[查看预览](https://forxd.github.io/android-app-design/components/#remove-stop) · [Google Maps · 管理地点列表](https://support.google.com/maps/answer/7280933?hl=en) · [RemoveStopDialog](../assets/components/controls/TripLayers.kt)

## 跨月出行日期区间

为下一次出发确定起止日期，从日历直接检查整个区间。

- 操作：点开始、翻月、点结束并确认。也可先点较晚日期；清除或按 Esc 取消未确认的修改。
- 动效：翻月只替换日期格；端点填实，经过的日期淡显，区间与文字同步。
- 搭配：适合行程、预订或筛选，与当前范围和确认动作配对。方向键移动日期，Page Up/Down 跨月。
- Android：以 UTC 纪元日表示日期，隔离时区与夏令时。草稿和已确认区间独立保存，反向选择自动排序。

[查看预览](https://forxd.github.io/android-app-design/components/#trip-dates) · [Airbnb · 入住和离开日期](https://www.airbnb.com/help/article/479) · [TripDateRange](../assets/components/controls/TripSchedule.kt)

## 提醒开关与提前时间

为 06:40 的海岬日出行程设置本次提醒偏好。

- 操作：开启后把提前量改为 1 小时，关闭再开启仍保留选择；菜单中按 Esc 保留原值。
- 动效：开关位置变化立即给出反馈。从属设置仅在开启时可用，计划提醒时刻与选择同步。
- 搭配：适合总开关与少量从属偏好配对。保存偏好与向系统实际派发通知分别处理。
- Android：Switch 独立保存 enabled、minutes，切换时把两值交给宿主。菜单取消不会提交新的提前量。

[查看预览](https://forxd.github.io/android-app-design/components/#departure-reminder) · [Google Calendar · 更改活动通知](https://support.google.com/calendar/answer/37242?hl=en) · [DepartureReminder](../assets/components/controls/TripSchedule.kt)

## 按住对照原片

在河口风景原片上试用银盐、暖印和青调。

- 操作：切换预设，按住照片查看原片，松手或滑出恢复；也可用对照按钮，确认后保存。
- 动效：保留同一构图和裁切，变化只发生在影调。取消查看后回到当前校样。
- 搭配：短暂检查用按住手势，长时间对照和读屏操作保留显式开关。
- Android：Painter 接真实素材，ColorMatrix 应用色调；取消、抬手与失焦都结束暂览，明确保存才回调。

[查看预览](https://forxd.github.io/android-app-design/components/#photo-proof) · [Apple Photos · 编辑与对比原片](https://support.apple.com/en-gb/guide/iphone/iphb08064d57/ios) · [PhotoProof](../assets/components/controls/PhotoProof.kt)

## 联动人数步进器

为北岸渡线的六个预约名额分配成人和儿童。

- 操作：增减两类乘客；至少保留一名成人。总数到六时两行同时停用增加。撤销恢复上次调整。
- 动效：数字与船票上的座位标记同步。到达边界时保留可用的反向操作。
- 搭配：多种数量共享容量时，合计和剩余名额在同一张票上可见。
- Android：同一状态拥有成人、儿童和容量，每次修改先保存上一步；从总数推导两个按钮的可用状态。

[查看预览](https://forxd.github.io/android-app-design/components/#guest-stepper) · [Airbnb · 将成人与儿童人数加入预订](https://www.airbnb.com/help/article/433) · [GuestStepper](../assets/components/controls/GuestStepper.kt)
