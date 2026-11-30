package studio.frame.cinema

import android.content.Context
import androidx.compose.runtime.*
import androidx.media3.common.Player
import kotlinx.coroutines.delay
import org.json.JSONObject

data class WatchPoint(val positionMs: Long, val finished: Boolean, val updatedMs: Long)

// 少量本机演示记录。大型片库用 Room，为 (profileId, episodeId) 建唯一索引。
class ProfileLibrary(context: Context, val profile: String) {
    private val store = context.getSharedPreferences("cinema.$profile", Context.MODE_PRIVATE)

    fun isSaved(filmId: String) = store.contains("saved.$filmId")
    fun setSaved(filmId: String, saved: Boolean) {
        val edit = store.edit()
        if (saved) edit.putLong("saved.$filmId", System.currentTimeMillis()) else edit.remove("saved.$filmId")
        edit.apply()
    }
    fun savedTitles(catalog: List<Film>) =
        catalog.filter { isSaved(it.id) }.sortedByDescending { store.getLong("saved.${it.id}", 0L) }

    fun progress(id: String): WatchPoint? {
        val json = store.getString("progress.$id", null) ?: return null
        return runCatching {
            val data = JSONObject(json)
            WatchPoint(data.getLong("position"), data.getBoolean("ended"), data.getLong("updated"))
        }.getOrNull()
    }
    fun rememberPosition(id: String, ms: Long, finished: Boolean) {
        val data = JSONObject().put("position", ms.coerceAtLeast(0)).put("ended", finished)
            .put("updated", System.currentTimeMillis())
        store.edit().putString("progress.$id", data.toString()).apply()
    }
    fun history(episodes: List<Episode>) = episodes.mapNotNull { episode ->
        progress(episode.id)?.let { point -> episode to point }
    }.sortedByDescending { it.second.updatedMs }
    fun resumeAt(id: String, durationMs: Long): Long {
        val ms = progress(id)?.takeUnless { it.finished }?.positionMs ?: return 0L
        return if (durationMs > 0) ms.coerceIn(0L, durationMs) else ms
    }
}

// UI 生命周期内使用。后台播放宿主应在 Service 中完成相同的定时及生命周期保存。
@Composable
fun ProgressWriter(player: Player, library: ProfileLibrary) {
    fun save() {
        val id = player.currentMediaItem?.mediaId?.takeIf { it.isNotBlank() } ?: return
        if (player.playbackState == Player.STATE_IDLE) return
        val ms = player.contentPosition
        val ended = player.playbackState == Player.STATE_ENDED
        if (ms > 0 || ended) library.rememberPosition(id, ms, ended)
    }
    DisposableEffect(player, library) {
        val listener = object : Player.Listener {
            override fun onIsPlayingChanged(isPlaying: Boolean) { if (!isPlaying) save() }
            override fun onPlaybackStateChanged(playbackState: Int) { if (playbackState == Player.STATE_ENDED) save() }
            override fun onPositionDiscontinuity(oldPosition: Player.PositionInfo, newPosition: Player.PositionInfo, reason: Int) {
                val oldId = oldPosition.mediaItem?.mediaId ?: return
                if (oldId != newPosition.mediaItem?.mediaId && oldPosition.contentPositionMs > 0) {
                    val ended = library.progress(oldId)?.finished == true
                    library.rememberPosition(oldId, oldPosition.contentPositionMs, ended)
                }
            }
        }
        player.addListener(listener)
        onDispose { save(); player.removeListener(listener) }
    }
    LaunchedEffect(player, library) {
        while (true) { delay(4000); if (player.isPlaying) save() }
    }
}
