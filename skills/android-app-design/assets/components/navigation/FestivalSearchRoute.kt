package studio.motionatlas.components.navigation

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

private data class SearchHit(val id: Int, val type: String, val name: String, val other: String, val time: String)

@Composable
fun FestivalSearchRoute() {
    val records = remember { listOf(
        SearchHit(0,"影片","潮汐之间","灯塔放映厅","16:40"),
        SearchHit(1,"场馆","灯塔放映厅","潮汐之间","16:40"),
        SearchHit(2,"影片","群山来信","山脚礼堂","18:15"),
        SearchHit(3,"场馆","山脚礼堂","群山来信","18:15"),
        SearchHit(4,"影片","夜航手记","港湾露台","20:30"),
        SearchHit(5,"场馆","港湾露台","夜航手记","20:30")
    ) }
    var query by rememberSaveable { mutableStateOf("海线") }
    var filter by rememberSaveable { mutableStateOf("全部") }
    var selectedId by rememberSaveable { mutableIntStateOf(-1) }
    // Keep the same list state alive while the detail destination is on top.
    val scroll = rememberLazyListState()
    val scope = rememberCoroutineScope()
    val selected = records.find { it.id == selectedId }
    BackHandler(selected != null) { selectedId = -1 }
    if (selected != null) {
        Column(Modifier.padding(16.dp)) {
            TextButton(onClick = { selectedId = -1 }) { Text("返回搜索结果") }
            Text(selected.type, style = MaterialTheme.typography.labelMedium)
            Text(selected.name, style = MaterialTheme.typography.headlineSmall)
            Text(if (selected.type == "场馆") "今日放映：${selected.other} · ${selected.time}" else "放映地点：${selected.other} · ${selected.time}")
        }
    } else {
        val matches = records.filter {
            (filter == "全部" || filter == it.type) &&
                "海线 ${it.name} ${it.other}".contains(query.trim(), ignoreCase = true)
        }
        Column(Modifier.padding(12.dp)) {
            OutlinedTextField(value = query, onValueChange = {
                query = it; scope.launch { scroll.scrollToItem(0) }
            }, singleLine = true, label = { Text("搜索影片或场馆") })
            Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                listOf("全部","影片","场馆").forEach { type ->
                    FilterChip(selected = type == filter, onClick = {
                        filter = type; scope.launch { scroll.scrollToItem(0) }
                    }, label = { Text(type) })
                }
            }
            if (matches.isEmpty()) Text("没有找到匹配项")
            LazyColumn(state = scroll) {
                items(matches, key = { it.id }) { item ->
                    TextButton(onClick = { selectedId = item.id }) { Text("${item.type} · ${item.name}") }
                }
            }
        }
    }
}
