package design.samples.motion.spatial

import androidx.compose.foundation.Image
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.roundToInt

@Composable
fun RecordCoverflow(
    titles: List<String> = listOf("Tidal Lines", "Low Sun", "Night Rail"),
    sleeves: List<Painter> = emptyList(),
) {
    if (titles.isEmpty()) return
    val last = titles.lastIndex.toFloat()
    var position by remember(titles) { mutableFloatStateOf(minOf(1f, last)) }
    val scope = rememberCoroutineScope()
    var settling by remember { mutableStateOf<Job?>(null) }
    fun settle(index: Int) {
        settling?.cancel()
        val destination = index.coerceIn(titles.indices).toFloat()
        settling = scope.launch {
            Animatable(position).animateTo(destination, tween(410)) { position = value }
        }
    }
    val palette = listOf(Color(0xFFAE5336), Color(0xFFE8C763), Color(0xFF2B6267))
    BoxWithConstraints(Modifier.fillMaxWidth().aspectRatio(1.5f).clipToBounds().background(Color(0xFF242137))) {
        val spacing = maxWidth * .31f
        val sleeveSize = maxWidth * .36f
        val spacingPx = with(LocalDensity.current) { spacing.toPx() }
        Box(Modifier.fillMaxSize().pointerInput(titles, spacingPx) {
            val tracker = VelocityTracker()
            var startIndex = 0
            var lastTime = 0L
            detectHorizontalDragGestures(
                onDragStart = {
                    settling?.cancel()
                    startIndex = position.roundToInt()
                    tracker.resetTracking()
                    lastTime = 0L
                },
                onHorizontalDrag = { change, dx ->
                    change.consume()
                    lastTime = change.uptimeMillis
                    tracker.addPosition(lastTime, change.position)
                    position = (position - dx / spacingPx.coerceAtLeast(1f)).coerceIn(0f, last)
                },
                onDragEnd = {
                    val velocity = if (android.os.SystemClock.uptimeMillis() - lastTime < 90)
                        tracker.calculateVelocity().x else 0f
                    val projection = (-velocity * .115f / spacingPx.coerceAtLeast(1f)).coerceIn(-.48f, .48f)
                    settle((position + projection).roundToInt())
                },
                onDragCancel = { settle(startIndex) }
            )
        }, contentAlignment = Alignment.Center) {
            titles.forEachIndexed { i, title ->
                val distance = i - position
                Box(
                    Modifier.zIndex(-abs(distance)).offset(x = spacing * distance)
                        .size(sleeveSize).graphicsLayer {
                            cameraDistance = 11f * density
                            rotationY = -distance * 40f
                            scaleX = (1f - abs(distance) * .075f).coerceAtLeast(.6f)
                            scaleY = scaleX
                            alpha = (1f - abs(distance) * .17f).coerceIn(.3f, 1f)
                        }.clipToBounds().background(palette[i % palette.size]),
                    contentAlignment = Alignment.BottomStart
                ) {
                    Canvas(Modifier.fillMaxSize()) {
                        drawCircle(Color(0xFFDB825F), size.width * .27f, Offset(size.width * .5f, size.height * .48f))
                        repeat(7) { line ->
                            val y = size.height * (.48f + line * .032f)
                            drawLine(Color(0xFF302F38), Offset(size.width * .19f, y), Offset(size.width * .81f, y), 2.dp.toPx())
                        }
                    }
                    sleeves.getOrNull(i)?.let { image ->
                        Image(image, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                    }
                    Text(title, Modifier.padding(7.dp), color = Color.White, fontSize = 15.sp)
                }
            }
        }
        Row(Modifier.align(Alignment.BottomCenter), verticalAlignment = Alignment.CenterVertically) {
            TextButton(enabled = position > .01f, onClick = { settle(position.roundToInt() - 1) }) { Text("上一张", color = Color.White) }
            Text(titles[position.roundToInt().coerceIn(titles.indices)], color = Color.White)
            TextButton(enabled = position < last - .01f, onClick = { settle(position.roundToInt() + 1) }) { Text("下一张", color = Color.White) }
        }
    }
}
