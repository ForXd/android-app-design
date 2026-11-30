package studio.frame.motion.expressive

import androidx.compose.animation.core.FastOutSlowInEasing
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.sin

@Composable
fun GlyphForge(modifier: Modifier = Modifier) {
    var pen by rememberSaveable { mutableStateOf(false) }
    val p by animateFloatAsState(if (pen) 1f else 0f, tween(760, easing=FastOutSlowInEasing), label="工具轮廓")
    val a = remember { listOf(-48 to -50, 42 to 2, 15 to 9, 7 to 18, 28 to 46, 13 to 55, -8 to 26, -27 to 50, -37 to -1) }
    val b = remember { listOf(-39 to 42, -22 to -15, 9 to -48, 43 to -13, 12 to 17, 5 to 22, -10 to 25, -26 to 35, -34 to 39) }
    Column(modifier.background(Color(0xffa79cff)).clickable(role=Role.Button, onClickLabel="切换指针和钢笔") { pen = !pen }.padding(16.dp)) {
        Text(if (pen) "钢笔工具" else "指针工具", color=Color(0xff25213d))
        Canvas(Modifier.fillMaxWidth().height(166.dp)) {
            val scale = size.minDimension / 154f
            fun screen(x: Float, y: Float) = center + Offset(x * scale, y * scale)
            val shape = Path()
            // Match the winding order and semantic corners before interpolating the silhouette.
            a.indices.forEach { i ->
                val pt = screen(a[i].first + (b[i].first-a[i].first)*p, a[i].second + (b[i].second-a[i].second)*p)
                if (i==0) shape.moveTo(pt.x, pt.y) else shape.lineTo(pt.x, pt.y)
            }
            shape.close()
            rotate((-10f * sin(PI * p)).toFloat()) {
                translate(4f*scale, 5f*scale) { drawPath(shape, Color(0xff6351ad)) }
                drawPath(shape, Color(0xffe9f673))
                drawPath(shape, Color(0xff292342), style=Stroke(2f*scale))
                val slit = Color(0xff292342).copy(alpha=((p-.5f)*2).coerceIn(0f,1f))
                drawLine(slit, screen(-38f,41f), screen(1f,0f), strokeWidth=2f*scale)
                drawCircle(slit,3.5f*scale,screen(3f,-2f),style=Stroke(2f*scale))
            }
        }
    }
}
