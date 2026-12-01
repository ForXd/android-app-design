# 内容与布局

根据任务与状态选择组件。网页中的交互和动效参数是本库的 Android 改编。

## 吸附式照片卷

浏览同一组摄影作品，主图与缩略图需要始终指向同一张。

- 操作：横滑大图、点击缩略图，或用左右箭头切换，观察当前位置与图注。
- 动效：参考 Apple 照片在原图和缩略图间同步浏览。此处让每次滚动吸附到一帧，以最终落点更新图注。
- 搭配：用于影集、房源或影视剧照。翻图时保持标题区高度，首尾停住。
- Android：HorizontalPager 以 settledPage 对齐图注和缩略图；点击缩略图只发起一次翻页。

[查看预览](https://forxd.github.io/android-app-design/components/#photo-reel) · [Apple 照片 · 浏览照片与缩略图](https://support.apple.com/guide/iphone/view-photos-and-videos-iph3d267610/ios) · [PhotoReel](../assets/components/content/PhotoDesk.kt)

## 网格与清单重排

同一批素材既要靠画面挑选，也要按名称和档案信息核对。

- 操作：先选中一张照片，再切换「清单 / 网格」，观察它的位置和选中标记。
- 动效：参考 Google Drive 的双视图。这里为条目保留稳定 ID，以短距离位移交代重排，减少动态时直接就位。
- 搭配：用于素材库、网盘或收藏夹。视图切换与排序分别保存，返回时可按选中 ID 定位。
- Android：一个 LazyVerticalGrid 同时承载单列和双列，复用同一组 key 与选择状态，条目用 animateItem 过渡。

[查看预览](https://forxd.github.io/android-app-design/components/#contact-layout) · [Google Drive · Android 的列表和网格](https://support.google.com/drive/answer/2375177?co=GENIE.Platform%3DAndroid&hl=en) · [ContactLayout](../assets/components/content/PhotoDesk.kt)

## 分组折叠清单

工作清单很长，需要同时看到章节概要和每组已完成的数量。

- 操作：勾选一个拍摄任务，折叠分组，再展开确认任务状态。
- 动效：参考 Apple 提醒事项按组收起。这里固定组头，只让组内内容展开；箭头随展开状态旋转，完成计数保留。
- 搭配：搭配长表单、拍摄计划或阅读目录。同屏可展开多组，避免查看下组时丢失对照位置。
- Android：按组保存展开状态，任务勾选用稳定标识独立持有。AnimatedVisibility 控制内容高度。

[查看预览](https://forxd.github.io/android-app-design/components/#section-fold) · [Apple 提醒事项 · 按章节整理清单](https://support.apple.com/en-gb/guide/iphone/iph82596cb20/26/ios/26) · [SectionFold](../assets/components/content/PhotoDesk.kt)

## 影像对比分割线

核对同一画面的两种调色，需要准确比较同一位置的细节。

- 操作：拖动影像上的分割线；键盘聚焦后可用方向键比较，也可一键居中。
- 动效：参考 WordPress 的图像对比块。两份画面对齐，拖动只改变裁切边界，两端都能完整查看。
- 搭配：用于调色、修图、地图时相对照。分割线两边给出文字标签，比较的图要使用同一裁切。
- Android：对上层 Painter 的绘制区域进行 clipRect，按同一比例显示下方画面，Slider 提供辅助操作。

[查看预览](https://forxd.github.io/android-app-design/components/#proof-divider) · [WordPress · Image Compare](https://wordpress.com/support/wordpress-editor/blocks/image-compare-block/) · [ProofDivider](../assets/components/content/PhotoDesk.kt)

## 双击放大与平移

查看成片的局部细节，放大后还能找回完整构图。

- 操作：双击灯塔或用双指缩放，放大后拖动画面。也可用加减按钮和键盘方向键移动。
- 动效：参考 Apple 的双击照片放大及双指缩放。此处以触点为中心变焦，将平移限制在图像边界，回到原始倍率时归中。
- 搭配：适合海报、商品细节和摄影。把图库翻页留给上一级，在已放大状态优先处理图片内拖动。
- Android：BoxWithConstraints 获取画框边界，手势与按钮共用一组缩放和平移状态；graphicsLayer 只更新图层。

[查看预览](https://forxd.github.io/android-app-design/components/#detail-loupe) · [Apple · 照片中的双击和双指缩放](https://support.apple.com/en-ie/guide/iphone/iph75e97af9b/ios) · [DetailLoupe](../assets/components/content/PhotoDesk.kt)

## 侧滑揭示行操作

为单个底片加星或移除星标时，保留列表上下文。

- 操作：左划一行露出「加星」，点按钮才会标记。向右收起，也可用更多按钮打开。
- 动效：参考 Apple 邮件用侧滑露出标旗动作。此处只在超过阈值时停靠；松手后仍需确认才改变星标。
- 搭配：适合频繁的行操作。纵向滚动优先，更多按钮及 Esc 提供相同的展开与收起。
- Android：水平拖动只调整前景行的位置；状态写入放在动作按钮的回调中。

[查看预览](https://forxd.github.io/android-app-design/components/#swipe-tools) · [Apple 邮件 · 滑动作标记](https://support.apple.com/en-gb/104971) · [SwipeTools](../assets/components/content/LocationDesk.kt)

## 吸顶分组与快速索引

勘景地按区域分组，滚动长清单时需要看清当前分区，并能直接跳到远处。

- 操作：滚动地名，观察组头如何交替吸顶；再点右侧「南港」跳到对应的一组。
- 动效：参考 Android 的联系人分组示例。组头由下一组推离，同一个实际滚动位置同时决定索引的高亮。
- 搭配：适合联系人、章节、曲目或场地清单。分组稳定时使用；定位和选择具体条目保持为两个动作。
- Android：LazyColumn 的 stickyHeader 固定当前组头，快速索引滚动到目标组的实际索引。

[查看预览](https://forxd.github.io/android-app-design/components/#location-index) · [Android Developers · 联系人分组吸顶示例](https://developer.android.com/develop/ui/compose/lists#sticky-headers) · [LocationIndex](../assets/components/content/LocationDesk.kt)

## 上下划动审片卡

摄影师逐张处理同一卷底片，需要快速挑出保留的照片。Lightroom 在照片右侧上下滑动可入选或拒绝照片；本例将热区扩展到整张审片卡。

- 操作：向上滑动入选，向下滑动淘汰。先轻拖再松手看底片归位；用「撤回」重新审上一张，或聚焦照片用上下方向键。
- 动效：演示将选片方向映射到两种标记。位移超过画框高度 17% 时记录决定；未过阈值或收到取消事件，保留原片。
- 搭配：适合摄影审阅与有限数量的内容筛选。动作写入后保留撤回入口，结尾同时给出两种计数。
- Android：稳定顺序的 DeskPhoto 列表与可保存的决定串分开管理。拖动只更新图层偏移，在释放超过阈值时提交。

[查看预览](https://forxd.github.io/android-app-design/components/#proof-flag-deck) · [Adobe Lightroom · 移动端审片手势](https://helpx.adobe.com/lightroom/mobile/get-started/gesture-controls-in-lightroom-for-mobile.html) · [ProofFlagDeck](../assets/components/content/ProofFlagDeck.kt)

## 跟手的水平校正刻度盘

修图时需以固定参考线比较海平面倾角。Apple 照片在裁切工具内提供校正控制，并支持确认或取消修改。

- 操作：左右拖动刻度盘让照片旋转，也可用方向键调半度。点「应用」保存，再转动后点「取消」，回到刚应用的角度。
- 动效：刻度盘从中心指针下滑过，构图参考线保持固定。演示以 0.5° 为单位调整 ±15°，按画框比例放大照片以覆盖四角。
- 搭配：适合需要精确角度的图片编辑。将草稿与已应用角度分开，保留归零与微调按钮。
- Android：Canvas 刻度与 graphicsLayer 共用角度。根据旋转角和画框宽高比计算补偿比例，取消手势恢复拖前值。

[查看预览](https://forxd.github.io/android-app-design/components/#horizon-dial) · [Apple 照片 · 拉直影像与调整角度](https://support.apple.com/en-ca/guide/iphone/iph0f3ebb1dd/ios) · [HorizonDial](../assets/components/content/HorizonDial.kt)
