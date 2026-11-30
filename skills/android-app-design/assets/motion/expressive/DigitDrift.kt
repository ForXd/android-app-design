package studio.frame.motion.expressive

import android.graphics.Paint
import android.graphics.Typeface
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.dp
import kotlin.math.floor

/** Fixed-point mileage. The dot is a stationary glyph; only numeric columns rotate. */
@Composable
fun DigitDrift(modifier: Modifier = Modifier) {
    var next by rememberSaveable { mutableStateOf(false) }
    val p by animateFloatAsState(if (next) 1f else 0f, tween(790, easing = LinearEasing), label = "里程")
    val paint = remember { Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = android.graphics.Color.rgb(29, 32, 29)
        typeface = Typeface.create("sans-serif-condensed", Typeface.BOLD)
    } }
    val start = remember { intArrayOf(0, 8, 4, 7, 2) }
    val end = remember { intArrayOf(1, 0, 8, 3, 6) }
    val xs = remember { floatArrayOf(15f, 82f, 149f, 242f, 309f) }
    Column(modifier.fillMaxWidth().background(Color(0xfff7653e))
        .semantics { stateDescription = if (next) "108.36 公里" else "84.72 公里" }
        .clickable(role = Role.Button, onClickLabel = "切换里程") { next = !next }.padding(16.dp)) {
        Text("步行里程 / KM", color = Color(0xff1d201d))
        Canvas(Modifier.fillMaxWidth().height(116.dp)) {
            val canvas = drawContext.canvas.nativeCanvas
            val scale = minOf(size.width / 380f, size.height / 120f)
            canvas.save()
            canvas.translate((size.width - 380f * scale) / 2f, (size.height - 120f * scale) / 2f)
            canvas.scale(scale, scale)
            canvas.clipRect(0f, 0f, 380f, 110f)
            paint.textSize = 113f
            xs.forEachIndexed { i, x ->
                val t = ((p - .028f * i) / .888f).coerceIn(0f, 1f)
                val eased = if (t < .5f) 4f * t * t * t else 1f - 4f * (1f-t) * (1f-t) * (1f-t)
                val value = start[i] + ((end[i] - start[i] + 10) % 10) * eased
                val low = floor(value).toInt()
                val base = 96f - (value - low) * 110f
                canvas.drawText((low % 10).toString(), x, base, paint)
                canvas.drawText(((low + 1) % 10).toString(), x, base + 110f, paint)
            }
            canvas.drawText(".", 212f, 96f, paint)
            canvas.restore()
        }
        Text("北岭步道 · 点按切换里程", color = Color(0xff1d201d))
    }
}
