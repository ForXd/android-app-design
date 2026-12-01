package studio.motionatlas.components.content

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import kotlin.math.abs

/** Supply the photos in stable review order. Cancelled gestures never add a decision. */
@Composable
fun ProofFlagDeck(photos: List<DeskPhoto>, modifier: Modifier = Modifier) {
    val roll = photos.joinToString("|") { it.id }
    var decisions by rememberSaveable(roll) { mutableStateOf("") }
    var delta by remember { mutableFloatStateOf(0f) }
    var dragging by remember { mutableStateOf(false) }
    val current = photos.getOrNull(decisions.length)
    val offset by animateFloatAsState(delta, animationSpec = if (dragging) snap() else tween(180), label = "card offset")
    fun reset() { dragging = false; delta = 0f }
    fun choose(pick: Boolean) {
        if (decisions.length < photos.size) decisions += if (pick) "+" else "-"
        reset()
    }
    Column(modifier.fillMaxSize().padding(12.dp)) {
        Text("今天的底片", style = MaterialTheme.typography.headlineMedium)
        BoxWithConstraints(Modifier.fillMaxWidth().weight(1f).clipToBounds()
            .background(MaterialTheme.colorScheme.surfaceContainerHigh)) {
            val heightPx = constraints.maxHeight.toFloat().coerceAtLeast(1f)
            if (current == null) Text("审片完成", Modifier.align(Alignment.Center))
            else {
                photos.getOrNull(decisions.length + 1)?.let { next ->
                    Image(next.image, null, Modifier.fillMaxSize().graphicsLayer { scaleX=.95f; scaleY=.95f }, contentScale = ContentScale.Crop)
                }
                Image(current.image, current.title, Modifier.fillMaxSize()
                    .pointerInput(current.id, heightPx) {
                        detectVerticalDragGestures(
                            onDragStart = { dragging = true; delta = 0f },
                            onDragCancel = { reset() },
                            onDragEnd = {
                                if (abs(delta) > heightPx * .17f) choose(delta < 0f) else reset()
                            }
                        ) { change, dy ->
                            change.consume()
                            delta = (delta + dy).coerceIn(-heightPx * .8f, heightPx * .8f)
                        }
                    }.graphicsLayer {
                        translationY = offset
                        rotationZ = (-offset / heightPx * 8f).coerceIn(-5f,5f)
                    }, contentScale = ContentScale.Crop)
                if (abs(delta)>12f) Surface(Modifier.align(Alignment.TopEnd).padding(8.dp)) {
                    Text(if (delta<0f) "↑ 入选" else "↓ 淘汰", Modifier.padding(6.dp))
                }
            }
        }
        Text("入选 ${decisions.count{it=='+'}} · 淘汰 ${decisions.count{it=='-'}}", Modifier.padding(vertical=8.dp))
        Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
            OutlinedButton(enabled=current!=null, onClick={choose(false)}) { Text("淘汰") }
            TextButton(enabled=decisions.isNotEmpty(), onClick={decisions=decisions.dropLast(1);reset()}) { Text("撤回") }
            Button(enabled=current!=null, onClick={choose(true)}) { Text("入选") }
        }
    }
}
