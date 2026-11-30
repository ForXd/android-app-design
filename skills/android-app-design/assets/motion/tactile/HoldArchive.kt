package studio.motion.tactile

import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp

@Composable
fun HoldArchive(onArchive: (Boolean) -> Unit = {}) {
    var archived by rememberSaveable { mutableStateOf(false) }
    var pressed by remember { mutableStateOf(false) }
    var keyHeld by remember { mutableStateOf(false) }
    val progress = remember { Animatable(if (archived) 1f else 0f) }
    val publish by rememberUpdatedState(onArchive)
    fun change(value: Boolean) { if (archived != value) { archived = value; publish(value) } }
    LaunchedEffect(pressed, archived) {
        if (archived) progress.snapTo(1f)
        else if (pressed) {
            // 以单调时钟测量按住时间，即使系统将动画缩放设为零也保留确认阈值。
            val start = withFrameMillis { it }
            var elapsed = 0L
            while (elapsed < 940L) {
                elapsed = withFrameMillis { it - start }
                progress.snapTo((elapsed / 940f).coerceIn(0f, 1f))
            }
            change(true)
        } else progress.animateTo(0f, tween(170))
    }
    Box(Modifier.fillMaxWidth().height(56.dp).clip(RoundedCornerShape(8.dp))
        .background(Color(0xFF644740))
        .semantics {
            role = Role.Button
            onClick(label = if (archived) "取出底片" else "确认封存底片") { change(!archived); true }
        }.onFocusChanged { if (!it.isFocused) { pressed = false; keyHeld = false } }
        .onPreviewKeyEvent { event ->
            if (event.key != Key.Spacebar && event.key != Key.Enter) false else {
                if (event.type == KeyEventType.KeyDown && !keyHeld) {
                    keyHeld = true
                    if (archived) change(false) else pressed = true
                }
                if (event.type == KeyEventType.KeyUp) { pressed = false; keyHeld = false }
                true
            }
        }.focusable().pointerInput(Unit) {
            detectTapGestures(onPress = {
                val wasArchived = archived
                if (!wasArchived) pressed = true
                val released = tryAwaitRelease()
                pressed = false
                if (wasArchived && released) change(false)
            })
        }) {
        Box(Modifier.fillMaxHeight().fillMaxWidth(progress.value).background(Color(0xFFB57859)))
        Text(if (archived) "已封存 · 取出" else "按住封存底片", Modifier.align(Alignment.Center), color = Color.White)
    }
}
