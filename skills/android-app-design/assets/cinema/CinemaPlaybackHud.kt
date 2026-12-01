package studio.frame.cinema

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import androidx.activity.compose.BackHandler
import androidx.annotation.OptIn as AndroidOptIn
import androidx.compose.foundation.background
import androidx.compose.foundation.focusable
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.media3.common.C
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.ui.PlayerView
import kotlinx.coroutines.delay
import java.util.Locale
import kotlin.math.roundToInt

private fun Context.cinemaActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.cinemaActivity()
    else -> null
}

private fun cinemaTime(ms: Long): String =
    String.format(Locale.ROOT, "%02d:%02d", ms / 60_000, ms / 1000 % 60)

/**
 * The host owns the Player and its playlist. Give each MediaItem a stable mediaId and attach
 * the episode's subtitle track. Change the host's layout in onFullscreenChanged. onExit
 * receives the actual current mediaId and millisecond position before navigating away.
 */
@AndroidOptIn(UnstableApi::class)
@Composable
fun CinemaPlaybackHud(
    player: Player,
    episodeTitle: String,
    onExit: (mediaId: String, positionMs: Long) -> Unit,
    modifier: Modifier = Modifier,
    onFullscreenChanged: (Boolean) -> Unit = {}
) {
    CinemaPlaybackHud(player, episodeTitle, onExit, { _, _ -> }, modifier, onFullscreenChanged)
}

