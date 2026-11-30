package design.samples.reader

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

data class Passage(val id: String, val chapter: String, val title: String, val body: String)

@Composable
fun ReadingTools(
    tool: String, passages: List<Passage>, current: Passage, marks: Set<String>,
    size: Int, night: Boolean, onSize: (Int) -> Unit, onNight: (Boolean) -> Unit,
    onMark: (String) -> Unit, onJump: (String) -> Unit, onSearchHit: (String, String) -> Unit,
    onDismiss: () -> Unit
) {
    if (tool.isEmpty() || passages.isEmpty()) return
    var query by rememberSaveable(tool) { mutableStateOf("") }
    val index = passages.indexOfFirst { it.id == current.id }.coerceAtLeast(0)
    var preview by remember(tool, current.id) { mutableFloatStateOf(index.toFloat()) }
    AlertDialog(onDismissRequest = onDismiss, title = { Text(tool) }, confirmButton = {
        TextButton(onClick = onDismiss) { Text("关闭") }
    }, text = {
        Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            when (tool) {
                "目录" -> passages.distinctBy { it.chapter }.forEach { first ->
                    TextButton(onClick = { onJump(first.id) }) { Text(first.chapter) }
                }
                "排版" -> {
                    Text("正文字号 ${size}sp")
                    Row {
                        TextButton(enabled = size > 16, onClick = { onSize(size - 1) }) { Text("缩小") }
                        TextButton(enabled = size < 26, onClick = { onSize(size + 1) }) { Text("放大") }
                    }
                    TextButton(onClick = { onNight(!night) }) { Text(if (night) "切换纸本" else "切换夜色") }
                    Text(current.body.take(28), fontSize = size.sp)
                }
                "书签" -> {
                    TextButton(onClick = { onMark(current.id) }) {
                        Text(if (current.id in marks) "移除本节书签" else "为本节夹书签")
                    }
                    if (marks.isEmpty()) Text("还没有书签")
                    passages.filter { it.id in marks }.forEach { p ->
                        Row {
                            TextButton(onClick = { onJump(p.id) }) { Text(p.title) }
                            TextButton(onClick = { onMark(p.id) }) { Text("移除") }
                        }
                    }
                }
                "查找" -> {
                    OutlinedTextField(query, { query = it }, label = { Text("输入本书中的词") }, singleLine = true)
                    if (query.isNotBlank()) {
                        val hits = passages.filter { (it.title + it.body).contains(query.trim(), ignoreCase = true) }
                        if (hits.isEmpty()) Text("没有匹配的小节")
                        hits.forEach { hit ->
                            val term = query.trim()
                            val at = hit.body.indexOf(term, ignoreCase = true)
                            val excerpt = if (at >= 0) hit.body.substring((at - 9).coerceAtLeast(0),
                                (at + term.length + 16).coerceAtMost(hit.body.length)) else hit.title
                            TextButton(onClick = { onSearchHit(hit.id, term) }) {
                                Column { Text(hit.chapter + " / " + hit.title); Text(excerpt) }
                            }
                        }
                    }
                }
                "进度" -> {
                    val destination = preview.toInt().coerceIn(passages.indices)
                    Text("第 ${destination + 1} 节 / ${passages.size} 节 · ${passages[destination].title}")
                    if (passages.size > 1) Slider(
                        value = preview, onValueChange = { preview = it },
                        valueRange = 0f..passages.lastIndex.toFloat(),
                        steps = (passages.size - 2).coerceAtLeast(0), modifier = Modifier.fillMaxWidth()
                    )
                    Button(onClick = { onJump(passages[destination].id) }) { Text("跳到这一节") }
                }
            }
        }
    })
}
