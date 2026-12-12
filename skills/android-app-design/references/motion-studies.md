# 动效原作与 Android 改编

按交互任务选一种主动作。在网页里操作、打断和反向执行，再将 Kotlin 示例接入宿主状态。各篇的时长与参数属于本库改编。

## 场景搭配

| App 与时刻 | 主动作 | 搭配与边界 |
| --- | --- | --- |
| 空间交互 · 数值控制 | 粒子聚合（particle-core）或空间光场（light-field） | 滑杆直接控制形态与波源。暂停后保留手动操作，静态读数与图形同步。 |
| 影视 · 选片到海报详情 | 星图原位放大（contact-zoom）维持同一张海报 | 详情文字稍后显现。退出时回到选中的海报；若原项已离屏，用淡出收尾。 |
| 播客 · 管理接下来要听的节目 | 播放队列重排（crate-order）让相邻项目让位 | 播放中条目保持 ID 和进度。给 TalkBack 提供上移和下移。 |
| 阅读 · 查找正文 | 光笔摘句（ink-trace）只描出当前命中 | 翻到下一处后保持阅读位置，静态底色同时指示当前命中。 |
| 编辑工具 · 改变模式或调参 | 矢量铸形（glyph-forge）或照片水平校正（field-dial） | 用定点变形表示模式，用刻度表示连续值。数值和当前工具应始终可读。 |
| 效率清单 · 就地插入 | 拖放插入任务（drop-insert） | 候选落点与实际写入分开。松手才提交，按键和点击也能完成。 |
| 绘画 · 校正笔触 | 停笔整圆（quick-circle） | 给停笔留出时间。保留原始笔迹，允许撤回，未闭合的线段保留手绘形状。 |
| 资讯 · 预览外链 | 链接浮层预览（peek-window） | 原页位置和焦点留下可返回的锚点，展开才进入完整目标页。 |
| 运动与统计 · 数值更新 | 里程滚轮（digit-drift） | 锚定单位与图表；频繁更新时合并到可读节奏，减少动画时直接替换。 |

## 选择与验证

先写出起点、终点和运动中保持可识别的对象，再从下面选择案例。让原作回答一个具体问题，例如抽屉如何在两个停靠点间交接。落地时写明手势阈值、取消与中断、反向路径，以及减少动态效果后的等价状态。在目标 Android 设备上验证触控、TalkBack 与帧时间。

## 实时图形

### 粒子聚合 · Particle Core

Phantom 把肖像拆成三维点云，让滚动驱动散开与重组。轮廓已经换了，每个亮点的运动仍能被眼睛追踪。 适合在空间数据预览中对比两种布局。复用同一组点的坐标，只更新插值和投影。低性能设备可减少点数，开启减少动态效果时默认停止自转。

网页将 2,400 个点按黄金角排在球面上。展开时，每个点移向一条旋臂，深度同时影响亮度和大小。点按切换用 720 毫秒，拖动可随时接手。

