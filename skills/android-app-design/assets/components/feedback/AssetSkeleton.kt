package studio.frame.components.feedback

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import androidx.compose.foundation.background
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.Alignment

/** Supply a Coil/Glide thumbnail in artwork. Its bounds are identical while loading. */
@Composable
fun AssetSkeleton(
    modifier: Modifier = Modifier,
    artwork: @Composable (String) -> Unit = { title -> Text(title, color = MaterialTheme.colorScheme.onSecondaryContainer) }
) {
    var request by remember { mutableIntStateOf(0) }
    var ready by remember { mutableStateOf(false) }
    LaunchedEffect(request) { delay(1150); ready = true }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("今日入库", style = MaterialTheme.typography.titleLarge)
        Crossfade(targetState = ready, label = "素材就绪") { loaded ->
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("灯塔晨光" to "海岬 · 朝阳", "退潮河口" to "沙洲 · 近景").forEach { (title, note) ->
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Box(Modifier.fillMaxWidth().height(88.dp).background(
                            if (loaded) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.surfaceVariant,
                            RoundedCornerShape(8.dp)), contentAlignment = Alignment.Center) {
                            if (loaded) artwork(title)
                        }
                        Box(Modifier.fillMaxWidth().height(24.dp), contentAlignment = Alignment.CenterStart) {
                            if (loaded) Text(note, style = MaterialTheme.typography.bodySmall)
                            else Spacer(Modifier.fillMaxWidth(.65f).height(8.dp).background(MaterialTheme.colorScheme.surfaceVariant))
                        }
                    }
                }
            }
        }
        Text(if (ready) "已载入两段素材" else "正在读取素材…")
        OutlinedButton(onClick = { ready = false; request++ }) { Text("重新载入") }
    }
}
