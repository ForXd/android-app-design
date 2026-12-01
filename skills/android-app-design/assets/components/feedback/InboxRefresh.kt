package studio.frame.components.feedback

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun InboxRefresh(modifier: Modifier = Modifier) {
    val notes = listOf("林禾 · 码头对白已对齐。", "乔安 · 请确认灯塔的色温。", "陈澄 · 河口环境声已补齐。",
        "林禾 · 夜港第二版已上传。", "乔安 · 调色样张已确认。")
    var count by remember { mutableIntStateOf(2) }
    var refreshing by remember { mutableStateOf(false) }
    LaunchedEffect(refreshing) {
        if (refreshing) { delay(650); count = (count + 1).coerceAtMost(notes.size); refreshing = false }
    }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("审片收件箱", style = MaterialTheme.typography.titleLarge)
        PullToRefreshBox(isRefreshing = refreshing, onRefresh = { refreshing = true },
            modifier = Modifier.fillMaxWidth().height(160.dp)) {
            LazyColumn(Modifier.fillMaxSize()) {
                items(notes.take(count).asReversed(), key = { it }) { note ->
                    Text(note, Modifier.fillMaxWidth().padding(vertical = 8.dp))
                    HorizontalDivider()
                }
            }
        }
        OutlinedButton(enabled = !refreshing, onClick = { refreshing = true }) { Text("刷新收件箱") }
        if (count == notes.size && !refreshing) Text("已收齐最新消息")
    }
}
