package studio.motionatlas.components.navigation

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FestivalScrollBar() {
    val articles = listOf("涨潮之后", "滩涂露面", "山脊上的风", "驶回港湾")
    val notes = listOf("海边的灯塔将第一束光投向海面。", "细小的支流划过湿润的沙地。", "山脚礼堂从林荫间露出。", "渔船穿过暖黄色的灯影。")
    val bar = TopAppBarDefaults.enterAlwaysScrollBehavior()
    val list = rememberLazyListState()
    val scope = rememberCoroutineScope()
    Scaffold(
        modifier = Modifier.nestedScroll(bar.nestedScrollConnection),
        topBar = { TopAppBar(title = { Text("沿岸手记") }, scrollBehavior = bar) },
        bottomBar = {
            Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                TextButton(enabled = list.canScrollBackward, onClick = {
                    scope.launch { list.animateScrollToItem((list.firstVisibleItemIndex - 1).coerceAtLeast(0)) }
                }) { Text("上一段") }
                TextButton(enabled = list.canScrollForward, onClick = {
                    scope.launch { list.animateScrollToItem((list.firstVisibleItemIndex + 1).coerceAtMost(articles.lastIndex)) }
                }) { Text("下一段") }
            }
        }
    ) { insets ->
        LazyColumn(state = list, contentPadding = insets) {
            items(articles.size) { i ->
                Column(Modifier.fillMaxWidth().heightIn(min = 260.dp).padding(16.dp)) {
                    Text("随行笔记 / 0${i + 1}", style = MaterialTheme.typography.labelMedium)
                    Text(articles[i], style = MaterialTheme.typography.headlineMedium)
                    Text(notes[i])
                }
            }
        }
    }
}
