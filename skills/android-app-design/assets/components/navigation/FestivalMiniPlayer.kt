package studio.motionatlas.components.navigation

import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView

/** Pass readable local or HTTPS clips in programme order. The player is shared by both sizes. */
@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
@Composable
fun FestivalMiniPlayer(clips: List<Pair<String, Uri>>, modifier: Modifier = Modifier) {
    if (clips.isEmpty()) return
    val context = LocalContext.current
    val player = rememberSaveable(saver = listSaver<ExoPlayer, Any>(
        save = { listOf(it.currentMediaItem?.localConfiguration?.uri?.toString().orEmpty(),
            it.currentPosition.coerceAtLeast(0L), it.playWhenReady) },
        restore = { snapshot ->
            ExoPlayer.Builder(context).build().apply {
                val uri = snapshot[0] as String
                if (uri.isNotEmpty()) {
                    setMediaItem(MediaItem.fromUri(uri), snapshot[1] as Long)
                    playWhenReady = snapshot[2] as Boolean
                    prepare()
                }
            }
        }
    )) { ExoPlayer.Builder(context).build() }
    var item by rememberSaveable { mutableIntStateOf(0) }
    val index = item.coerceIn(clips.indices)
    var full by rememberSaveable { mutableStateOf(false) }
    var playing by remember { mutableStateOf(false) }
    var drag by remember { mutableStateOf<Float?>(null) }
    DisposableEffect(player) {
        val listener = object : Player.Listener {
            override fun onIsPlayingChanged(isPlaying: Boolean) { playing = isPlaying }
        }
        player.addListener(listener)
        onDispose { player.removeListener(listener); player.release() }
    }
    LaunchedEffect(player, clips[index].second) {
        if (player.currentMediaItem?.localConfiguration?.uri != clips[index].second) {
            player.setMediaItem(MediaItem.fromUri(clips[index].second))
            player.prepare()
        }
    }
    BackHandler(full) { full = false; drag = null }
    BoxWithConstraints(modifier.fillMaxSize()) {
        val max = maxHeight
        val collapsed = 112.dp.coerceAtMost(max)
        val travel = with(LocalDensity.current) { (max - collapsed).toPx().coerceAtLeast(1f) }
        val progress by animateFloatAsState(
            drag ?: if (full) 1f else 0f,
            animationSpec = if (drag == null) tween(240) else snap(),
            label = "sheet position"
        )
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(bottom = collapsed)) {
            Text("随身放映室", Modifier.padding(14.dp), style = MaterialTheme.typography.headlineMedium)
            clips.forEachIndexed { i, clip ->
                TextButton(onClick = { item = i; full = true }) { Text(clip.first) }
            }
        }
        Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth()
            .height(collapsed + (max - collapsed) * progress)
            .background(MaterialTheme.colorScheme.surfaceContainerHigh)) {
            TextButton(
                onClick = { full = !full; drag = null },
                modifier = Modifier.fillMaxWidth().height(44.dp).pointerInput(full, travel) {
                    detectVerticalDragGestures(
                        onDragStart = { drag = if (full) 1f else 0f },
                        onVerticalDrag = { change, dy ->
                            change.consume()
                            drag = ((drag ?: 0f) - dy / travel).coerceIn(0f, 1f)
                        },
                        onDragCancel = { drag = null },
                        onDragEnd = {
                            val end = drag ?: 0f
                            full = if (full) end >= .78f else end > .22f
                            drag = null
                        }
                    )
                }
            ) { Text(if (full) "收起播放器" else "展开放映详情") }
            Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                AndroidView(factory = { PlayerView(it).apply { useController = false; this.player = player } },
                    modifier = Modifier.weight(1f).height(54.dp + max * .31f * progress))
                TextButton(onClick = { if (player.isPlaying) player.pause() else player.play() }) { Text(if (playing) "暂停" else "播放") }
            }
            if (full) Text(clips[index].first, Modifier.padding(16.dp), style = MaterialTheme.typography.headlineSmall)
        }
    }
}
