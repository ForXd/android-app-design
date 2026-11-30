package studio.motionatlas.studies.product

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt

/** Let the screen owner persist the new item, its stable ID and its position. */
@Composable
fun DropInsertPlanner(
    tasks: List<Pair<String, String>>,
    onInsert: (index: Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    var slot by rememberSaveable { mutableStateOf<Int?>(null) }
    var delta by remember { mutableStateOf(Offset.Zero) }
    var listStart by remember { mutableStateOf(Offset.Zero) }
    var listWidth by remember { mutableIntStateOf(0) }
    var buttonCenter by remember { mutableStateOf(Offset.Zero) }
    val insert by rememberUpdatedState(onInsert)
    val row = 48.dp
    val rowPx = with(LocalDensity.current) { row.toPx() }
    val current = slot?.coerceIn(0, tasks.size)

    Column(modifier.padding(16.dp)) {
        Text("采样计划", style = MaterialTheme.typography.headlineSmall)
        Box(Modifier.fillMaxWidth().height(row * (tasks.size + 2))) {
            Box(Modifier.fillMaxSize().onGloballyPositioned {
                listStart = it.positionInRoot()
                listWidth = it.size.width
            }) {
                if (current != null) {
                    HorizontalDivider(Modifier.offset(y = row * current), color = MaterialTheme.colorScheme.primary)
                }
                tasks.forEachIndexed { index, task ->
                    key(task.first) {
                        val target = if (current != null && index >= current) index + 1 else index
                        val y by animateDpAsState(row * target, tween(230), label = "insertion gap")
                        Row(Modifier.fillMaxWidth().offset(y = y).height(row),
                            verticalAlignment = Alignment.CenterVertically) {
                            Text(task.second)
                        }
                    }
                }
            }
            // Measure the stationary wrapper so finger deltas do not move the origin.
            Box(Modifier.align(Alignment.BottomEnd).size(48.dp).onGloballyPositioned {
                buttonCenter = it.positionInRoot() + Offset(it.size.width / 2f, it.size.height / 2f)
            }) {
                Box(Modifier.offset { IntOffset(delta.x.roundToInt(), delta.y.roundToInt()) }
                    .clip(CircleShape).background(Color(0xffff7956))
                    .pointerInput(tasks.size, rowPx) {
                        detectDragGestures(
                            onDragStart = { delta = Offset.Zero; slot = null },
                            onDragCancel = { delta = Offset.Zero; slot = null },
                            onDragEnd = {
                                val index = slot
                                delta = Offset.Zero
                                slot = null
                                if (index != null) insert(index.coerceIn(0, tasks.size))
                            }
                        ) { change, amount ->
                            change.consume()
                            delta += amount
                            val p = buttonCenter + delta - listStart
                            val inList = p.x in 0f..listWidth.toFloat() &&
                                p.y in -rowPx / 2..rowPx * (tasks.size + 1)
                            slot = if (inList) (p.y / rowPx).roundToInt().coerceIn(0, tasks.size) else null
                        }
                    }) {
                    TextButton(onClick = { slot = tasks.size }) { Text("添加", color = Color.Black) }
                }
            }
        }
        if (current != null && delta == Offset.Zero) {
            Text("插入第 ${current + 1} 项")
            Row {
                TextButton(onClick = { slot = current - 1 }, enabled = current > 0) { Text("上移") }
                TextButton(onClick = { slot = current + 1 }, enabled = current < tasks.size) { Text("下移") }
                TextButton(onClick = { slot = null; insert(current) }) { Text("插入") }
                TextButton(onClick = { slot = null }) { Text("取消") }
            }
        }
    }
}
