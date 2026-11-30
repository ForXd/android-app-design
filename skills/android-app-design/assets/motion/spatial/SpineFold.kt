package design.samples.motion.spatial

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun SpineFold(title: String = "Field\nNotes", plate: String = "Wild fern\n植物图版 07", cover: Color = Color(0xFF284B3A)) {
    var open by rememberSaveable { mutableStateOf(false) }
    val p by animateFloatAsState(if (open) 1f else 0f, tween(720), label = "book spine")
    BoxWithConstraints(
        Modifier.fillMaxWidth().aspectRatio(1.5f).background(Color(0xFFDFDBC9))
            .clickable(role = Role.Button, onClickLabel = if (open) "合上手记" else "打开手记") { open = !open },
        contentAlignment = Alignment.Center
    ) {
        val width = maxWidth * .31f
        Box(Modifier.offset(x = width * .43f * p).size(width, maxHeight * .68f)) {
            Box(Modifier.fillMaxSize().background(Color(0xFFF3EBD6)).padding(9.dp)) {
                Text(plate, color = Color(0xFF3E513F), fontSize = 19.sp)
            }
            listOf(104f, 130f, 157f).forEachIndexed { i, limit ->
                val delay = when (i) { 0 -> .095f; 1 -> .05f; else -> 0f }
                val layer = ((p - delay) / (1f - delay)).coerceIn(0f, 1f)
                val angle = -(2f + limit * layer)
                val tint = when (i) { 0 -> Color(0xFFDED3B5); 1 -> Color(0xFFE9DFC3); else -> cover }
                Box(
                    Modifier.fillMaxSize().graphicsLayer {
                        transformOrigin = TransformOrigin(0f, .5f)
                        cameraDistance = 14f * density
                        rotationY = angle
                    }.background(tint).padding(9.dp)
                ) {
                    if (i == 2 && angle > -90f) Text(title, color = Color(0xFFF7EAC9), fontSize = 26.sp)
                }
            }
        }
    }
}
