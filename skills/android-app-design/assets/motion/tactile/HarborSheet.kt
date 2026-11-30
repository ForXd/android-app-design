package studio.motion.tactile

import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import kotlin.math.abs

@Composable
fun HarborSheet() {
    val stops = listOf(0f, 76f, 135f)
    var index by rememberSaveable { mutableIntStateOf(1) }
    var raw by remember { mutableFloatStateOf(stops[index]) }
    var dragging by remember { mutableStateOf(false) }
    val density = LocalDensity.current.density
    val shown by animateFloatAsState(if (dragging) raw else stops[index],
        animationSpec = if (dragging) snap() else spring(dampingRatio = 0.88f, stiffness = 460f), label = "sheet")
    Box(Modifier.fillMaxWidth().height(304.dp).clipToBounds().background(Color(0xFFABCAC5))) {
        Text("南岬港", Modifier.align(Alignment.TopEnd).padding(22.dp)
            .graphicsLayer { scaleX = .96f + shown / 2500f; scaleY = scaleX })
        Surface(Modifier.fillMaxWidth().offset(y = (89 + shown).dp),
            shape = RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp)) {
            Column(Modifier.padding(horizontal = 16.dp)) {
                TextButton(onClick = { index = if (index == 0) 2 else 0 },
                    modifier = Modifier.fillMaxWidth().draggable(
                        state = rememberDraggableState { delta ->
                            val proposed = raw + delta / density
                            raw = if (proposed !in 0f..135f) raw + delta / density * .15f else proposed
                        }, orientation = Orientation.Vertical,
                        onDragStarted = { raw = shown; dragging = true },
                        onDragStopped = { velocity ->
                            val projected = raw + velocity / density * .075f
                            index = stops.indices.minByOrNull { abs(stops[it] - projected) } ?: index
                            dragging = false
                        })) { Text("━   调整路线详情") }
                Text("沿岸步道　4.8 km", style = MaterialTheme.typography.titleLarge)
                Text("南岬灯塔　→　船坞观景台", Modifier.padding(vertical = 16.dp))
            }
        }
    }
}
