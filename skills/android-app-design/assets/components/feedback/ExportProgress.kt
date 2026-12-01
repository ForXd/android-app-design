package studio.frame.components.feedback

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay

private enum class ExportPhase { Idle, Running, Failed, Cancelled, Done }

/** The demo counts processed metadata fields. The host may write the returned TSV using ACTION_CREATE_DOCUMENT. */
@Composable
fun ExportProgress(modifier: Modifier = Modifier, onExport: (String) -> Unit = {}) {
    val fields = listOf("片名", "集号", "片长", "机位", "镜号", "光线", "标签", "版本")
    var phase by remember { mutableStateOf(ExportPhase.Idle) }
    var completed by remember { mutableIntStateOf(0) }
    var failedOnce by remember { mutableStateOf(false) }
    var manifest by remember { mutableStateOf("") }
    val deliver by rememberUpdatedState(onExport)
    LaunchedEffect(phase) {
        if (phase != ExportPhase.Running) return@LaunchedEffect
        while (completed < fields.size) {
            delay(250)
            if (completed == 4 && !failedOnce) {
                failedOnce = true; phase = ExportPhase.Failed
                return@LaunchedEffect
            }
            completed++
        }
        val rows = listOf(
            listOf("潮汐之间","1","00:24","外景机位","S01","朝阳","灯塔晨光","v1"),
            listOf("潮汐之间","2","00:48","外景机位","S02","近景","退潮河口","v1"),
            listOf("潮汐之间","3","00:48","外景机位","S03","夜景","渔船归岸","v1")
        )
        manifest = (listOf(fields) + rows).joinToString("\n") { it.joinToString("\t") }
        phase = ExportPhase.Done
        deliver(manifest)
    }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("潮汐之间 · 素材清单", style = MaterialTheme.typography.titleLarge)
        Text("已处理 $completed / ${fields.size} 项")
        LinearProgressIndicator(progress = { completed.toFloat() / fields.size }, modifier = Modifier.fillMaxWidth())
        when (phase) {
            ExportPhase.Failed -> Text("镜号字段读取超时，已完成的四项已保留。")
            ExportPhase.Cancelled -> Text("导出已取消。")
            ExportPhase.Done -> Text("已生成 ${manifest.lineSequence().count() - 1} 段镜头的场记单。")
            else -> Unit
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (phase != ExportPhase.Running) Button(onClick = {
                if (phase != ExportPhase.Failed) { completed = 0; failedOnce = false }
                phase = ExportPhase.Running
            }) { Text(if (phase == ExportPhase.Failed) "从断点重试" else "开始导出") }
            if (phase == ExportPhase.Running || phase == ExportPhase.Failed) OutlinedButton(onClick = {
                phase = ExportPhase.Cancelled; completed = 0
            }) { Text("取消导出") }
        }
    }
}
