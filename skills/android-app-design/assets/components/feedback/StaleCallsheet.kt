package studio.frame.components.feedback

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay

private data class CallSheet(val version: String, val time: String, val place: String)
private enum class RefreshPhase { Cached, Checking, Offline, Reconnecting, Fresh }

@Composable
fun StaleCallsheet(modifier: Modifier = Modifier) {
    val cached = remember { CallSheet("07:20", "08:40", "灯塔西侧停车场") }
    var content by remember { mutableStateOf(cached) }
    var phase by remember { mutableStateOf(RefreshPhase.Cached) }
    LaunchedEffect(phase) {
        when (phase) {
            RefreshPhase.Checking -> { delay(1050); phase = RefreshPhase.Offline }
            RefreshPhase.Reconnecting -> {
                delay(820)
                content = CallSheet("08:15", "09:10", "河口东侧栈桥")
                phase = RefreshPhase.Fresh
            }
            else -> Unit
        }
    }
    val banner = when (phase) {
        RefreshPhase.Cached -> "本机保存了 ${content.version} 的通告。"
        RefreshPhase.Checking -> "连接较慢，正在核对最新通告…"
        RefreshPhase.Offline -> "当前离线，继续显示 ${content.version} 的版本。"
        RefreshPhase.Reconnecting -> "连接已恢复，正在获取最新通告…"
        RefreshPhase.Fresh -> "已更新至 ${content.version}，与现场一致。"
    }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("今日拍摄通告", style = MaterialTheme.typography.titleLarge)
        Surface(color = MaterialTheme.colorScheme.secondaryContainer) {
            Text(banner, Modifier.fillMaxWidth().padding(10.dp).semantics { liveRegion = LiveRegionMode.Polite })
        }
        Text("集合时间"); Text(content.time, style = MaterialTheme.typography.headlineLarge)
        Text("集合地点 · ${content.place}")
        when (phase) {
            RefreshPhase.Cached -> OutlinedButton(onClick = { phase = RefreshPhase.Checking }) { Text("检查更新") }
            RefreshPhase.Offline -> Button(onClick = { phase = RefreshPhase.Reconnecting }) { Text("恢复联网") }
            RefreshPhase.Fresh -> OutlinedButton(onClick = { content = cached; phase = RefreshPhase.Cached }) { Text("再看旧版") }
            else -> Unit
        }
    }
}
