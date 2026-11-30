package studio.frame.cinema

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

data class Film(val id: String, val title: String, val genre: String, val kind: String, val synopsis: String, val episodes: List<Episode> = emptyList())
data class Episode(val id: String, val title: String)

val cinemaFilms = listOf(
    Film("tide", "潮汐之间", "自然", "纪录短片", "沿着潮线，观察浪、雾与礁石在同一片海面上的更替。", listOf(
        Episode("tides-1", "潮起"), Episode("tides-2", "回流"), Episode("tides-3", "归岸")
    )),
    Film("ridge", "群山来信", "自然", "山野随笔", "穿过清晨的山口，一条步道在雾里展开。"),
    Film("night", "夜航手记", "城市", "城市漫游", "一场夜行从码头启程，城市的窗口在水面上依次亮起。")
)

@Composable
fun DiscoveryScreen(films: List<Film>, onDetails: (String) -> Unit) {
    var query by rememberSaveable { mutableStateOf("") }
    var genre by rememberSaveable { mutableStateOf("全部") }
    val genres = listOf("全部") + films.map { it.genre }.distinct()
    val results = films.filter {
        (genre == "全部" || it.genre == genre) && listOf(it.title, it.genre, it.kind).any { text -> text.contains(query.trim(), ignoreCase = true) }
    }
    Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedTextField(
            value = query, onValueChange = { query = it }, singleLine = true,
            label = { Text("搜索片名或题材") }, modifier = Modifier.fillMaxWidth()
        )
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(genres) { label ->
                FilterChip(selected = genre == label, onClick = { genre = label }, label = { Text(label) })
            }
        }
        if (results.isEmpty()) {
            Text("没有找到匹配的影片")
            TextButton(onClick = { query = ""; genre = "全部" }) { Text("重置搜索和筛选") }
        } else {
            LazyColumn {
                items(results, key = { it.id }) { film ->
                    TextButton(onClick = { onDetails(film.id) }) {
                        Text("${film.title}   ${film.genre}   " + if (film.episodes.isEmpty()) "即将上映" else "可播放")
                    }
                }
            }
        }
    }
}
