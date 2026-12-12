package studio.motion.field

import android.graphics.Paint
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.MotionDurationScale
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.isActive
import kotlin.math.*

// A reduced grid for phones. Keep the positions, wave terms and drawing buffers across frames.
private class WaveMesh(val columns: Int = 91, val rows: Int = 45) {
    val x = FloatArray(columns) { 2.16f*it/(columns-1)-1.08f }
    val z = FloatArray(rows) { it.toFloat()/(rows-1) }
    val colors = intArrayOf(0x394327a8, 0x68593acc, 0x946f48ef.toInt(), 0xbaaa50ff.toInt(),
        0xdafa59ca.toInt(), 0xeaff6787.toInt(), 0xfaff986f.toInt(), 0xffffcc94.toInt())
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { strokeCap = Paint.Cap.ROUND }
    val points = Array(colors.size) { FloatArray(columns*rows*2) }
    val counts = IntArray(colors.size)
    val real = FloatArray(columns*rows)
    val imaginary = FloatArray(columns*rows)
    val rippleX = FloatArray(columns)
    val rippleZ = FloatArray(columns)
    private var last = Float.NaN

    // The distance and falloff change only when the source moves. Resolve the phase
    // into two components so each subsequent frame needs just two multiplies per dot.
    fun move(amount: Float) {
        if (amount == last) return
        last = amount
        val focus = (amount-.5f)*1.23f
        for (row in z.indices) {
            val t = (z[row]-.5f)*2.28f
            for (column in x.indices) {
                val d = x[column]-focus
                val distance = sqrt(d*d+t*t*.38f)
                val amplitude = exp(-1.56f*distance)
                val phase = 9f*distance-amount*5f
                val index = row*columns+column
                real[index] = amplitude*cos(phase)
                imaginary[index] = amplitude*sin(phase)
            }
        }
    }
}

/** Set active=false when this preview is offscreen. The slider remains usable when paused. */
@Composable
fun LightField(modifier: Modifier = Modifier, active: Boolean = true, reduceMotion: Boolean = false) {
    val mesh = remember { WaveMesh() }
    var target by rememberSaveable { mutableFloatStateOf(.22f) }
    var direct by remember { mutableStateOf(false) }
    var running by rememberSaveable { mutableStateOf(true) }
    val scale = rememberCoroutineScope().coroutineContext[MotionDurationScale]?.scaleFactor ?: 1f
    val still = reduceMotion || scale <= 0f
    val progress by animateFloatAsState(target, if (direct || still) snap() else tween(720), label = "波源位置")
    var phase by remember { mutableFloatStateOf(.4f) }
    LaunchedEffect(active, running, still, scale) {
        if (!active || !running || still) return@LaunchedEffect
        var last = withFrameNanos { it }
        while (isActive) withFrameNanos { now ->
            phase += ((now-last)*1e-9f).coerceIn(0f,.065f) / scale
            last = now
        }
    }

    Column(modifier.fillMaxWidth()) {
        Canvas(Modifier.fillMaxWidth().aspectRatio(1.25f).clipToBounds().background(Color(0xff120621))) {
            val amount = if (direct || still) target else progress
            val clock = phase
            val c = cos(clock*2.4f)
            val s = sin(clock*2.4f)
            val horizontal = size.width*.68f
            val vertical = size.minDimension*.39f
            val canvas = drawContext.canvas.nativeCanvas
            with(mesh) {
                move(amount)
                counts.fill(0)
                for (i in x.indices) {
                    rippleX[i] = 5*x[i] + clock*1.15f
                    rippleZ[i] = 7*x[i] - clock*1.48f
                }
                for (j in z.indices) {
                    val depth = z[j]
                    val perspective = 1f/(1.5f-depth*.71f)
                    val far = (depth-.5f)*2.28f
                    val fade = .1f + .9f*sin(PI.toFloat()*depth).coerceAtLeast(0f).pow(.6f)
                    val light = .14f*sin(clock + depth*4f)
                    for (i in x.indices) {
                        val index = j*columns+i
                        val wave = real[index]*c + imaginary[index]*s
                        val height = .63f*wave + .21f*cos(rippleX[i]+4*depth) + .12f*sin(rippleZ[i]-7*depth)
                        val brightness = .55f+.41f*wave-.22f*x[i]+light+.2f*height
                        val band = (brightness*fade*colors.lastIndex).roundToInt().coerceIn(colors.indices)
                        val start = counts[band]
                        points[band][start] = center.x + x[i]*horizontal*perspective
                        points[band][start+1] = center.y + (.55f*far-height-.13f*x[i])*vertical*perspective
                        counts[band] += 2
                    }
                }
                for (i in colors.indices) {
                    if (counts[i] == 0) continue
                    val diameter = size.minDimension*(.005f+.0007f*i)
                    paint.color = colors[i]
                    paint.strokeWidth = diameter
                    canvas.drawPoints(points[i], 0, counts[i], paint)
                    if (i >= 4) {
                        paint.alpha = 23
                        paint.strokeWidth = diameter*3.6f
                        canvas.drawPoints(points[i], 0, counts[i], paint)
                    }
                }
            }
            drawCircle(Color(0xffffdcbe), 3.dp.toPx(),
                androidx.compose.ui.geometry.Offset(center.x+(amount-.5f)*1.23f*horizontal*.875f, center.y+vertical*.95f))
        }
        Slider(value = if (direct || still) target else progress,
            onValueChange = { direct = true; target = it },
            modifier = Modifier.semantics { contentDescription = "波源位置" })
        Row {
            TextButton(onClick = { direct = false; target = if (target < .5f) 1f else 0f }) {
                Text(if (target < .5f) "移向右侧" else "移向左侧")
            }
            if (!still) TextButton(onClick = { running = !running }) {
                Text(if (running) "暂停波动" else "继续波动")
            }
        }
    }
}
