# 播客收听

当用户在做播客、有声节目、音频课程，或提出「收藏后找不到」「回去选节目时声音断了」「睡前想听」时使用本页。先确认媒体是否由用户主动开始、队列是否自动连播，以及切集后从开头还是上次位置播放。

## 先把主线连起来

| 用户想做什么 | 入口与反馈 | 设计理由 |
|---|---|---|
| 试听并判断是否值得听 | 单集行呈现标题、封面、片长，点击直接打开播放器 | 发声前知道选中了什么，进入播放页后仍找得到刚才的封面 |
| 边听边找下一集 | 返回节目单显示迷你播放器，排队动作独立于立即收听 | 用户能准备后续内容，同时保住当前声音 |
| 跳过或重听一段 | 中央播放键两侧提供固定秒数步进，另有完整进度条和章节表 | 盲操作时可小幅回退，精确定位时可读时间和章节名 |
| 按习惯设置播放 | 速度属于持久偏好，定时属于本轮收听意图 | 1.5 倍可延续到下一集；集末停止优先于连播 |
| 在不同时间回来 | 记住单集 ID 和媒体时间，收藏单独存一份 ID 集合 | 收藏无需改变队列顺序，也不会覆盖上次位置 |

演示入口为 `docs/scenes/audio/index.html`。三个片段是本项目离线合成的原创声音，真正解码与播放，无须账号、远程文件或自动播放许可。九个深链依次为 `#discover`、`#player`、`#seek`、`#chapters`、`#speed`、`#timer`、`#queue`、`#saved`、`#resume`。独立安装此技能后可直接使用下方 Kotlin 文件。

## 状态归属

- 播放器负责单集、当前位置、总时长、是否真的在播。UI 的位置轮询只在可见时启用，暂停、跳转和结束各自提交一次位置。
- 通过稳定 ID 保存每一集的毫秒位置。片段播完后清零或显式记为听完，区分「中途暂停」和「播完重听」。
- 队列为有序、去重的 ID 列表。切入的单集从列表移除；自动取下一集之前先判断定时停止。移动一个条目不应重建当前播放器。
- 明确定时按现实时间还是播放时长。本例以现实时间倒计时，暂停不延长截止时间；「本集结束」是独立模式。Android 前台示例离开组合后释放播放器和倒计时，若需要锁屏继续播放，应把两者放入同一个 MediaSessionService。
- 媒体的内部状态可能落后于按钮操作。未知时长时禁用定位，加载失败时保留已选单集和重新播放入口。跨设备恢复需要明确的同步策略，参考样例仅本地保存。

## Android 落地

[PodcastScene.kt](../assets/audio/PodcastScene.kt) 包含发现、当前集、持久队列、收藏、续听与前台生命周期。[PlaybackControls.kt](../assets/audio/PlaybackControls.kt) 包含进度、章节、播放速率和定时选项。两文件同包，依赖 Compose Material 3 和 Media3 ExoPlayer。调用方提供有播放权的音源和稳定的 `Episode.id`。

```kotlin
val previewEpisode = Episode(
    id = "harbor-dawn",
    title = "清晨，第一班渡船",
    uri = "android.resource://" + context.packageName + "/" + R.raw.harbor_dawn,
    chapters = listOf(AudioChapter("解开缆绳", 0L), AudioChapter("河心回响", 9000L))
)
PodcastScene(episodes = listOf(previewEpisode))
```

`R.raw.harbor_dawn` 由接入方放入自己的 `res/raw`。需要通知控制、音频焦点、耳机拔出处理或跨应用持续播放时，按 Android 官方 Media3 指南接入宿主的服务和音频策略。章节样例使用毫秒；界面显示秒。

## 验证任务

1. 播放 A，打开列表，把 B 和 C 排入队列，将 C 提前。切回播放器应仍看到 A 的时间前进。
2. A 调为 1.5 倍，跳到末尾前。启用「本集结束」，播完 A 后检查 C 留在队列里。
3. 暂停 B，收藏后退出。再次进入时核对恢复时间、速度与收藏，直到点击播放才出声。
4. 用键盘和读屏分别操作步进、进度条与面板。减少动画时保留暂停、计时和进度的全部语义。

## 产品依据

- 全屏与迷你播放器、章节和单集时长。[Pocket Casts 播放指南](https://support.pocketcasts.com/knowledge-base/playing-episodes-and-managing-your-queue/)
- 连播、入队与队列顺序。[Pocket Casts 连播指南](https://support.pocketcasts.com/knowledge-base/up-next-continuous-playback/)
- 播放速度和定时的不同范围。[Pocket Casts 播放效果](https://support.pocketcasts.com/knowledge-base/playback-effects/)；[定时器](https://support.pocketcasts.com/knowledge-base/sleep-timer/)
- 进度的恢复和收藏入口。[Pocket Casts 同步](https://support.pocketcasts.com/knowledge-base/pocket-casts-sync/)；[Spotify 播客帮助](https://support.spotify.com/am/article/podcasts-and-shows/)
- 平台能力与生命周期。[Android Media3 播放器](https://developer.android.com/media/implement/playback-app)；[Player API](https://developer.android.com/reference/androidx/media3/common/Player)

文档用于核对产品行为。图案、界面、文案和合成声景由本项目制作。十秒倒计时与五秒步进是方便体验短片段的演示参数。
