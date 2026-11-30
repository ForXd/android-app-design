package design.samples.motion.spatial

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun PrismShutter(first: Painter? = null, second: Painter? = null, slices: Int = 6, durationMillis: Int = 970) {
    var next by rememberSaveable { mutableStateOf(false) }
    val p by animateFloatAsState(if (next) 1f else 0f, tween(durationMillis.coerceAtLeast(0)), label = "shutter")
    val count = slices.coerceIn(2, 12)
    Column(Modifier.fillMaxWidth().clickable(role = Role.Button, onClickLabel = "切换棱片画面") { next = !next }.padding(12.dp)) {
        Text(if (p < .5f) "港口 · 蓝调时刻" else "山脊 · 最后一束光")
        Canvas(Modifier.fillMaxWidth().aspectRatio(2.1f)) {
            val w = size.width
            val h = size.height
            repeat(count) { i ->
                val q = ((p - i.toFloat() / (count - 1) * .26f) / .74f).coerceIn(0f, 1f)
                val eased = q * q * (3f - 2f * q)
                val angle = eased * PI.toFloat() / 2f
                val hinge = h * cos(angle) / (cos(angle) + sin(angle))
                val left = i * w / count
                val right = (i + 1) * w / count
                clipRect(left, 0f, right, h) {
                    fun DrawScope.face(y: Float, height: Float, photo: Painter?, warm: Boolean, shade: Float) {
                        if (height < .1f) return
                        withTransform({ translate(0f, y); scale(1f, height / h, Offset.Zero) }) {
                            if (photo != null) with(photo) { draw(Size(w, h)) }
                            else landscape(w, h, warm)
                            drawRect(Color.Black.copy(alpha = shade), size = Size(w, h))
                        }
                    }
                    // The incoming top face grows as the outgoing front face foreshortens.
                    face(0f, h - hinge, second, true, (1f - eased) * .49f)
                    face(h - hinge, hinge, first, false, eased * .54f)
                }
            }
        }
    }
}

private fun DrawScope.landscape(w: Float, h: Float, warm: Boolean) {
    val sky = if (warm) Color(0xFFFDB17F) else Color(0xFF687FAA)
    val land = if (warm) Color(0xFF7A4B49) else Color(0xFF213950)
    drawRect(Brush.verticalGradient(listOf(sky, land)))
    drawCircle(Color(0xFFF4D39A), h * .12f, Offset(w * .65f, h * .25f))
    val ridge = Path().apply {
        moveTo(0f, h * .67f); lineTo(w * .21f, h * .4f); lineTo(w * .33f, h * .57f)
        lineTo(w * .57f, h * .25f); lineTo(w * .69f, h * .46f); lineTo(w, h * .72f)
        lineTo(w, h); lineTo(0f, h); close()
    }
    drawPath(ridge, land)
}
