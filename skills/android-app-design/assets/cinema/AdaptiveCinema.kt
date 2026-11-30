package studio.frame.cinema

import android.app.Application
import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.AndroidViewModel
import androidx.media3.common.AudioAttributes
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer

// 仅前台播放：Activity 持有这个 ViewModel，在真正离开前台时按产品策略暂停。
// 已有后台媒体服务的 App 直接向下传同一 MediaController，不再创建此 owner。
class CinemaPlaybackOwner(app: Application) : AndroidViewModel(app) {
    val player: ExoPlayer = ExoPlayer.Builder(app).build().apply {
        setAudioAttributes(AudioAttributes.DEFAULT, true)
    }
    override fun onCleared() { player.release() }
}

@UnstableApi
@Composable
fun AdaptiveCinema(
    player: Player, library: ProfileLibrary, episodes: List<Episode>,
    uriFor: (Episode) -> Uri, introFor: (Episode) -> LongRange?, autoNext: Boolean
) {
    var selectedId by rememberSaveable(library.profile) { mutableStateOf(player.currentMediaItem?.mediaId) }
    var showVideo by rememberSaveable(library.profile) { mutableStateOf(selectedId != null) }
    var loadedId by remember(player) { mutableStateOf(player.currentMediaItem?.mediaId) }
    DisposableEffect(player) {
        val listener = object : Player.Listener {
            override fun onEvents(player: Player, events: Player.Events) {
                loadedId = player.currentMediaItem?.mediaId
            }
        }
        player.addListener(listener)
        onDispose { player.removeListener(listener) }
    }
    val listState = rememberLazyListState()
    val activeIndex = episodes.indexOfFirst { it.id == selectedId }
    val selected = episodes.getOrNull(activeIndex)
    fun choose(episode: Episode) {
        selectedId = episode.id
        showVideo = true
        if (player.currentMediaItem?.mediaId != episode.id) {
            openEpisode(player, episode, uriFor(episode), library.resumeAt(episode.id, 0L))
        } else {
            if (player.playbackState == Player.STATE_ENDED) player.seekToDefaultPosition()
            player.play()
        }
    }
    fun backToList() { player.pause(); showVideo = false }
    ProgressWriter(player, library)
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val twoPanes = maxWidth >= 840.dp
        BackHandler(enabled = !twoPanes && showVideo, onBack = ::backToList)
        Row(Modifier.fillMaxSize(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (twoPanes || !showVideo) {
                LazyColumn(modifier = Modifier.weight(if (twoPanes) 0.35f else 1f), state = listState) {
                    items(episodes, key = { it.id }) { item ->
                        FilterChip(selected = item.id == selectedId,
                            onClick = { choose(item) }, label = { Text(item.title) })
                    }
                }
            }
            if (twoPanes || showVideo) {
                Column(Modifier.weight(0.65f).verticalScroll(rememberScrollState()).padding(8.dp),
                    horizontalAlignment = Alignment.Start) {
                    if (!twoPanes) TextButton(onClick = ::backToList) { Text("返回选集") }
                    when {
                        selected == null -> Text("选择一集开始观看")
                        loadedId != selected.id -> Button(onClick = { choose(selected) }) { Text("继续观看 " + selected.title) }
                        else -> {
                            Text(selected.title, style = MaterialTheme.typography.titleLarge)
                            PlayerSurface(player)
                            val next = episodes.getOrNull(activeIndex + 1)
                            WatchControls(player, introFor(selected), autoNext, next?.let { { choose(it) } })
                        }
                    }
                }
            }
        }
    }
}
