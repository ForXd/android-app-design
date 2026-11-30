package studio.frame.cinema

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun TitleDetails(film: Film, library: ProfileLibrary, onPlay: (Episode, Long) -> Unit) {
    val recent = film.episodes.maxByOrNull { library.progress(it.id)?.updatedMs ?: -1L }
    var chosen by rememberSaveable(film.id, library.profile) { mutableStateOf(recent?.id) }
    var isSaved by remember(film.id, library) { mutableStateOf(library.isSaved(film.id)) }
    val episode = film.episodes.firstOrNull { it.id == chosen }
    val history = episode?.let { library.progress(it.id) }
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(film.title, style = MaterialTheme.typography.headlineMedium)
        Text(film.synopsis)
        if (episode == null) {
            Text("即将上映，可先加入片单")
        } else {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(film.episodes, key = { it.id }) { item ->
                    FilterChip(selected = chosen == item.id, onClick = { chosen = item.id }, label = { Text(item.title) })
                }
            }
            val resume = history?.takeUnless { it.finished }?.positionMs ?: 0L
            Button(onClick = { onPlay(episode, resume) }) {
                Text(when { history?.finished == true -> "重播"; resume > 0 -> "继续播放"; else -> "开始播放" })
            }
        }
        OutlinedButton(onClick = {
            library.setSaved(film.id, !isSaved)
            isSaved = !isSaved
        }) { Text(if (isSaved) "已加入片单，点击移出" else "加入片单") }
    }
}
