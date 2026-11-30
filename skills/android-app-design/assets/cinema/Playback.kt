package studio.frame.cinema

import android.net.Uri
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.ui.PlayerView
import kotlinx.coroutines.delay
import java.util.Locale

// 宿主只创建一个播放器，将同一实例交给视频表面、控制条和历史记录器。
fun openEpisode(player: Player, episode: Episode, uri: Uri, resumeMs: Long) {
    val item = MediaItem.Builder().setMediaId(episode.id).setUri(uri).build()
    player.setMediaItem(item, resumeMs.coerceAtLeast(0L))
    player.prepare()
    player.play()
}

@UnstableApi
@Composable
fun PlayerSurface(player: Player, modifier: Modifier = Modifier) {
    AndroidView(
        factory = { context -> PlayerView(context).apply { useController = false } },
        modifier = modifier.fillMaxWidth().aspectRatio(16f / 9f),
        update = { it.player = player },
        onRelease = { it.player = null }
    )
}

private fun timestamp(ms: Long): String =
    String.format(Locale.ROOT, "%d:%02d", ms / 60000, ms / 1000 % 60)

private fun nudge(player: Player, delta: Long) {
    if (player.duration > 0 && player.isCurrentMediaItemSeekable)
        player.seekTo((player.currentPosition + delta).coerceIn(0L, player.duration))
}

@Composable
fun WatchControls(
    player: Player,
    introMs: LongRange?,           // 左闭右开区间用 until 创建，元数据随集切换
    autoNext: Boolean,
    onNext: (() -> Unit)?          // 末集传 null。回调应加载另一 MediaItem。
) {
    var revision by remember(player) { mutableIntStateOf(0) }
    DisposableEffect(player) {
        val listener = object : Player.Listener {
            override fun onEvents(player: Player, events: Player.Events) { revision++ }
        }
        player.addListener(listener)
        onDispose { player.removeListener(listener) }
    }
    // 同一份事件快照决定按钮和等待态，播放指针单独按节拍读。
    val state = remember(player, revision) { player.playbackState }
    val wantsPlay = remember(player, revision) { player.playWhenReady }
    val id = remember(player, revision) { player.currentMediaItem?.mediaId }
    val duration = remember(player, revision) { player.duration }
    var position by remember(player, id) { mutableLongStateOf(player.currentPosition) }
    LaunchedEffect(player, id, revision) {
        do {
            position = player.currentPosition
            if (!player.isPlaying) break
            delay(250)
        } while (true)
    }
    var draft by remember(id) { mutableStateOf<Float?>(null) }
    var waitVisible by remember { mutableStateOf(false) }
    LaunchedEffect(state, wantsPlay, id) {
        waitVisible = false
        if (state == Player.STATE_BUFFERING && wantsPlay) { delay(350); waitVisible = true }
    }

    val nextAction by rememberUpdatedState(onNext)
    var cancelAuto by remember(id, state) { mutableStateOf(false) }
    val canAdvance = onNext != null
    LaunchedEffect(id, state, autoNext, canAdvance, cancelAuto) {
        if (state == Player.STATE_ENDED && canAdvance && autoNext && !cancelAuto) {
            delay(3000)
            nextAction?.invoke()
        }
    }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (waitVisible && state == Player.STATE_BUFFERING) {
            Text("正在缓冲")
            LinearProgressIndicator()
        }
        if (duration > 0 && player.isCurrentMediaItemSeekable) {
            val shown = draft ?: (position.toFloat() / duration).coerceIn(0f, 1f)
            Text(timestamp((shown * duration).toLong()) + " / " + timestamp(duration))
            Slider(value = shown, onValueChange = { draft = it }, onValueChangeFinished = {
                draft?.let { player.seekTo((it * duration).toLong().coerceIn(0L, duration)) }
                draft = null
            })
        }
        Row {
            TextButton(onClick = { nudge(player, -10000) }, enabled = duration > 0 && player.isCurrentMediaItemSeekable) { Text("后退 10 秒") }
            Button(onClick = {
                when {
                    state == Player.STATE_ENDED -> { player.seekToDefaultPosition(); player.play() }
                    wantsPlay -> player.pause()
                    else -> player.play()
                }
            }) { Text(when { state == Player.STATE_ENDED -> "重播"; wantsPlay -> "暂停"; else -> "播放" }) }
            TextButton(onClick = { nudge(player, 10000) }, enabled = duration > 0 && player.isCurrentMediaItemSeekable) { Text("前进 10 秒") }
        }
        if (introMs != null && !introMs.isEmpty() && position in introMs &&
            duration > introMs.last && player.isCurrentMediaItemSeekable) {
            TextButton(onClick = { player.seekTo(introMs.last + 1) }) { Text("跳过片头") }
        }
        if (state == Player.STATE_ENDED && canAdvance) {
            Button(onClick = { cancelAuto = true; onNext?.invoke() }) { Text("下一集") }
            if (autoNext && !cancelAuto)
                TextButton(onClick = { cancelAuto = true }) { Text("取消自动连播") }
        }
    }
}
