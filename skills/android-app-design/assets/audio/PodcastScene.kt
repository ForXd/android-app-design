package design.samples.audio

import android.content.Context
import android.os.SystemClock
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import org.json.JSONArray

// Foreground reference. Supply stable episode IDs and your own playable media URIs.
@Composable
fun PodcastScene(episodes: List<Episode>) {
    if (episodes.isEmpty()) { Text("没有可收听的单集"); return }
    val ctx = LocalContext.current.applicationContext
    val prefs = remember(ctx) { ctx.getSharedPreferences("podcast_reference", Context.MODE_PRIVATE) }
    val available = episodes.map { it.id }.toSet()
    var selected by remember(available) { mutableStateOf(prefs.getString("selected", null)?.takeIf { it in available } ?: episodes.first().id) }
    val episode = episodes.first { it.id == selected }
    var queue by remember(available) { mutableStateOf(runCatching {
        val data = JSONArray(prefs.getString("queue", "[]"))
        (0 until data.length()).mapNotNull { i -> data.optString(i).takeIf { it in available && it != selected } }.distinct()
    }.getOrDefault(emptyList())) }
    var saved by remember(available) { mutableStateOf(prefs.getStringSet("saved", emptySet()).orEmpty().intersect(available)) }
    var speed by remember { mutableFloatStateOf(prefs.getFloat("rate", 1f).coerceIn(.75f, 2f)) }
    var screen by rememberSaveable { mutableStateOf("单集") }
    var resumeOpen by rememberSaveable { mutableStateOf(false) }
    var position by remember { mutableLongStateOf(0) }
    var duration by remember { mutableLongStateOf(0) }
    var playing by remember { mutableStateOf(false) }
    var timer by remember { mutableStateOf<Long?>(null) } // -1 for episode end; otherwise elapsedRealtime deadline
    var timerLabel by remember { mutableStateOf("") }
    val player = remember(ctx) { ExoPlayer.Builder(ctx).build() }
    fun storeQueue(next: List<String>) {
        queue = next
        prefs.edit().putString("queue", JSONArray(next).toString()).apply()
    }
    fun load(id: String, play: Boolean) {
        val target = episodes.firstOrNull { it.id == id } ?: return
        val old = player.currentMediaItem?.mediaId
        if (old != id || player.playbackState == Player.STATE_IDLE) {
            if (old != null) prefs.edit().putLong("pos.$old", if (player.playbackState == Player.STATE_ENDED) 0L else player.currentPosition).apply()
            selected = id
            if (timer == -1L) timer = null
            val start = prefs.getLong("pos.$id", 0L).coerceAtLeast(0)
            player.setMediaItem(MediaItem.Builder().setMediaId(id).setUri(target.uri).build(), start)
            player.prepare()
            position = start; duration = 0
        } else if (player.playbackState == Player.STATE_ENDED) player.seekTo(0)
        player.setPlaybackSpeed(speed)
        player.playWhenReady = play
        prefs.edit().putString("selected", id).apply()
        storeQueue(queue - id)
    }
    DisposableEffect(player) {
        onDispose {
            player.currentMediaItem?.mediaId?.let { prefs.edit().putLong("pos.$it", if (player.playbackState == Player.STATE_ENDED) 0L else player.currentPosition).apply() }
            player.release()
        }
    }
    LaunchedEffect(player, available) {
        load(selected, false)
        var lastSavedSecond = -1L
        while (isActive) {
            duration = player.duration.coerceAtLeast(0)
            position = player.currentPosition.coerceAtLeast(0)
            playing = player.playWhenReady && player.playbackState != Player.STATE_ENDED
            val remaining = timer?.takeIf { it >= 0 }?.minus(SystemClock.elapsedRealtime())
            val timerExpired = remaining != null && remaining <= 0
            if (timerExpired) { player.pause(); timer = null }
            if (player.playbackState == Player.STATE_ENDED && player.playWhenReady) {
                prefs.edit().putLong("pos.$selected", 0L).apply()
                if (timer == -1L || queue.isEmpty() || timerExpired) { player.pause(); timer = null; player.seekTo(0) }
                else load(queue.first(), true)
            }
            timerLabel = when {
                timer == -1L -> "本集结束停止"
                timer != null -> "剩余 ${((remaining ?: 0) + 999) / 1000} 秒"
                else -> ""
            }
            if (player.isPlaying && player.currentPosition / 1000 != lastSavedSecond) {
                lastSavedSecond = player.currentPosition / 1000
                prefs.edit().putLong("pos.$selected", player.currentPosition).apply()
            }
            delay(250)
        }
    }
    fun toggle(id: String) {
        saved = if (id in saved) saved - id else saved + id
        prefs.edit().putStringSet("saved", saved.toSet()).apply()
    }
    if (resumeOpen) AlertDialog(
        onDismissRequest = { resumeOpen = false },
        title = { Text("继续收听") },
        text = { Text("${episode.title} / 已听至 ${position / 1000} 秒") },
        confirmButton = { TextButton(onClick = {
            resumeOpen = false; screen = "播放器"; load(selected, true)
        }) { Text("从此处播放") } },
        dismissButton = { TextButton(onClick = {
            resumeOpen = false; screen = "播放器"; load(selected, false); player.seekTo(0); player.play()
        }) { Text("从头播放") } }
    )
    Column(Modifier.verticalScroll(rememberScrollState()).padding(16.dp)) {
        Row { listOf("单集", "播放器", "队列", "收藏").forEach { name ->
            TextButton(onClick = { screen = name }) { Text(name) }
        } }
        when (screen) {
            "单集", "收藏" -> {
                val rows = episodes.filter { screen != "收藏" || it.id in saved }
                if (rows.isEmpty()) Text("还没有收藏的单集")
                rows.forEach { item ->
                    Text(item.title)
                    Row {
                        TextButton(onClick = { load(item.id, true); screen = "播放器" }) { Text("收听") }
                        TextButton(enabled = item.id != selected && item.id !in queue,
                            onClick = { storeQueue(queue + item.id) }) { Text("排入队列") }
                        TextButton(onClick = { toggle(item.id) }) { Text(if (item.id in saved) "已收藏" else "收藏") }
                    }
                }
                Button(onClick = { resumeOpen = true }) { Text("继续收听 · ${episode.title}") }
            }
            "播放器" -> {
                Text(episode.title)
                PlaybackControls(player, position, duration, playing, episode, speed,
                    onRate = { speed = it; player.setPlaybackSpeed(it); prefs.edit().putFloat("rate", it).apply() },
                    onTimer = { timer = if (it == null || it == -1L) it else SystemClock.elapsedRealtime() + it },
                    timerLabel = timerLabel)
                TextButton(onClick = { toggle(selected) }) { Text(if (selected in saved) "已收藏本集" else "收藏本集") }
            }
            "队列" -> {
                if (queue.isEmpty()) Text("队列已空，可以从单集列表添加")
                queue.forEachIndexed { index, id ->
                    val queued = episodes.first { it.id == id }
                    Text(queued.title)
                    Row {
                        TextButton(onClick = { load(id, true); screen = "播放器" }) { Text("现在听") }
                        TextButton(enabled = index > 0, onClick = {
                            val reordered = queue.toMutableList()
                            reordered.removeAt(index); reordered.add(index - 1, id)
                            storeQueue(reordered)
                        }) { Text("提前") }
                        TextButton(onClick = { storeQueue(queue - id) }) { Text("移除") }
                    }
                }
            }
        }
    }
}