/** Supply images from the current episode's storyboard. Scrubbing never seeks the Player until release. */
@AndroidOptIn(UnstableApi::class)
@Composable
fun CinemaPlaybackHud(
    player: Player,
    episodeTitle: String,
    onExit: (mediaId: String, positionMs: Long) -> Unit,
    scrubThumbnail: @Composable (mediaId: String, positionMs: Long) -> Unit,
    modifier: Modifier = Modifier,
    onFullscreenChanged: (Boolean) -> Unit = {}
) {
    val view = LocalView.current
    val exit by rememberUpdatedState(onExit)
    val changeFullscreen by rememberUpdatedState(onFullscreenChanged)
    var revision by remember(player) { mutableIntStateOf(0) }
    DisposableEffect(player) {
        val listener = object : Player.Listener {
            override fun onEvents(player: Player, events: Player.Events) { revision++ }
        }
        player.addListener(listener)
        onDispose { player.removeListener(listener) }
    }
    val mediaId = remember(player, revision) { player.currentMediaItem?.mediaId.orEmpty() }
    val playing = remember(player, revision) { player.isPlaying }
    val failed = remember(player, revision) { player.playerError != null }
    val buffering = remember(player, revision) { player.playbackState == Player.STATE_BUFFERING }
    val ended = remember(player, revision) { player.playbackState == Player.STATE_ENDED }
    val duration = remember(player, revision) { player.duration.coerceAtLeast(0L) }
    val captionOff = remember(player, revision) { C.TRACK_TYPE_TEXT in player.trackSelectionParameters.disabledTrackTypes }
    val rate = remember(player, revision) { player.playbackParameters.speed }
    var holdRate by remember(player, mediaId) { mutableStateOf<Float?>(null) }
    fun releaseSpeed() {
        holdRate?.let { speed ->
            if (player.playbackParameters.speed == 2f && player.isCommandAvailable(Player.COMMAND_SET_SPEED_AND_PITCH)) {
                player.setPlaybackSpeed(speed)
            }
        }
        holdRate = null
    }
    DisposableEffect(player, mediaId) { onDispose { releaseSpeed() } }
    var position by remember(player, mediaId) { mutableLongStateOf(player.currentPosition.coerceAtLeast(0)) }
    var preview by remember(player, mediaId) { mutableStateOf<Long?>(null) }
    var visible by remember(mediaId) { mutableStateOf(true) }
    var locked by remember(mediaId) { mutableStateOf(false) }
    var menu by remember(mediaId) { mutableStateOf(false) }
    var interaction by remember { mutableIntStateOf(0) }
    var fullscreen by remember { mutableStateOf(false) }
    var feedback by remember(mediaId) { mutableStateOf<String?>(null) }
    var feedbackKey by remember { mutableIntStateOf(0) }
    var showBuffer by remember { mutableStateOf(false) }

    fun wake() { visible = true; interaction++ }
    fun seekTo(target: Long) {
        if (duration <= 0 || !player.isCommandAvailable(Player.COMMAND_SEEK_IN_CURRENT_MEDIA_ITEM)) return
        position = target.coerceIn(0, duration)
        player.seekTo(position)
    }
    fun nudge(step: Long) {
        seekTo(player.currentPosition + step)
        feedback = if (step < 0) "−10 秒" else "+10 秒"
        feedbackKey++; wake()
    }
    fun togglePlay() {
        if (ended) player.seekToDefaultPosition()
        if (player.playWhenReady && !ended) player.pause() else player.play()
        wake()
    }
    fun toggleFullscreen(value: Boolean) { fullscreen = value; changeFullscreen(value); wake() }
    fun leave() {
        if (fullscreen) toggleFullscreen(false)
        player.pause()
        exit(player.currentMediaItem?.mediaId.orEmpty(), player.currentPosition.coerceAtLeast(0))
    }
    BackHandler {
        when {
            menu -> menu = false
            locked -> { locked = false; wake() }
            fullscreen -> toggleFullscreen(false)
            else -> leave()
        }
    }
    DisposableEffect(fullscreen, view) {
        val window = view.context.cinemaActivity()?.window
        if (!fullscreen || window == null) return@DisposableEffect onDispose { }
        val controller = WindowCompat.getInsetsController(window, view)
        val initial = androidx.core.view.ViewCompat.getRootWindowInsets(view)
        val status = WindowInsetsCompat.Type.statusBars()
        val nav = WindowInsetsCompat.Type.navigationBars()
        val oldBehavior = controller.systemBarsBehavior
        controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(status or nav)
        onDispose {
            controller.systemBarsBehavior = oldBehavior
            if (initial?.isVisible(status) != false) controller.show(status)
            if (initial?.isVisible(nav) != false) controller.show(nav)
        }
    }
    LaunchedEffect(player, mediaId, playing, revision) {
        do {
            position = player.currentPosition.coerceAtLeast(0)
            if (playing) delay(250)
        } while (playing)
    }
    LaunchedEffect(playing, interaction, preview != null, menu, locked) {
        if (!playing) visible = true
        else if (!locked && preview == null && !menu) { delay(2900); visible = false }
    }
    LaunchedEffect(feedbackKey) {
        if (feedback != null) { delay(720); feedback = null }
    }
    LaunchedEffect(buffering) { showBuffer = false; if (buffering) { delay(350); showBuffer = true } }

    val ink = Color(0xFFF4F4E9)
    Box(modifier.background(Color(0xFF121413)).onPreviewKeyEvent { event ->
        if (event.type != KeyEventType.KeyDown || locked || menu) return@onPreviewKeyEvent false
        when (event.key) {
            Key.DirectionLeft -> { nudge(-10_000); true }
            Key.DirectionRight -> { nudge(10_000); true }
            Key.Spacebar -> { togglePlay(); true }
            else -> false
        }
    }.focusable()) {
        AndroidView(factory = { context -> PlayerView(context).apply { useController = false } },
            modifier = Modifier.fillMaxSize(), onRelease = { it.player = null },
            update = { it.player = player })
        Box(Modifier.fillMaxSize()
            .pointerInput(player, mediaId, locked, duration, playing, ended) {
                if (locked) return@pointerInput
                detectTapGestures(
                    onPress = { try { tryAwaitRelease() } finally { releaseSpeed() } },
                    onLongPress = {
                        if (player.isPlaying && player.isCommandAvailable(Player.COMMAND_SET_SPEED_AND_PITCH)) {
                            holdRate = player.playbackParameters.speed
                            player.setPlaybackSpeed(2f)
                            wake()
                        }
                    },
                    onTap = { if (visible && playing) visible = false else wake() },
                    onDoubleTap = { point ->
                        when {
                            point.x < size.width * .42f -> nudge(-10_000)
                            point.x > size.width * .58f -> nudge(10_000)
                            else -> togglePlay()
                        }
                    })
            }.pointerInput(player, mediaId, locked, duration) {
                if (locked || duration <= 0) return@pointerInput
                var start = 0L
                var dx = 0f
                detectHorizontalDragGestures(
                    onDragStart = { start = player.currentPosition; dx = 0f; preview = start; wake() },
                    onHorizontalDrag = { change, amount ->
                        change.consume()
                        dx += amount
                        preview = (start + (dx / size.width.coerceAtLeast(1) * duration).toLong()).coerceIn(0, duration)
                    },
                    onDragEnd = { preview?.let { seekTo(it) }; preview = null; wake() },
                    onDragCancel = { preview = null; wake() }
                )
            })
        val safe = Modifier.windowInsetsPadding(WindowInsets.safeDrawing)
        if (visible || locked) {
            Row(Modifier.align(Alignment.TopCenter).fillMaxWidth().background(
                Brush.verticalGradient(listOf(Color.Black.copy(alpha = .76f), Color.Transparent))
            ).then(safe), verticalAlignment = Alignment.CenterVertically) {
                TextButton(onClick = { leave() }) { Text("退出播放", color = ink) }
                if (!locked) Text(episodeTitle, color = ink, modifier = Modifier.weight(1f), maxLines = 1)
                else Spacer(Modifier.weight(1f))
                TextButton(onClick = { locked = !locked; wake() }) { Text(if (locked) "解锁" else "锁定", color = ink) }
            }
        }
        if (showBuffer && !failed) CircularProgressIndicator(Modifier.align(Alignment.Center))
        else if (failed) Button(onClick = { player.prepare(); player.play(); wake() },
            modifier = Modifier.align(Alignment.Center)) { Text("重试播放") }
        else if (preview != null || feedback != null || holdRate != null) {
            Column(Modifier.align(Alignment.Center).background(Color.Black.copy(alpha = .78f)).padding(8.dp),
                horizontalAlignment = Alignment.CenterHorizontally) {
                preview?.let { scrubThumbnail(mediaId, it) }
                Text(preview?.let(::cinemaTime) ?: if (holdRate != null) "2× · 松手恢复" else feedback.orEmpty(), color = ink)
            }
        } else if (visible && !locked) {
            Row(Modifier.align(Alignment.Center), verticalAlignment = Alignment.CenterVertically) {
                TextButton(onClick = { nudge(-10_000) }) { Text("−10 秒", color = ink) }
                Button(onClick = { togglePlay() }) { Text(if (ended) "重播" else if (playing) "暂停" else "播放") }
                TextButton(onClick = { nudge(10_000) }) { Text("+10 秒", color = ink) }
            }
        }
        if (visible && !locked && !failed) {
            Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().background(
                Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = .86f)))
            ).then(safe).padding(horizontal = 12.dp)) {
                val shown = preview ?: position
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(cinemaTime(shown), color = ink)
                    Slider(value = shown.toFloat().coerceIn(0f, duration.coerceAtLeast(1).toFloat()),
                        onValueChange = { preview = it.toLong(); wake() }, enabled = duration > 0,
                        valueRange = 0f..duration.coerceAtLeast(1).toFloat(),
                        onValueChangeFinished = { preview?.let { seekTo(it) }; preview = null; wake() },
                        modifier = Modifier.weight(1f))
                    Text(cinemaTime(duration), color = ink)
                }
                Row(Modifier.align(Alignment.End), verticalAlignment = Alignment.CenterVertically) {
                    TextButton(onClick = {
                        player.trackSelectionParameters = player.trackSelectionParameters.buildUpon()
                            .setTrackTypeDisabled(C.TRACK_TYPE_TEXT, !captionOff).build()
                        wake()
                    }) { Text(if (captionOff) "打开字幕" else "关闭字幕", color = ink) }
                    Box {
                        TextButton(onClick = { menu = true; wake() }) { Text("${rate}×", color = ink) }
                        DropdownMenu(expanded = menu, onDismissRequest = { menu = false; wake() }) {
                            listOf(.75f, 1f, 1.25f, 1.5f, 2f).forEach { speed ->
                                DropdownMenuItem(text = { Text("${speed}×") }, onClick = {
                                    player.setPlaybackSpeed(speed); menu = false; wake()
                                })
                            }
                        }
                    }
                    TextButton(onClick = { toggleFullscreen(!fullscreen) }) { Text(if (fullscreen) "退出全屏" else "全屏", color = ink) }
                }
            }
        }
    }
}

/** Draw the nearest preceding frame of a 4 × 3 storyboard, decoded once by the host. */
@Composable
fun CinemaScrubStrip(sheet: ImageBitmap, durationMs: Long, targetMs: Long, modifier: Modifier = Modifier) {
    if (durationMs <= 0 || sheet.width < 4 || sheet.height < 3) return
    val frame = (targetMs.coerceIn(0, durationMs).toDouble() * 12 / durationMs).toInt().coerceIn(0, 11)
    val tile = IntSize(sheet.width / 4, sheet.height / 3)
    Canvas(modifier.width(128.dp).aspectRatio(16f / 9)) {
        drawImage(sheet,
            srcOffset = IntOffset((frame % 4) * tile.width, (frame / 4) * tile.height),
            srcSize = tile, dstSize = IntSize(size.width.roundToInt(), size.height.roundToInt()))
    }
}
