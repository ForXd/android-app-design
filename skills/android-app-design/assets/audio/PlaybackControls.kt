package design.samples.audio

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.media3.common.Player

data class AudioChapter(val title: String, val startMs: Long)
data class Episode(val id: String, val title: String, val uri: String, val chapters: List<AudioChapter> = emptyList())

@Composable
fun PlaybackControls(
    player: Player, position: Long, duration: Long, playing: Boolean, episode: Episode,
    speed: Float, onRate: (Float) -> Unit, onTimer: (Long?) -> Unit, timerLabel: String
) {
    var sheet by remember { mutableStateOf("") }
    var dragging by remember(episode.id) { mutableStateOf<Float?>(null) }
    val canSeek = duration > 0 && player.isCommandAvailable(Player.COMMAND_SEEK_IN_CURRENT_MEDIA_ITEM)
    val setPosition: (Long) -> Unit = { if (canSeek) player.seekTo(it.coerceIn(0, duration)) }
    Text("已听 ${position / 1000} 秒 / " + if (duration > 0) "${duration / 1000} 秒" else "载入中")
    Slider(value = dragging ?: position.coerceIn(0, duration.coerceAtLeast(0)).toFloat(),
        onValueChange = { dragging = it }, enabled = canSeek,
        valueRange = 0f..duration.coerceAtLeast(1L).toFloat(),
        onValueChangeFinished = { dragging?.let { setPosition(it.toLong()) }; dragging = null },
        modifier = Modifier.fillMaxWidth())
    Row {
        TextButton(enabled = canSeek, onClick = { setPosition(position - 5000L) }) { Text("退 5 秒") }
        Button(onClick = {
            if (player.isCommandAvailable(Player.COMMAND_PLAY_PAUSE)) {
                if (playing) player.pause() else {
                    if (player.playbackState == Player.STATE_ENDED && canSeek) player.seekTo(0)
                    player.play()
                }
            }
        }) { Text(if (playing) "暂停" else "播放") }
        TextButton(enabled = canSeek, onClick = { setPosition(position + 5000L) }) { Text("进 5 秒") }
    }
    Row {
        TextButton(onClick = { sheet = "倍速" }) { Text("${speed}×") }
        TextButton(onClick = { sheet = "定时" }) { Text("定时") }
        TextButton(enabled = canSeek && episode.chapters.isNotEmpty(), onClick = { sheet = "章节" }) { Text("章节") }
    }
    if (timerLabel.isNotEmpty()) Text(timerLabel)
    if (sheet.isNotEmpty()) AlertDialog(onDismissRequest = { sheet = "" },
        title = { Text(sheet) }, confirmButton = { TextButton(onClick = { sheet = "" }) { Text("完成") } },
        text = { Column {
            when (sheet) {
                "倍速" -> listOf(.75f, 1f, 1.25f, 1.5f, 2f).forEach { rate ->
                    TextButton(onClick = { onRate(rate); sheet = "" }) { Text("${rate}×") }
                }
                "定时" -> listOf("10 秒体验" to 10000L, "5 分钟" to 300000L, "本集结束" to -1L, "关闭" to 0L).forEach { (label, ms) ->
                    TextButton(onClick = { onTimer(ms.takeUnless { it == 0L }); sheet = "" }) { Text(label) }
                }
                "章节" -> episode.chapters.forEach { chapter ->
                    TextButton(onClick = { setPosition(chapter.startMs); sheet = "" }) { Text(chapter.title) }
                }
            }
        } })
}
