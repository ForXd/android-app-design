package studio.frame.cinema

import android.app.Activity
import android.content.Intent
import android.net.Uri
import androidx.media3.common.MediaItem
import androidx.media3.common.Player

data class SharedMoment(val episodeNumber: Int, val second: Long)

// 固定配置来自宿主。当前三集样片的 Web 路由示例：index.html?ep=2&t=7#watch
class CinemaShareLinks(private val page: Uri, private val episodeCount: Int) {
    init {
        require(page.scheme == "https" && !page.host.isNullOrEmpty() && page.userInfo == null)
        require(episodeCount > 0)
    }
    fun create(episodeNumber: Int, atMs: Long, durationMs: Long): Uri {
        require(episodeNumber in 1..episodeCount && durationMs > 0)
        val seconds = atMs.coerceIn(0L, durationMs - 1) / 1000
        return page.buildUpon().clearQuery()
            .appendQueryParameter("ep", episodeNumber.toString())
            .appendQueryParameter("t", seconds.toString()).fragment("watch").build()
    }
    fun decode(link: Uri): SharedMoment? {
        if (!link.isHierarchical || link.scheme != "https" || link.encodedAuthority != page.encodedAuthority ||
            link.encodedPath != page.encodedPath || link.fragment != "watch") return null
        fun number(key: String): Long? = link.getQueryParameters(key).singleOrNull()
            ?.takeIf { it.isNotEmpty() && it.all { c -> c in '0'..'9' } }?.toLongOrNull()
        val ep = number("ep")?.takeIf { it in 1L..episodeCount.toLong() } ?: return null
        val sec = number("t")?.takeIf { it <= Long.MAX_VALUE / 1000 } ?: return null
        return SharedMoment(ep.toInt(), sec)
    }
}

fun shareCinemaMoment(activity: Activity, link: Uri) {
    val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, link.toString())
    activity.startActivity(Intent.createChooser(send, "分享观看位置"))
}

// 入口在 onCreate/onNewIntent 对 ACTION_VIEW 解析并检查观看资格之后调用。
// episodes 的顺序和公开集号对应；媒体源由宿主目录解析，时长来自该集元数据。
fun prepareSharedMoment(
    player: Player, moment: SharedMoment, episodes: List<Episode>,
    uriFor: (Episode) -> Uri, durationMs: (Episode) -> Long
): Boolean {
    val episode = episodes.getOrNull(moment.episodeNumber - 1) ?: return false
    val duration = durationMs(episode)
    if (duration <= 0 || moment.second !in 0..Long.MAX_VALUE / 1000) return false
    val at = (moment.second * 1000).coerceIn(0L, duration - 1)
    val item = MediaItem.Builder().setMediaId(episode.id).setUri(uriFor(episode)).build()
    player.playWhenReady = false
    player.setMediaItem(item, at)
    player.prepare()
    return true
}
