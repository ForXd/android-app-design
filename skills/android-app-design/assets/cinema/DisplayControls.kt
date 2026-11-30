package studio.frame.cinema

import android.view.View
import androidx.activity.compose.BackHandler
import androidx.annotation.OptIn as AndroidOptIn
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.Player
import androidx.media3.common.text.Cue
import androidx.media3.common.text.CueGroup
import androidx.media3.common.util.UnstableApi
import androidx.media3.ui.AspectRatioFrameLayout
import androidx.media3.ui.PlayerView
import androidx.media3.ui.SubtitleView

/**
 * Host owns playback/lifecycle. Pass a media key that changes when the route or movie changes.
 * Put transport and seeking gestures inside the conditional controls slot or guard them with the lock.
 */
@AndroidOptIn(UnstableApi::class)
@Composable
fun CinemaDisplayControls(
    player: Player,
    mediaKey: String,
    onExit: () -> Unit,
    modifier: Modifier = Modifier,
    viewportRatio: Float = 16f / 9f,
    transport: @Composable () -> Unit
) {
    var locked by remember(mediaKey) { mutableStateOf(false) }
    var fill by remember(mediaKey) { mutableStateOf(false) }
    var cues by remember(player) { mutableStateOf(emptyList<Cue>()) }
    DisposableEffect(player) {
        val listener = object : Player.Listener {
            override fun onCues(cueGroup: CueGroup) { cues = cueGroup.cues }
        }
        if (player.isCommandAvailable(Player.COMMAND_GET_TEXT)) cues = player.currentCues.cues
        player.addListener(listener)
        onDispose { player.removeListener(listener) }
    }
    // Back exposes controls; the explicit exit stays outside the lock.
    BackHandler(enabled = locked) { locked = false }
    Column(modifier.fillMaxWidth()) {
        Box(Modifier.fillMaxWidth().aspectRatio(viewportRatio).clipToBounds().background(Color.Black)) {
            AndroidView(factory = { context ->
                PlayerView(context).apply {
                    useController = false
                    subtitleView?.visibility = View.GONE
                    isClickable = false
                    isFocusable = false
                }
            }, modifier = Modifier.fillMaxSize(), onRelease = { it.player = null },
                update = { view ->
                    view.player = player
                    view.resizeMode = if (fill) AspectRatioFrameLayout.RESIZE_MODE_ZOOM
                        else AspectRatioFrameLayout.RESIZE_MODE_FIT
                })
            // Independent subtitle bounds stay inside the viewport even when the content frame is cropped.
            AndroidView(factory = { context ->
                SubtitleView(context).apply {
                    setUserDefaultStyle()
                    setUserDefaultTextSize()
                    setBottomPaddingFraction(.08f)
                }
            }, modifier = Modifier.fillMaxSize().windowInsetsPadding(
                WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal + WindowInsetsSides.Bottom)
            ), update = { it.setCues(cues) })
        }
        if (!locked) {
            transport()
            Row {
                FilterChip(selected = !fill, onClick = { fill = false }, label = { Text("适应") })
                FilterChip(selected = fill, onClick = { fill = true }, label = { Text("填充") })
            }
        }
        Row(Modifier.windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal + WindowInsetsSides.Bottom))) {
            Button(onClick = { locked = !locked }) { Text(if (locked) "解锁控件" else "锁定控件") }
            TextButton(onClick = { locked = false; fill = false; onExit() }) { Text("退出播放") }
        }
    }
}