[Phantom Studios · Phantom.land · 3D Face Particle System](https://tympanus.net/codrops/2025/06/30/invisible-forces-the-making-of-phantom-lands-interactive-grid-and-3d-face-particle-system/) · [在线操作](https://forxd.github.io/android-app-design/#motion/particle-core) · [Compose 示例](../assets/motion/field/ParticleCore.kt)

### 空间光场 · Light Field

Three.js 的点阵波浪用两组方向不同的周期运动形成一片连续曲面。点的间距和大小变化，给平面画布带来纵深感。 用作合成器的声音空间预览时，让声像滑杆和波源共用同一个值。保留数值读数，暂停时冻结时间，手动调节仍然有效。

拖动时波源直接跟随手指。离波源越远，起伏越弱。网页中前排光点随透视放大，点按方向按钮可在 720 毫秒内切换到另一端。

[Three.js · WebGL · Particles Waves](https://threejs.org/examples/webgl_points_waves.html) · [在线操作](https://forxd.github.io/android-app-design/#motion/light-field) · [Compose 示例](../assets/motion/field/LightField.kt)

## 空间转场

### 星图原位放大 · Orbital gallery

PhotoSwipe 从选中的缩略图开始放大。背景先暗下来，图像边缘逐渐展开。收起时，照片沿原路回到对应的格子。 预览相册时，用图片 ID 记录起点。返回前重新测量这个格子，列表已滚动时仍能对齐。起点已离屏就让大图淡出。

画框在 720 毫秒内改变位置和尺寸，图像始终按原比例裁切。展开过半再显示标题。中途再点，照片会从当前大小收回。

[Dmytro Semenov · PhotoSwipe — opening from cropped thumbnails](https://photoswipe.com/) · [在线操作](https://forxd.github.io/android-app-design/#motion/contact-zoom) · [Compose 示例](../assets/motion/spatial/ContactZoom.kt)

### 棱片换景 · Prism shutter

Codrops 的 Slicebox 把照片切成一列列棱柱，每根的相邻面都藏着下一张照片。棱柱依次翻转，最后合成一幅完整画面。 适合手动切换章节封面。先确定整张图的裁切位置，再给每片划定显示范围。这样星环能在接缝处连成一条弧线。

六片依次转过 90°，整次点按过渡约 970 毫秒。网页用透视和阴影表现侧面，Compose 示例按转角计算相邻两面的可见高度。

[Manoela Ilic / Codrops · Slicebox — A fresh 3D image slider](https://tympanus.net/Development/Slicebox/) · [在线操作](https://forxd.github.io/android-app-design/#motion/prism-shutter) · [Compose 示例](../assets/motion/spatial/PrismShutter.kt)

### 星图翻页 · Space atlas

Codrops 的硬壳书封面绕左边缘向外转，内页稍晚跟上。合上时顺序反过来，封面最后落下。 从书架进入图鉴时，让封面和内页共用一条书脊。竖屏上翻开的同时把书向右移、稍微缩小，给展开的页面留出空间。

一次开合约 720 毫秒。封面转过 157°，两张内页错开起步，分别转过 130° 和 104°。网页支持拖动反向翻页。

[Marco Barría / Codrops · Animated Books with CSS 3D Transforms — Hardcover](https://tympanus.net/Development/AnimatedBooks/) · [在线操作](https://forxd.github.io/android-app-design/#motion/spine-fold) · [Compose 示例](../assets/motion/spatial/SpineFold.kt)

### 唱片透视架 · Record coverflow

Swiper 的 Coverflow 让两侧封面向内转动，中央封面正对视线。浏览时既能看清当前专辑，也能看到相邻两张的封面。 参考 Cover Flow 的浏览方式，用封面到屏幕中心的距离同时控制侧转角、缩放和前后顺序。标题随最近的一张封面更新。

每偏离一个位置多侧转 40°。松手时按末段速度预测落点，约 410 毫秒滑到中央。再按住可接管滑动，取消手势则回到起始专辑。

[Vladimir Kharlampidi / Swiper · Swiper — Effect coverflow](https://swiperjs.com/demos/240-effect-coverflow/core) · [在线操作](https://forxd.github.io/android-app-design/#motion/record-coverflow) · [Compose 示例](../assets/motion/spatial/RecordCoverflow.kt)

### 星际视差窗 · Orbital parallax

parallax.js 把同一次指针移动分配给不同图层。近景扫过很长一段，远景几乎不动，平面画面因此有了纵深。 给每一层设置单独的位移系数，移动越多的图层越需要在屏幕外留出余量。把标题和角度读数固定在屏幕上，拖动时更易辨认。

近处星球位移最大，星环移动它的 48%，远处卫星为 19%，星空为 7%。点按切换约 680 毫秒。Compose 示例用山湖和帆船演示同一原理。

[Matthew Wagerfield & Claudio Guglieri · parallax.js — interactive scene](https://matthew.wagerfield.com/parallax/) · [在线操作](https://forxd.github.io/android-app-design/#motion/depth-window) · [Compose 示例](../assets/motion/spatial/DepthWindow.kt)

## 手势操控

### 港湾路线抽屉 · Harbor sheet

Vaul 的地图抽屉随手指移动。拖过顶端后，同样的手势只能拉动很短一段。即使松手位置相同，速度不同也可能停在不同高度。 收起时保留全程距离和时长，半展开时显示沿途照片，完全展开后列出每一站。拖动卡片时，地图跟着调整，让终点始终可见。

越过上下边界后，卡片只移动手指位移的 15%。松手时按当前速度估算 75 毫秒后的位置，再吸附到最近一档。

[Emil Kowalski · Vaul · Building a drawer component / Snap points](https://emilkowal.ski/ui/building-a-drawer-component#snap-points) · [在线操作](https://forxd.github.io/android-app-design/#motion/harbor-sheet) · [Compose 示例](../assets/motion/tactile/HarborSheet.kt)

### 滑动切换车票 · Transit wallet

在 Sonner 的演示里，快速一甩就能移走通知。慢慢拖动则要走得更远，否则通知会回到原位。 让乘客先看清出发站、到达站和发车时间。拖动前面的车票，后面的票就跟着上移。只有前一张完全离场才切换票号，滑走的票仍可翻回。

Compose 示例中，横移超过 80 dp 即可换票。短甩需同时满足位移超过 6 dp、速度超过 550 dp/s，否则车票回弹。

[Emil Kowalski · Sonner · Building a toast component / Swiping](https://emilkowal.ski/ui/building-a-toast-component#swiping) · [在线操作](https://forxd.github.io/android-app-design/#motion/swipe-pass) · [Compose 示例](../assets/motion/tactile/SwipePass.kt)

### 播放队列重排 · Up next

Motion 的排序示例中，拿起 01 时它会略微放大。拖着它越过 02，后者就先移到第一位，让人能在松手前看清新顺序。 把当前曲目和待播列表分开，用曲目 ID 跟踪播放进度。重排时显示目标序号，取消则恢复原顺序，松手后再把新顺序交给播放器。

越过半个行距，相邻曲目就会给手中的条目让位。网页预览还会按拖动距离改变封面曲线，开启减少动态效果后封面保持静止。

[Matt Perry / Motion · Multidimensional reorder](https://motion.dev/examples/react-reorder-grid) · [在线操作](https://forxd.github.io/android-app-design/#motion/crate-order) · [Compose 示例](../assets/motion/tactile/CrateOrder.kt)

### 照片水平校正 · Field level

Fractional Slider 把指针固定在中央，让刻度从下方滑过。手指一反向，刻度就跟着反向，靠近两端的刻线逐渐淡出。 旋转照片时，网格和水平线固定不动。网页预览按旋转角度放大照片，避免四角露白。回到零度时参考线变绿，点「回正」也能直接归零。

Compose 示例中，刻度每移动 9 dp，照片转动 1°。可调范围为 −18° 到 18°，松手时吸附到最近的半度。

[Rauno Freiberg · Fractional Slider](https://rauno.me/craft/fractional-slider) · [在线操作](https://forxd.github.io/android-app-design/#motion/field-dial) · [Compose 示例](../assets/motion/tactile/FieldDial.kt)

### 长按封存影集 · Hold to archive

Hold to Delete 用从左到右的填色表示按住的时长。按得越久，填色越满。提前松开，颜色就退回起点。 进度环在照片中央，按住底部按钮时也能看见。松手或移出按钮就取消，完成后仍能取出照片。键盘用户可以按住空格或回车确认。

完整长按需要 940 毫秒。照片随进度叠合，提前松开会在 170 毫秒内复位。开启减少动态效果后，保留确认时长和进度反馈。

[Emil Kowalski · Hold to Delete · The Easing Blueprint / Linear](https://animations.dev/learn/animation-theory/the-easing-blueprint#linear) · [在线操作](https://forxd.github.io/android-app-design/#motion/hold-archive) · [Compose 示例](../assets/motion/tactile/HoldArchive.kt)

## 状态反馈

### 里程滚轮 · Distance Drum

点 NumberFlow 的 Shuffle，逐位观察数字。变动的数字在各自的列里滚动，没变的数字留在原位。 徒步记录跨过 100 公里时，用固定列宽保持小数点对齐。网页还让光点沿海拔图前进。Compose 示例专注于里程读数，读屏只播报最终值。

五列数字从左到右依次滚动，相邻列相差约 22 毫秒。总时长 790 毫秒。中途再点一次，数字会从当前位置反向滚回。

[Maxwell Barvian · NumberFlow · Shuffle](https://number-flow.barvian.me/) · [在线操作](https://forxd.github.io/android-app-design/#motion/digit-drift) · [Compose 示例](../assets/motion/expressive/DigitDrift.kt)

### 矢量铸形 · Glyph Forge

SVG Morpheus 可以分别调整变形时长、旋转方式和缓动曲线。把速度放慢，就能看清旧图标的拐角如何移到新位置。 切换绘图工具时，沿同一方向配对两个轮廓的九个顶点，避免边线交叉。网页让阴影和选框一起移动，Compose 示例保留轮廓、投影和工具名。

整次变形用 760 毫秒。前半段轮廓转过 10°，后半段转回原角度，笔尖的细缝和圆孔才逐渐显现。

[Alex Kaul · SVG Morpheus · Icon selector](https://alexk111.github.io/SVG-Morpheus/) · [在线操作](https://forxd.github.io/android-app-design/#motion/glyph-forge) · [Compose 示例](../assets/motion/expressive/GlyphForge.kt)

### 声纹脉冲 · Signal Bloom

调低 SiriWave 的振幅时，中部波峰变矮，两端仍贴近基线。曲线的波峰彼此错开，叠在一起也能看清走向。 预览用合成信号演示语音反馈，无需麦克风。Compose 绘制九条主曲线，网页在其间补入细线和光晕。接入真实音频时，可用平滑后的音量控制振幅。

一次脉冲持续约 1.6 秒，波形从中间展开，再逐渐收拢。连续触发会沿用上一帧的振幅和相位，避免波峰突然跳回起点。

[Flavio De Stefano (kopiro) · SiriWave · Classic waveform](https://kopiro.github.io/siriwave/) · [在线操作](https://forxd.github.io/android-app-design/#motion/signal-bloom) · [Compose 示例](../assets/motion/expressive/SignalBloom.kt)

### 光笔摘句 · Ink Trace

Rough Notation 在文字下方画出略有起伏的宽笔迹。遇到换行时，每一行单独落笔，行尾的空白不会被涂满。 夜间阅读时，用冷色底光突出摘句。Compose 示例用浅色背景和黄色笔迹，根据实际行宽和基线落笔。字号变化后，标记仍能对齐。

第一笔快到行尾时，第二笔就从下一行开头出发。两行约 980 毫秒画完。中途清除时，擦除时间随已画出的长度缩短。

[Preet Shihn · Rough Notation · Highlight / Multiple lines](https://roughnotation.com/) · [在线操作](https://forxd.github.io/android-app-design/#motion/ink-trace) · [Compose 示例](../assets/motion/expressive/InkTrace.kt)

### 通知抽屉 · Render Queue

Sonner 把旧通知叠在新通知后面，只露出边缘。鼠标移上去，卡片逐张分开，旧消息才完整露出。 云渲染分好几步，点开通知就能核对每步的完成时间。Compose 示例用同一套手势展示印务进度，收起时只向读屏软件提供最新一条。

最新通知固定在最下方。先露出「预览已生成」，约 63 毫秒后「素材已同步」开始上移。到 790 毫秒时，三张卡片等宽排开。

[Emil Kowalski · Sonner · Toast stack / Expand](https://sonner.emilkowal.ski/) · [在线操作](https://forxd.github.io/android-app-design/#motion/notice-fan) · [Compose 示例](../assets/motion/expressive/NoticeFan.kt)

## 产品交互 · 清单

### 拖放插入任务 · Drop to insert

在 Things 里拖出加号，任务列表会先让出一行。松手时新任务就出现在空位里，省去新建后再排序的步骤。 拖动时只预览插入位置。把加号拖出清单再松手即可取消。接入 Compose 时，等用户确认后再保存新任务和位置。

拖动加号时，清单显示虚线框，空位下方的任务用 230 毫秒向下移开。松手后，新任务在原来的虚线框处亮起，加号回到原位并变成撤销按钮。

[Cultured Code · Things 3 · Magic Plus](https://culturedcode.com/things/support/articles/2803582/) · [在线操作](https://forxd.github.io/android-app-design/#motion/drop-insert) · [Compose 示例](../assets/motion/product/DropInsert.kt)

## 产品交互 · 绘画

### 停笔整圆 · Quick Circle

在 Procreate 里，画完轮廓后继续按住，线条就会贴合几何形状。画出椭圆后，用另一根手指轻触可将它约束为正圆。 绘画工具只校正接近闭合的圆。笔迹太小、太扁或缺口太大时保留原样。校正时保留原始坐标和压感，方便一键还原。

停笔 440 毫秒后开始校正。每个采样点沿半径移到圆周上，耗时约 330 毫秒。还原时沿原路退回。

[Procreate · Procreate Handbook · QuickShape（含官方示范视频）](https://help.procreate.com/procreate/handbook/guides/quickshape) · [在线操作](https://forxd.github.io/android-app-design/#motion/quick-circle) · [Compose 示例](../assets/motion/drawing/QuickCircle.kt)

## 产品交互 · 导航

### 链接浮层预览 · Link peek

Arc 从固定标签打开链接时，在浮层周围留出原页边缘。关闭浮层就能接着读，想细看时还可以把预览展开成独立标签。 阅读页保留原文和阅读位置。预览时把焦点移到「展开」，展开后移到「返回日志」。从任一状态返回，焦点都回到原链接。

预览从链接方向放大，打开用 360 毫秒，收回用 210 毫秒。展开时同一张卡片逐渐铺满屏幕，圆角在 480 毫秒内消失。

[The Browser Company / Arc · Arc Browser | Introducing Peek, with Ben](https://www.youtube.com/watch?v=OOKMLMTroMo) · [在线操作](https://forxd.github.io/android-app-design/#motion/peek-window) · [Compose 示例](../assets/motion/navigation/PeekWindow.kt)
