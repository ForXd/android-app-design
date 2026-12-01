package studio.frame.components.feedback

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay

private data class UploadItem(val id: Int, val name: String, val total: Int, val sent: Int = 0, val paused: Boolean = false)

@Composable
fun UploadQueue(modifier: Modifier = Modifier) {
    val originals = remember { listOf(UploadItem(0, "灯塔晨光", 12), UploadItem(1, "退潮河口", 16), UploadItem(2, "渔船归岸", 9)) }
    val jobs = remember { mutableStateListOf<UploadItem>().apply { addAll(originals) } }
    var started by remember { mutableStateOf(false) }
    val complete = jobs.count { it.sent == it.total }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("素材上传队列 · 本地模拟", style = MaterialTheme.typography.titleLarge)
        jobs.forEachIndexed { index, item -> key(item.id) {
            // Changing another file's state leaves this file's coroutine running.
            LaunchedEffect(started, item.paused) {
                if (!started || item.paused) return@LaunchedEffect
                while (jobs[index].sent < jobs[index].total) {
                    delay(320)
                    val current = jobs[index]
                    if (current.paused) break
                    jobs[index] = current.copy(sent = current.sent + 1)
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Column(Modifier.weight(1f)) {
                    Text(item.name); Text("${item.sent} / ${item.total} MB", style = MaterialTheme.typography.bodySmall)
                    LinearProgressIndicator(progress = { item.sent.toFloat() / item.total }, modifier = Modifier.fillMaxWidth())
                }
                if (started && item.sent < item.total) OutlinedButton(onClick = {
                    jobs[index] = jobs[index].copy(paused = !jobs[index].paused)
                }) { Text(if (item.paused) "继续" else "暂停") }
                else Text(if (item.sent == item.total) "完成" else "待上传")
            }
        } }
        Text("已完成 $complete / ${jobs.size}")
        if (!started) Button(onClick = { started = true }) { Text("开始并行上传") }
        else if (complete == jobs.size) OutlinedButton(onClick = {
            started = false; jobs.clear(); jobs.addAll(originals)
        }) { Text("重新排队") }
    }
}
