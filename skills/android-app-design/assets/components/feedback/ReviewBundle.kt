package studio.frame.components.feedback

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay

private data class ReviewNote(val id: Int, val author: String, val message: String)
private val reviewNotes = listOf(
    ReviewNote(1,"乔安","请再留半秒的环境声。"), ReviewNote(2,"陈澄","远景水纹已经对齐。"),
    ReviewNote(3,"林禾","第二版可以送往调色。"), ReviewNote(4,"乔安","字幕开头已校正。"),
    ReviewNote(5,"云帆","新的声音样张已附上。")
)

/** The batch button stands in for incoming messages for the same shot. */
@Composable
fun ReviewBundle(modifier: Modifier = Modifier) {
    var count by rememberSaveable { mutableIntStateOf(1) }
    var read by rememberSaveable { mutableStateOf(arrayListOf<Int>()) }
    var expanded by rememberSaveable { mutableStateOf(false) }
    var receiving by remember { mutableStateOf(false) }
    LaunchedEffect(receiving) {
        if (!receiving) return@LaunchedEffect
        val goal = (count + 2).coerceAtMost(reviewNotes.size)
        while (count < goal) { delay(300); count++ }
        receiving = false
    }
    val recent = reviewNotes[count - 1]
    val unread = count - read.size
    Column(modifier.verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("审片动态", style = MaterialTheme.typography.headlineSmall)
        OutlinedCard(onClick = { expanded = !expanded }, modifier = Modifier.fillMaxWidth().semantics {
            stateDescription = if (expanded) "已展开，$unread 条未读" else "已收起，$unread 条未读"
        }) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("河口镜头 · $count 条消息", style = MaterialTheme.typography.labelLarge)
                Text("${recent.author}：${recent.message}")
                Text("$unread 未读", Modifier.semantics { liveRegion = LiveRegionMode.Polite })
            }
        }
        AnimatedVisibility(expanded) {
            Column {
                reviewNotes.take(count).asReversed().forEach { note ->
                    key(note.id) {
                        Row(Modifier.fillMaxWidth().padding(vertical=5.dp), horizontalArrangement=Arrangement.spacedBy(5.dp)) {
                            Column(Modifier.weight(1f)) { Text(note.author); Text(note.message,style=MaterialTheme.typography.bodySmall) }
                            if (note.id in read) Text("已读") else TextButton(onClick={ read=ArrayList(read+note.id) },
                                modifier=Modifier.semantics { contentDescription="将${note.author}的第${note.id}条消息标为已读" }) {
                                Text("标已读")
                            }
                        }
                        HorizontalDivider()
                    }
                }
                TextButton(onClick={ expanded=false }) { Text("收起消息") }
            }
        }
        Button(enabled=!receiving,onClick={
            if (count == reviewNotes.size) { count=1; read=arrayListOf(); expanded=false } else receiving=true
        }) { Text(if (receiving) "正在接收…" else if (count==reviewNotes.size) "从首条重新体验" else "接收一批消息") }
    }
}
