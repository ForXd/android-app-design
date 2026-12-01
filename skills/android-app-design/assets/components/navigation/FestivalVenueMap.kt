package studio.motionatlas.components.navigation

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt

@Composable
fun FestivalVenueMap(modifier: Modifier = Modifier) {
    val venues = listOf("灯塔放映厅", "山脚礼堂", "港湾露台")
    val shows = listOf("16:40 · 潮汐之间", "18:15 · 群山来信", "20:30 · 夜航手记")
    val points = listOf(Offset(.30f,.65f), Offset(.68f,.25f), Offset(.74f,.70f))
    var selected by rememberSaveable { mutableIntStateOf(0) }
    var details by rememberSaveable { mutableStateOf(false) }
    var dx by rememberSaveable { mutableFloatStateOf(0f) }
    var dy by rememberSaveable { mutableFloatStateOf(0f) }
    fun center(index: Int) {
        selected = index; details = false
        dx = ((.5f - points[index].x) * 1.7f).coerceIn(-.35f,.35f)
        dy = ((.5f - points[index].y) * 1.7f).coerceIn(-.35f,.35f)
    }
    Column(modifier.fillMaxSize()) {
        Text("沿岸放映地图", Modifier.padding(12.dp), style = MaterialTheme.typography.headlineSmall)
        BoxWithConstraints(Modifier.fillMaxWidth().weight(1f).clipToBounds()) {
            val w = constraints.maxWidth.toFloat().coerceAtLeast(1f)
            val h = constraints.maxHeight.toFloat().coerceAtLeast(1f)
            fun px(x: Float) = ((x * 1.7f - .35f + dx) * w)
            fun py(y: Float) = ((y * 1.7f - .35f + dy) * h)
            Canvas(Modifier.fillMaxSize().background(Color(0xffadcacd)).pointerInput(w,h) {
                var origin = Offset.Zero
                detectDragGestures(onDragStart = { origin = Offset(dx,dy) },
                    onDragCancel = { dx = origin.x; dy = origin.y }) { change, delta ->
                    change.consume()
                    dx = (dx + delta.x / w).coerceIn(-.35f,.35f)
                    dy = (dy + delta.y / h).coerceIn(-.35f,.35f)
                }
            }) {
                val coast = Path().apply {
                    moveTo(px(0f),py(0f)); lineTo(px(1f),py(0f)); lineTo(px(1f),py(.55f))
                    cubicTo(px(.77f),py(.23f),px(.44f),py(.88f),px(0f),py(.62f)); close()
                }
                drawPath(coast, Color(0xffe6e2c9))
                drawLine(Color.White, Offset(px(0f),py(.42f)),Offset(px(1f),py(.21f)),5.dp.toPx())
            }
            val pin = with(LocalDensity.current) { 22.dp.toPx() }
            points.forEachIndexed { i, p ->
                FilledTonalButton(onClick = { center(i) }, modifier = Modifier.offset {
                    IntOffset((px(p.x)-pin).roundToInt(),(py(p.y)-pin).roundToInt())
                }.size(44.dp), contentPadding = PaddingValues(0.dp)) { Text(if (i==selected) "●" else "${i+1}") }
            }
        }
        Column(Modifier.padding(12.dp)) {
            Text(venues[selected], style = MaterialTheme.typography.titleLarge)
            if (details) Text(shows[selected])
            Row(verticalAlignment = Alignment.CenterVertically) {
                TextButton(enabled = selected>0,onClick = {center(selected-1)}) { Text("上一站") }
                TextButton(onClick = { details = !details }) { Text(if(details) "收起" else "场次") }
                TextButton(enabled = selected<2,onClick = {center(selected+1)}) { Text("下一站") }
                TextButton(onClick = { center(selected) }) { Text("居中") }
            }
        }
    }
}
