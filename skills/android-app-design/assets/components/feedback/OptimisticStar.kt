package studio.frame.components.feedback

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics

@Composable
fun OptimisticStar(modifier: Modifier = Modifier) {
    var selected by remember { mutableStateOf(false) }
    var previous by remember { mutableStateOf(false) }
    var pending by remember { mutableStateOf(false) }
    var failedOnce by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("未加入精选") }
    LaunchedEffect(pending) {
        if (!pending) return@LaunchedEffect
        delay(850)
        if (!failedOnce) {
            failedOnce = true; selected = previous; message = "同步失败，已恢复"
        } else message = if (selected) "已同步到精选集" else "已从精选移出"
        pending = false
    }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("渔船归岸", style = MaterialTheme.typography.titleLarge); Text("导演精选 · 港湾夜景")
        FilterChip(selected = selected, enabled = !pending, onClick = {
            previous = selected; selected = !selected; pending = true; message = "正在确认…"
        }, label = { Text(if (selected) "★ 已加入精选" else "☆ 加入精选") })
        Text(message, Modifier.semantics { liveRegion = LiveRegionMode.Polite })
    }
}
