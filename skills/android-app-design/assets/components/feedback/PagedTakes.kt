package studio.frame.components.feedback

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items

private enum class PagePhase { Idle, Loading, Error }

@Composable
fun PagedTakes(modifier: Modifier = Modifier) {
    val shots = listOf("灯塔晨光", "退潮河口", "渔船归岸", "山脊薄雾", "城市夜航")
    var count by remember { mutableIntStateOf(2) }
    var phase by remember { mutableStateOf(PagePhase.Idle) }
    var failedOnce by remember { mutableStateOf(false) }
    LaunchedEffect(phase) {
        if (phase != PagePhase.Loading) return@LaunchedEffect
        delay(550)
        if (!failedOnce) { failedOnce = true; phase = PagePhase.Error }
        else { count = (count + 2).coerceAtMost(shots.size); phase = PagePhase.Idle }
    }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("外景镜头 · 已显示 $count / ${shots.size}", style = MaterialTheme.typography.titleMedium)
        LazyColumn(Modifier.fillMaxWidth().height(150.dp)) {
            items(shots.take(count), key = { it }) { shot ->
                Text(shot, Modifier.padding(vertical = 6.dp)); HorizontalDivider()
            }
        }
        if (phase == PagePhase.Error) Text("下一页暂未返回，现有镜头已保留。")
        OutlinedButton(enabled = phase != PagePhase.Loading, onClick = {
            if (count == shots.size) { count = 2; failedOnce = false }
            else phase = PagePhase.Loading
        }) { Text(when { phase == PagePhase.Error -> "重试下一页"; phase == PagePhase.Loading -> "读取中…"
            count == shots.size -> "重新浏览"; else -> "加载更多" }) }
    }
}
