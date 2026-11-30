package design.samples.motion.spatial

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import kotlin.math.sin

@Composable
fun DepthWindow(strength: Float = .17f, water: Color = Color(0xFF498487)) {
    var viewpoint by rememberSaveable { mutableFloatStateOf(.5f) }
    var elevation by rememberSaveable { mutableFloatStateOf(.5f) }
    Column(Modifier.fillMaxWidth()) {
        Canvas(Modifier.fillMaxWidth().aspectRatio(1.65f).clipToBounds()
            .pointerInput(Unit) {
                detectDragGestures { change, amount ->
                    change.consume()
                    viewpoint = (viewpoint + amount.x / size.width * 1.55f).coerceIn(0f, 1f)
                    elevation = (elevation + amount.y / size.height).coerceIn(0f, 1f)
                }
            }) {
            val w = size.width
            val h = size.height
            val drift = (viewpoint - .5f) * w * strength
            val lift = (elevation - .5f) * h * .055f
            drawRect(Brush.verticalGradient(listOf(Color(0xFF142F49), Color(0xFFBDD0B3))))
            translate(drift * .07f, lift * .07f) {
                drawCircle(Color(0xFFEFDBAC), h * .088f, Offset(w * .53f, h * .26f))
            }
            listOf(.19f to Color(0xFF537B82), .36f to Color(0xFF2D5E67)).forEach { (depth, tint) ->
                translate(drift * depth, lift * depth) {
                    val ridge = Path().apply {
                        moveTo(-w * .2f, h * .63f)
                        repeat(15) { i ->
                            val y = h * (.35f + depth * .34f + .09f * sin(i * 1.7f + depth * 8f))
                            lineTo(w * (i - 2) / 10f, y)
                        }
                        lineTo(w * 1.25f, h); lineTo(-w * .2f, h); close()
                    }
                    drawPath(ridge, tint)
                }
            }
            translate(drift * .48f, lift * .48f) {
                drawRect(water, Offset(-w * .2f, h * .56f), Size(w * 1.4f, h))
                repeat(18) { i ->
                    val y = h * (.58f + i * .018f)
                    val x = w * (.48f + .06f * sin(i * 2.1f))
                    drawLine(Color(0xFFD5C397), Offset(x, y), Offset(x + w * .072f, y), 1.dp.toPx())
                }
            }
            translate(drift * .76f, lift * .76f) {
                val sail = Path().apply {
                    moveTo(w * .64f, h * .61f); lineTo(w * .64f, h * .48f)
                    lineTo(w * .60f, h * .61f); close()
                }
                drawPath(sail, Color(0xFFE6CBA5))
                drawLine(Color(0xFF172E38), Offset(w * .58f, h * .625f), Offset(w * .68f, h * .625f), 4.dp.toPx())
            }
            translate(drift, lift) {
                drawLine(Color(0xFF102B35), Offset(-w*.15f,h*.68f), Offset(w*.52f,h*1.06f), 8.dp.toPx())
                drawLine(Color(0xFF102B35), Offset(w*.07f,h*.80f), Offset(w*.07f,h*1.1f), 5.dp.toPx())
            }
        }
        Text("夜航视角")
        Slider(value = viewpoint, onValueChange = { viewpoint = it }, modifier = Modifier.fillMaxWidth())
    }
}
