package studio.frame.components.controls

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ColorMatrix
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp

private val proofNames = listOf("银盐", "暖印", "青调")
private fun gradeFilter(index: Int): ColorFilter {
    val matrix = when (index) {
        0 -> ColorMatrix().apply { setToSaturation(0f) }
        1 -> ColorMatrix(floatArrayOf(
            .85f,.26f,.12f,0f,5f, .18f,.75f,.08f,0f,2f, .13f,.28f,.55f,0f,0f, 0f,0f,0f,1f,0f))
        else -> ColorMatrix(floatArrayOf(
            .76f,.12f,.07f,0f,0f, .08f,.85f,.14f,0f,4f, .04f,.2f,.86f,0f,7f, 0f,0f,0f,1f,0f))
    }
    return ColorFilter.colorMatrix(matrix)
}

/** Supply a Painter from the image loader. The built-in landscape makes the sample usable on its own. */
@Composable
fun PhotoProof(modifier: Modifier = Modifier, photo: Painter? = null, onSave: (String) -> Unit = {}) {
    var saved by rememberSaveable { mutableIntStateOf(0) }
    var draft by rememberSaveable { mutableIntStateOf(saved) }
    var held by remember { mutableStateOf(false) }
    var pinned by remember { mutableStateOf(false) }
    val original = held || pinned
    val filter = remember(original, draft) { if (original) null else gradeFilter(draft) }
    Column(modifier.verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("河口校色", style = MaterialTheme.typography.headlineSmall)
        Box(
            Modifier.fillMaxWidth().height(235.dp)
                .semantics {
                    contentDescription = "校色画面"
                    stateDescription = if (original) "原片" else proofNames[draft]
                    onClick(label = "切换原片对照") { pinned = !pinned; true }
                }
                .onFocusChanged { if (!it.isFocused) held = false }
                .onPreviewKeyEvent { event ->
                    when (event.key) {
                        Key.Spacebar, Key.Enter -> { held = event.type == KeyEventType.KeyDown; true }
                        Key.Escape -> if (held || pinned) { held = false; pinned = false; true } else false
                        else -> false
                    }
                }.focusable().pointerInput(Unit) {
                    try {
                        awaitEachGesture {
                            val down = awaitFirstDown(requireUnconsumed = false)
                            held = true
                            do {
                                val change = awaitPointerEvent().changes.firstOrNull { it.id == down.id } ?: break
                                if (!change.pressed || change.isConsumed || change.position.x !in 0f..size.width.toFloat() ||
                                    change.position.y !in 0f..size.height.toFloat()) break
                            } while (true)
                            held = false
                        }
                    } finally { held = false }
                }
        ) {
            if (photo != null) Image(photo, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop, colorFilter = filter)
            else Canvas(Modifier.fillMaxSize()) {
                val w = size.width
                val h = size.height
                drawContext.canvas.saveLayer(Rect(Offset.Zero, size), Paint().apply { colorFilter = filter })
                try {
                    drawRect(Color(0xFFF2C083))
                    drawCircle(Color(0xFFFFE2AC), h * .12f, Offset(w * .71f, h * .27f))
                    val hills = Path().apply {
                        moveTo(0f,h*.56f); quadraticBezierTo(w*.14f,h*.26f,w*.38f,h*.54f)
                        quadraticBezierTo(w*.64f,h*.32f,w,h*.51f); lineTo(w,h); lineTo(0f,h); close()
                    }
                    drawPath(hills, Color(0xFF657A5C))
                    val river = Path().apply {
                        moveTo(w*.64f,h*.54f); cubicTo(w*.42f,h*.62f,w*.77f,h*.66f,w*.25f,h)
                        lineTo(w*.82f,h); cubicTo(w*.9f,h*.76f,w*.46f,h*.68f,w*.67f,h*.54f); close()
                    }
                    drawPath(river, Color(0xFF83B1AD))
                } finally { drawContext.canvas.restore() }
            }
            Surface(modifier = Modifier.align(Alignment.BottomStart).padding(8.dp)) {
                Text(if (original) "未调色 · 原片" else "${proofNames[draft]} · 校样", Modifier.padding(5.dp))
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            proofNames.forEachIndexed { i, name ->
                FilterChip(selected = draft == i, onClick = { draft = i; pinned = false }, label = { Text(name) })
            }
        }
        Text(if (draft == saved) "已保存 · ${proofNames[saved]}" else "待保存 · ${proofNames[draft]}")
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = { pinned = !pinned }) { Text(if (pinned) "退出对照" else "对照原片") }
            Button(enabled = draft != saved, onClick = { saved = draft; pinned = false; onSave(proofNames[saved]) }) { Text("保存校色") }
        }
    }
}
