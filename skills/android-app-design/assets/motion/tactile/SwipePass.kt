package studio.motion.tactile

import androidx.compose.animation.core.*
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import kotlin.math.abs
import kotlin.math.sign

@Composable
fun SwipePass() {
    val names = listOf("北港 → 东岸", "海门 → 南站", "西山 → 海岬")
    val tints = listOf(Color(0xFFFFF0BF), Color(0xFFF1AE7C), Color(0xFFACE0CB))
    var front by rememberSaveable { mutableIntStateOf(0) }
    var offset by remember { mutableFloatStateOf(0f) }
    var dragging by remember { mutableStateOf(false) }
    var leaving by remember { mutableStateOf(false) }
    val density = LocalDensity.current.density
    BoxWithConstraints(Modifier.fillMaxWidth().height(210.dp), contentAlignment = Alignment.Center) {
        val travel = maxWidth.value + 32f
        val shown by key(front) { animateFloatAsState(offset, if (dragging) snap() else tween(220), label = "ticket",
            finishedListener = { if (leaving) { front = (front + 1) % names.size; leaving = false; offset = 0f } }) }
        for (level in 2 downTo 0) {
            val id = (front + level) % names.size
            val card = Modifier.fillMaxWidth(.80f).height(136.dp).graphicsLayer {
                translationY = (-level * 8).dp.toPx()
                scaleX = 1f - level * .045f; scaleY = scaleX
                if (level == 0) {
                    translationX = shown * density; rotationZ = shown / 32f
                }
            }
            Surface(modifier = if (level == 0) card.draggable(
                state = rememberDraggableState { offset += it / density }, enabled = !leaving,
                orientation = Orientation.Horizontal, onDragStarted = { offset = shown; dragging = true },
                onDragStopped = { speed ->
                    val flick = abs(offset) > 6f && abs(speed / density) > 550f
                    leaving = abs(offset) > 80f || flick
                    offset = if (leaving) sign(offset) * travel else 0f
                    dragging = false
                }) else card, shape = RoundedCornerShape(9.dp), color = tints[id]) {
                if (level == 0) Column(Modifier.padding(16.dp)) {
                    Text("HARBOR TRANSIT")
                    Text(names[id], style = MaterialTheme.typography.headlineSmall)
                    TextButton(enabled = !leaving, onClick = { leaving = true; offset = travel }) { Text("下一张票") }
                }
            }
        }
    }
}
