# Motion Atlas · Android 场景设计手册

为 coding agent 提供可安装的 **android-app-design** skill。它从完整的使用场景推导页面、状态、导航和动效，并提供可移植的 Jetpack Compose / Media3 示例。设计与开发者可以在静态文档站逐项操作，再查看设计理由、边界状态和 Kotlin 源码。

**[打开在线文档站](https://forxd.github.io/android-app-design/) · [下载完整 Skill](https://forxd.github.io/android-app-design/android-app-design.zip) · [Skill 入口](skills/android-app-design/SKILL.md)**

## 动效观察室

点页头的「全站搜索」，或使用 `⌘ K` / `Ctrl K`，可以同时查找动效作品、组件和场景案例。试试「续播」「导航」或「Procreate」。方向键选择结果，回车打开对应的手机预览。

需要按控件找方案时，打开[组件图鉴](https://forxd.github.io/android-app-design/components/)。同一页可切换[导航与路由](https://forxd.github.io/android-app-design/components/#navigation)、[按钮、输入与浮层](https://forxd.github.io/android-app-design/components/#controls)、[加载与反馈](https://forxd.github.io/android-app-design/components/#feedback)及[内容与布局](https://forxd.github.io/android-app-design/components/#content)。每例在模拟 Android 手机中操作，可切换横竖屏、重置并打开对应的 Kotlin 函数，并提供真实产品的参考链接。给 agent 挑选变体时，先读[组件选型与跨组件搭配](skills/android-app-design/references/components.md)。

首页有 20 个可操作的动效作品。拖动封面或进度条，观察一组图形如何依次转动。悬停、键盘聚焦或点卡片上的播放按钮即可预览作品。打开作品后可以亲手试用、切换横竖屏、半速回放，或查看原作与 Compose 源码。录像取自本站实现。

按动作分类、使用场景和关键词筛选后，可复制地址分享结果。例如[音乐播客中的动效](https://forxd.github.io/android-app-design/?app=audio#works)。在详情页用左右方向键切换作品。书签保存在当前浏览器中，切到「收藏」可集中查看。

从 [粒子聚合](https://forxd.github.io/android-app-design/#motion/particle-core)、[空间光场](https://forxd.github.io/android-app-design/#motion/light-field)、[Things 的拖放插入改编](https://forxd.github.io/android-app-design/#motion/drop-insert)、[立体切片转场](https://forxd.github.io/android-app-design/#motion/prism-shutter) 或 [声音波形](https://forxd.github.io/android-app-design/#motion/signal-bloom) 开始。给 agent 选择动作时可查阅[场景搭配与原作索引](skills/android-app-design/references/motion-studies.md)。

## 帧间影院 · 完整观看路径

[边操作边看设计规则](https://forxd.github.io/android-app-design/handbook.html#journey) 或[从发现页进入影院](https://forxd.github.io/android-app-design/scenes/cinema/#discover)。三个章节各有真实可播放的视频，分别是海岬灯塔、潮汐河口与夜港。画面由原创 AI 剧照剪辑，配原创合成环境声。可以选第二集《回流》、进入全屏、双击跳转或横拖查看本集对应画面，按住临时加速至 2×，调整倍速，再保存退出并从首页继续。讲解随影院状态切换，机内全屏转为横屏，退出时恢复先前方向和同一个播放器。

给 agent 实施时从 [整套影视交互的搭配规则](skills/android-app-design/references/cinema-journey.md) 开始。站点主导航、按钮、弹层及选中态共享 `docs/site.css` 中的主题变量。

## 场景库

| 场景 | 可以走通的路径 |
| --- | --- |
| [影视点播](skills/android-app-design/references/cinema.md) | 发现、搜索、详情、选集、收藏、播放控制、偏好、历史续播、下载管理、离线／失败恢复；可选资料、权益、投屏、片前广告和分享流程 |
| [播客收听](skills/android-app-design/references/audio.md) | 节目发现、节目单集、实际音频播放、队列管理、倍速、章节、睡眠定时与续听 |
| [长文阅读](skills/android-app-design/references/reader.md) | 书架、章节导航、阅读位置、排版主题、正文查找、书签与恢复 |
| [基础动效](skills/android-app-design/references/foundations.md) | 层叠卡片、收藏、分段切换、就地展开、撤销、底部筛选 |

文档站区分可操作预览、模拟流程与 Android 专项。影视样片为原创 AI 画面与合成环境音乐，节目音频与阅读文本也随站提供；研究来源链接用于解释交互决策。浏览器的下载队列演练不写入 Android 缓存，系统画中画、真实离线、音频焦点和设备级体验应在目标 App 中验收。资料、会员、投屏和广告提供模拟服务流程，分享可生成带集号与时间的真实链接。

## 给 agent 安装

[在调用示例中选择任务](https://forxd.github.io/android-app-design/handbook.html#skill)，可直接复制适用于影视、播客、阅读、组件选型或动效实现的指令。

解压下载包，或从仓库复制整个 `skills/android-app-design/`。在支持项目技能的 Codex 项目中，目标路径为 `.agents/skills/android-app-design/SKILL.md`；其他兼容 agent 使用对应的 skills 目录。开启新的会话，示例指令如下。

> 使用 $android-app-design 给现有 Android 影视 App 设计和实现选集、播放与地铁断网续播。沿用项目主题，说明生命周期、状态恢复以及小屏和平板的差异。

skill 自带 `references/` 和 `assets/`，安装后可离线使用。Kotlin 文件按场景组织，可从具体参考文档进入；采用宿主已有的数据源、权限与状态所有者。

## 本地维护与验证

```sh
python3 scripts/build_docs.py
python3 -m http.server 8000 --directory docs
```

打开 `http://localhost:8000/`。网页不依赖构建框架或远程媒体。案例元数据位于 `catalog/`，可交互的场景位于 `docs/scenes/`。同一份 Kotlin 源文件用于安装包、网页代码查看器与编译检查。更新场景后重新运行生成脚本，并提交脚本报告的全部生成文件。动效列表优先使用 `docs/motion/previews/wide/` 中的横向录像和封面。详情页慢放始终使用上级目录中的竖屏录像。

站点图标来自 [Lucide](docs/icons/LICENSE-lucide.txt) 和 [Font Awesome Free](docs/icons/LICENSE-fontawesome.txt)。

```sh
python3 scripts/build_docs.py --check
gradle -p checks/android compileDebugKotlin
```

Android 编译工程使用 JDK 17、Gradle 8.11.1、Android SDK 35，依赖版本见 [build.gradle.kts](checks/android/build.gradle.kts)。[GitHub Actions](https://github.com/ForXd/android-app-design/actions/workflows/verify.yml) 在推送与 PR 时验证静态产物、引用和 Kotlin 编译。GitHub Pages 从 `main` 的 `/docs` 发布。
