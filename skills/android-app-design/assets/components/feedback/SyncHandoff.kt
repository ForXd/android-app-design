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
import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.Alignment

@Composable
fun SyncHandoff(modifier: Modifier = Modifier) {
    val stages = listOf("本地版本", "加入队列", "传送文件", "云端就绪")
    var step by remember { mutableIntStateOf(0) }
    LaunchedEffect(step) {
        when (step) {
            1 -> { delay(720); step = 2 }
            2 -> { delay(980); step = 3 }
            else -> Unit
        }
    }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("河口调色母版", style = MaterialTheme.typography.titleLarge); Text("调色工程 · v03")
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            stages.forEachIndexed { i, stage ->
                val color by animateColorAsState(
                    if (i <= step) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                    label = "同步阶段")
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Spacer(Modifier.size(13.dp).background(color, CircleShape))
                    Text(stage, style = MaterialTheme.typography.labelSmall)
                }
            }
        }
        Text(stages[step], Modifier.semantics { liveRegion = LiveRegionMode.Polite })
        Button(enabled = step == 0 || step == 3, onClick = { step = 1 }) {
            Text(if (step == 3) "重新同步" else "同步这个版本")
        }
    }
}
