package studio.motion.tactile

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt

@Composable
fun FieldDial(viewfinder: @Composable () -> Unit = { Text("山脊取景", color = Color.White) }) {
    var angle by rememberSaveable { mutableFloatStateOf(-6f) }
    val density = LocalDensity.current.density
    Column(Modifier.background(Color(0xFF222A23)).fillMaxWidth()) {
        Box(Modifier.fillMaxWidth().height(132.dp).clipToBounds(), contentAlignment = Alignment.Center) {
            Box(Modifier.graphicsLayer { rotationZ = angle; scaleX = 1.34f; scaleY = 1.34f }) { viewfinder() }
        }
        Text("水平校正　" + "%.1f°".format(angle), Modifier.padding(8.dp), color = Color.White)
        Canvas(Modifier.fillMaxWidth().height(48.dp).semantics {
            contentDescription = "水平校正"
            progressBarRangeInfo = ProgressBarRangeInfo(angle, -18f..18f)
            setProgress { angle = (it.coerceIn(-18f, 18f) * 2f).roundToInt() / 2f; true }
        }.draggable(orientation = Orientation.Horizontal,
            state = rememberDraggableState { angle = (angle - it / density / 9f).coerceIn(-18f, 18f) },
            onDragStopped = { angle = (angle * 2).roundToInt() / 2f })) {
            for (tick in -40..40) {
                val x = size.width / 2 + (tick - angle) * 9.dp.toPx()
                drawLine(Color.LightGray, Offset(x, 5.dp.toPx()), Offset(x, (if (tick % 5 == 0) 26 else 14).dp.toPx()))
            }
            drawLine(Color.Yellow, Offset(size.width / 2, 0f), Offset(size.width / 2, 30.dp.toPx()), 2.dp.toPx())
        }
        Row {
            TextButton(onClick = { angle = (angle - .5f).coerceAtLeast(-18f) }) { Text("− 0.5°", color = Color.White) }
            TextButton(onClick = { angle = (angle + .5f).coerceAtMost(18f) }) { Text("+ 0.5°", color = Color.White) }
        }
    }
}
