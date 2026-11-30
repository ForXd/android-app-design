# 动效原作与 Android 改编

按交互任务选一种主动作。在网页里操作、打断和反向执行，再将 Kotlin 示例接入宿主状态。各篇的时长与参数属于本库改编。

## 场景搭配

| App 与时刻 | 主动作 | 搭配与边界 |
| --- | --- | --- |
| 影视 · 选片到海报详情 | 底片放大（contact-zoom）维持同一张海报 | 详情文字稍后显现。退出时回到选中的海报；若原项已离屏，用淡出收尾。 |
| 播客 · 管理接下来要听的节目 | 拖动队列（crate-order）让相邻项目让位 | 播放中条目保持 ID 和进度。给 TalkBack 提供上移和下移。 |
| 阅读 · 查找正文 | 手绘标注（ink-trace）只描出当前命中 | 翻到下一处后保持阅读位置，静态底色同时指示当前命中。 |
| 编辑工具 · 改变模式或调参 | 图标变形（glyph-forge）或刻度拖动（field-dial） | 用定点变形表示模式，用刻度表示连续值。数值和当前工具应始终可读。 |
| 效率清单 · 就地插入 | 拖入空隙（drop-insert） | 候选落点与实际写入分开。松手才提交，按键和点击也能完成。 |
| 绘画 · 校正笔触 | 停笔整圆（quick-circle） | 给停笔留出时间。保留原始笔迹，允许撤回，未闭合的线段保留手绘形状。 |
| 资讯 · 预览外链 | 链接先窥（peek-window） | 原页位置和焦点留下可返回的锚点，展开才进入完整目标页。 |
| 运动与统计 · 数值更新 | 数字滚轮（digit-drift） | 锚定单位与图表；频繁更新时合并到可读节奏，减少动画时直接替换。 |

## 选择与验证

先写出起点、终点和运动中保持可识别的对象，再从下面选择案例。让原作回答一个具体问题，例如抽屉如何在两个停靠点间交接。落地时写明手势阈值、取消与中断、反向路径，以及减少动态效果后的等价状态。在目标 Android 设备上验证触控、TalkBack 与帧时间。

## 空间转场

### 底片连续放大 · Contact sheet zoom

原作的裁切缩略图沿同一条路径扩展成灯箱，边缘先移动，背景逐渐压暗，关闭时影像回到原来的格子。 在影视发现页中为片单海报与详情主图绑定同一名称。Compose 独立示例插值图片容器的位置、宽高和遮罩，调用方可传入照片。

720 ms · 共享边界与裁切

