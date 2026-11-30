package studio.motion.tactile

import androidx.compose.animation.core.*
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex
import kotlin.math.roundToInt

@Composable
fun CrateOrder(titles: List<String> = listOf("Moss Radio", "Sun Dial", "After Hours"),
    onOrderChanged: (List<String>) -> Unit = {}) {
    // 产品中使用独立的 episodeId 作为身份，显示标题可以重复。
    var order by remember(titles) { mutableStateOf(titles.indices.toList()) }
    var active by remember { mutableStateOf<Int?>(null) }
    var y by remember { mutableFloatStateOf(0f) }
    val density = LocalDensity.current.density
    val step = 66f
    fun move(id: Int, slot: Int) {
        val to = slot.coerceIn(0, order.lastIndex)
        if (order.indexOf(id) == to) return
        order = order.toMutableList().apply { remove(id); add(to, id) }
    }
    Box(Modifier.fillMaxWidth().height((titles.size * step + 10).dp)) {
        titles.indices.forEach { id -> key(id) {
            val slot = order.indexOf(id)
            val lifted = active == id
            val pos by animateFloatAsState(if (lifted) y else slot * step,
                if (lifted) snap() else spring(dampingRatio = .9f, stiffness = 480f), label = "slot")
            Surface(modifier = Modifier.fillMaxWidth().height(60.dp).zIndex(if (lifted) 1f else 0f)
                .graphicsLayer { translationY = pos * density; scaleX = if (lifted) 1.025f else 1f; scaleY = scaleX },
                color = Color(0xFFF8E5D4), shape = RoundedCornerShape(8.dp),
                shadowElevation = if (lifted) 9.dp else 1.dp) {
                Row(Modifier.padding(horizontal = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(titles[id], Modifier.weight(1f))
                    TextButton(onClick = {
                        move(id, (slot + 1) % order.size); onOrderChanged(order.map { titles[it] })
                    }, modifier = Modifier.draggable(
                        state = rememberDraggableState { delta ->
                            y = (y + delta / density).coerceIn(0f, order.lastIndex * step)
                            move(id, (y / step).roundToInt())
                        }, orientation = Orientation.Vertical,
                        onDragStarted = { y = pos; active = id },
                        onDragStopped = { active = null; onOrderChanged(order.map { titles[it] }) }
                    )) { Text("移动") }
                }
            }
        } }
    }
}