[Dmytro Semenov · PhotoSwipe — opening from cropped thumbnails](https://photoswipe.com/) · [在线操作](https://forxd.github.io/android-app-design/#motion/contact-zoom) · [Compose 示例](../assets/motion/spatial/ContactZoom.kt)

### 棱片换景 · Prism shutter

原作让一张连续图片短暂分裂成多个立体截面。下一张画面在相邻面上，翻面产生的暗部使接缝在运动中可见，结束后又拼成一张图。 把画面等分并共用源图坐标，用每片的延迟、四分之一圈角度和明暗重建一张图。适合由用户触发的章节封面切换。

970 ms · 6 片错相翻面

[Manoela Ilic / Codrops · Slicebox — A fresh 3D image slider](https://tympanus.net/Development/Slicebox/) · [在线操作](https://forxd.github.io/android-app-design/#motion/prism-shutter) · [Compose 示例](../assets/motion/spatial/PrismShutter.kt)

### 书脊翻页 · Field notes fold

原作的硬封沿固定书脊向外翻，各内页以不同角度和速度跟进。合上时，书页和封面的顺序倒转。 封面与内页共用左侧铰点；先展开封面，再带出两页纸。整本略向右补位，让左侧空间能容纳展开的封面。

720 ms · 左侧铰接与逐页延迟

[Marco Barría / Codrops · Animated Books with CSS 3D Transforms — Hardcover](https://tympanus.net/Development/AnimatedBooks/) · [在线操作](https://forxd.github.io/android-app-design/#motion/spine-fold) · [Compose 示例](../assets/motion/spatial/SpineFold.kt)

### 唱片透视架 · Record coverflow

原作滚动时，两侧图片有明显透视缩短。移入中间的图片逐渐正面朝向观者，另一张同时转向侧面，中心始终是视觉落点。 让封套横移、旋转、缩放和绘制顺序都由滑动位置连续决定；松手吸附到最近的唱片，并支持辅助按钮。

拖动跟手 · 410 ms 吸附

[Vladimir Kharlampidi / Swiper · Swiper — Effect coverflow](https://swiperjs.com/demos/240-effect-coverflow/core) · [在线操作](https://forxd.github.io/android-app-design/#motion/record-coverflow) · [Compose 示例](../assets/motion/spatial/RecordCoverflow.kt)

### 夜航视差窗 · Blue hour parallax

原作的浮动场景中，远处部分几乎停在原位，前景绳索和景物移动更远。同一次指针运动带出多个不同的位移量。 横向和纵向拖动改变一个虚拟视点。把月亮、山脊、水面、船和栏杆按深度分别偏移，在小屏保留可控的强度。

直接操控 · 680 ms 视角过渡

[Matthew Wagerfield & Claudio Guglieri · parallax.js — interactive scene](https://matthew.wagerfield.com/parallax/) · [在线操作](https://forxd.github.io/android-app-design/#motion/depth-window) · [Compose 示例](../assets/motion/spatial/DepthWindow.kt)

## 手势操控

### 港湾路线抽屉 · Harbor sheet

Vaul 的地图抽屉在拖动时直接跟随手指，越过顶端后阻力上升，释放速度会改变最终停靠点。 把海岸地图留在背景，路线卡用三个高度分别承载地名、里程和行程详情。

拖动不补间，越界位移折算为 15%；松手投影速度后取最近档位，背景随进度变化。

[Emil Kowalski · Vaul · Building a drawer component / Snap points](https://emilkowal.ski/ui/building-a-drawer-component#snap-points) · [在线操作](https://forxd.github.io/android-app-design/#motion/harbor-sheet) · [Compose 示例](../assets/motion/tactile/HarborSheet.kt)

### 惯性滑出票夹 · Transit wallet

Sonner 的作者录屏展示了短距离快速滑动也能移出通知；较慢的拖动需要足够距离，后一层随后补位。 转为通勤票夹，票面跟手偏转，分别印成杏黄、橘色和海盐绿，已检票的车票轮换到末尾。

松手用距离或瞬时速度决定去留，保留不足阈值时的恢复路径；下一张恢复正面位置。

[Emil Kowalski · Sonner · Building a toast component / Swiping](https://emilkowal.ski/ui/building-a-toast-component#swiping) · [在线操作](https://forxd.github.io/android-app-design/#motion/swipe-pass) · [Compose 示例](../assets/motion/tactile/SwipePass.kt)

### 唱片队列让位 · Record crate

原作中的编号块被拿起后放大。拖着 01 跨过 02，邻项先让出位置，松开后顺序变为 02、01、03。 把二维色块改成单轴唱片队列。抬起的唱片有更深的投影，邻项滑动让位，排序结果可提交给播放器。

用条目中线决定插入位置，活动条目始终贴住手指，相邻条目以阻尼过渡滑到新槽位。

[Matt Perry / Motion · Multidimensional reorder](https://motion.dev/examples/react-reorder-grid) · [在线操作](https://forxd.github.io/android-app-design/#motion/crate-order) · [Compose 示例](../assets/motion/tactile/CrateOrder.kt)

### 取景水平刻度 · Field level

Fractional Slider 在固定的中心读数下平移细分刻度，反向拖动立即反向，边缘刻度淡出。 将滑尺连接到取景旋转。水平线留在中央，对照片身和实际角度，可做小幅地平线修正。

每 9 个画布像素相当于一度；追踪期间持续更新，松手吸附到最近半度，行程夹在正负 18 度内。

[Rauno Freiberg · Fractional Slider](https://rauno.me/craft/fractional-slider) · [在线操作](https://forxd.github.io/android-app-design/#motion/field-dial) · [Compose 示例](../assets/motion/tactile/FieldDial.kt)

### 长按封存底片 · Archive proof

Hold to Delete 随按住时长从左向右线性揭开第二层按钮，未满时松手，颜色回到起始状态。 把有后果的删除改成可逆的底片归档。暗房接触印样在完成时收拢，底片仍然可以取出。

连续按满 940 毫秒提交，缩短按压只回退填充，回退用 170 毫秒。减少动态效果时确认时长仍保留。

[Emil Kowalski · Hold to Delete · The Easing Blueprint / Linear](https://animations.dev/learn/animation-theory/the-easing-blueprint#linear) · [在线操作](https://forxd.github.io/android-app-design/#motion/hold-archive) · [Compose 示例](../assets/motion/tactile/HoldArchive.kt)

## 状态反馈

### 里程滚轮 · Distance Drum

NumberFlow 的 Shuffle 会让数字按位卷动；小数点与单位有自己的位置，未变化的位不会陪跑。 把滚动窗口放在步行统计里。整数与小数在固定列中分别进位，读数更新时路线图保持安静。

旧位与新位在同一裁切窗内上下接力。列错开约 20 毫秒，790 毫秒后落定。

[Maxwell Barvian · NumberFlow · Shuffle](https://number-flow.barvian.me/) · [在线操作](https://forxd.github.io/android-app-design/#motion/digit-drift) · [Compose 示例](../assets/motion/expressive/DigitDrift.kt)

### 矢量铸形 · Glyph Forge

SVG Morpheus 切换图标时，同一条轮廓在中途重排；旋转、缓动和时长可单独控制。 为绘图 App 设计指针和钢笔两种工具。外轮廓连续变形，笔尖接近成形时才出现内部的开缝。

九个按顺时针配对的顶点插值，途中轻转 10°，约 760 毫秒完成。

[Alex Kaul · SVG Morpheus · Icon selector](https://alexk111.github.io/SVG-Morpheus/) · [在线操作](https://forxd.github.io/android-app-design/#motion/glyph-forge) · [Compose 示例](../assets/motion/expressive/GlyphForge.kt)

### 声纹脉冲 · Signal Bloom

SiriWave 的 Classic 演示调低 amplitude 后，中部波峰明显收窄，两端继续靠拢基线；叠线保有各自相位。 在语音输入的交互预览中用一次合成脉冲说明系统正在接收。本例不录音；接真实输入时可用平滑后的音量驱动包络。

九条相位不同的曲线共享端点包络。一次脉冲约 1.6 秒，从待机振幅抬升后回落。

[Flavio De Stefano (kopiro) · SiriWave · Classic waveform](https://kopiro.github.io/siriwave/) · [在线操作](https://forxd.github.io/android-app-design/#motion/signal-bloom) · [Compose 示例](../assets/motion/expressive/SignalBloom.kt)

### 纸上留痕 · Ink Trace

Rough Notation 的 Highlight 用带轻微起伏的宽笔迹覆盖文字背景；多行示例会为各行分别落笔。 缩短为阅读器的搜索命中提示。只在从结果跳入正文时画一次，打开目录或调整字号时保留静态标记。

每一行按真实行宽测量，第一笔接近尾端时第二笔开始，约 980 毫秒成形。减少动态时直接着色。

[Preet Shihn · Rough Notation · Highlight / Multiple lines](https://roughnotation.com/) · [在线操作](https://forxd.github.io/android-app-design/#motion/ink-trace) · [Compose 示例](../assets/motion/expressive/InkTrace.kt)

### 通知抽屉 · Print Desk Inbox

Sonner 连续生成通知时旧消息压在前景消息后方；悬停过渡到展开态后，每条消息之间留出实际行距。 将短暂 toast 改成可回看的印务消息。点击可切换，触屏与键盘可以访问同一组内容。

最新消息固定在底部。较早的卡片按层深移动并摊平，整组在 790 毫秒内展开。

[Emil Kowalski · Sonner · Toast stack / Expand](https://sonner.emilkowal.ski/) · [在线操作](https://forxd.github.io/android-app-design/#motion/notice-fan) · [Compose 示例](../assets/motion/expressive/NoticeFan.kt)

## 产品交互 · 清单

### 拖到哪，插到哪 · Drop to insert

Things 的 Magic Plus 离开原位后由手指直接控制。列表先让出一行，松手时新任务就在那个位置出现。 把这个动作移到采样计划清单。拖动只改变候选位置，松手才写入；拖出清单或按 Esc 取消。点按加号也能选位置。

加号 1∶1 跟手，相邻行用 230 ms 减速让位。落位后强调新条目，减少动态效果时立即排好。

[Cultured Code · Things 3 · Magic Plus](https://culturedcode.com/things/support/articles/2803582/) · [在线操作](https://forxd.github.io/android-app-design/#motion/drop-insert) · [Compose 示例](../assets/motion/product/DropInsert.kt)

## 产品交互 · 绘画

### 停笔整圆 · Quick Circle

Procreate 的官方演示中，笔尖在轮廓末端保持接触，手绘路径随即贴合几何边线。其手册另说明，椭圆可用第二指约束为正圆。 将这套手势缩成一个近圆练习：停笔校正，保存原始笔迹及压力。未闭合、偏离圆形或尺寸太小的笔迹原样保留；按钮提供等价操作。

笔迹跟随指尖，静止约 440 毫秒后，把每个采样点沿半径移向拟合圆，约 330 毫秒落定。还原沿相同点列返回。

[Procreate · Procreate Handbook · QuickShape（含官方示范视频）](https://help.procreate.com/procreate/handbook/guides/quickshape) · [在线操作](https://forxd.github.io/android-app-design/#motion/quick-circle) · [Compose 示例](../assets/motion/drawing/QuickCircle.kt)

## 产品交互 · 导航

### 链接先窥 · Link peek

Arc 官方演示从原来的固定标签打开链接，目标内容以浮层出现，原页的边缘依然可见。关闭浮层就回到原处；需要长读时，展开可把内容转成独立标签。 把这个决策点移到 Android 阅读页的地点链接上。正文在预览期间保留，关闭后焦点回到原链接；展开时让同一份内容扩展到整页，再用返回键退出。

360 ms 打开 · 210 ms 关闭 · 480 ms 提升

[The Browser Company / Arc · Arc Browser | Introducing Peek, with Ben](https://www.youtube.com/watch?v=OOKMLMTroMo) · [在线操作](https://forxd.github.io/android-app-design/#motion/peek-window) · [Compose 示例](../assets/motion/navigation/PeekWindow.kt)
