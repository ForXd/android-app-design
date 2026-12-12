package studio.motion.field

import android.graphics.Paint
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.spring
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
import kotlinx.coroutines.isActive
import kotlin.math.*

private const val starCount = 2400

// Precompute both endpoints for each particle. A stable index keeps reversal deterministic.
private class StarCloud {
    val sphereX = FloatArray(starCount)
    val sphereY = FloatArray(starCount)
    val sphereZ = FloatArray(starCount)
    val diskX = FloatArray(starCount)
    val diskZ = FloatArray(starCount)
    val scatter = FloatArray(starCount)
    val colors = intArrayOf(0x663e35bf, 0x855946ec.toInt(), 0xaa765bff.toInt(), 0xc76488ff.toInt(),
        0xd645bcff.toInt(), 0xe54aefff.toInt(), 0xff9cffed.toInt())
    val points = Array(colors.size) { FloatArray(starCount * 2) }
    val counts = IntArray(colors.size)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { strokeCap = Paint.Cap.ROUND }

    init {
        val golden = PI * (3 - sqrt(5.0))
        for (i in 0 until starCount) {
            val t = (i + .5) / starCount
            val y = 1 - 2*t
            val r = sqrt(1 - y*y)
            sphereX[i] = (r * cos(i*golden)).toFloat()
            sphereY[i] = y.toFloat()
            sphereZ[i] = (r * sin(i*golden)).toFloat()
            val noise = sin(i*950.31) * cos(i*149.1)
            scatter[i] = noise.toFloat()
            val arm = sqrt(t)*2*PI*1.53 + (i%4)*PI/2 + .27*noise
            val radius = .12 + sqrt(t)*1.06 + .065*noise
            diskX[i] = (radius*cos(arm)).toFloat()
            diskZ[i] = (radius*sin(arm)).toFloat()
        }
    }
}

/** Pass active=false when the host page is offscreen. The controls also work with motion disabled. */
@Composable
fun ParticleCore(modifier: Modifier = Modifier, active: Boolean = true, reduceMotion: Boolean = false) {
    val cloud = remember { StarCloud() }
    var target by rememberSaveable { mutableFloatStateOf(0f) }
    var direct by remember { mutableStateOf(false) }
    var running by rememberSaveable { mutableStateOf(true) }
    val scale = rememberCoroutineScope().coroutineContext[MotionDurationScale]?.scaleFactor ?: 1f
    val still = reduceMotion || scale <= 0f
    val progress by animateFloatAsState(target, if (direct || still) snap()
        else spring(dampingRatio = .68f, stiffness = 95f), label = "星盘展开")
    var phase by remember { mutableFloatStateOf(.4f) }
    LaunchedEffect(active, running, still, scale) {
        if (!active || !running || still) return@LaunchedEffect
        var last = withFrameNanos { it }
        while (isActive) withFrameNanos { now ->
            phase += ((now-last)*1e-9f).coerceIn(0f, .065f) / scale
            last = now
        }
    }

    Column(modifier.fillMaxWidth()) {
        Canvas(Modifier.fillMaxWidth().aspectRatio(1.25f).clipToBounds().background(Color(0xff060920))) {
            val amount = if (direct || still) target else progress
            val clock = phase
            val spin = clock*.47f + amount*.86f
            val pitch = .31f + .22f*sin(clock*.55f)
            val c = cos(pitch); val s = sin(pitch)
            val cs = cos(spin); val sn = sin(spin)
            val radius = size.minDimension*.37f
            val wobble = .05f * sin(clock*1.9f)
            val tilt = .045f * cos(clock*2.5f)
            with(cloud) {
                counts.fill(0)
                for (i in 0 until starCount) {
                    val n = scatter[i]
                    val k = amount + .14f*n*amount*(1f-amount)
                    val rest = (1f-k)*(1f+wobble*n)
                    val x0 = rest*sphereX[i] + k*diskX[i]
                    val z0 = rest*sphereZ[i] + k*diskZ[i]
                    val x = x0*cs - z0*sn
                    val z = z0*cs + x0*sn
                    val y = sphereY[i]*(1f-k) + k*(.06f*n + tilt*diskX[i])
                    val depth = z*c - y*s
                    val zoom = radius/(1f-.21f*depth)
                    val band = ((.5f+.38f*depth+.1f*n)*colors.lastIndex).roundToInt().coerceIn(colors.indices)
                    val start = counts[band]
                    points[band][start] = center.x + x*zoom
                    points[band][start+1] = center.y + (y*c+z*s-.19f*x*k)*zoom
                    counts[band] += 2
                }
                // One batch per depth level. The near particles get a second, soft halo pass.
                val canvas = drawContext.canvas.nativeCanvas
                for (i in colors.indices) {
                    if (counts[i] == 0) continue
                    val width = radius*(.005f+.0017f*i)
                    paint.color = colors[i]
                    paint.strokeWidth = width
                    canvas.drawPoints(points[i], 0, counts[i], paint)
                    if (i >= 4) {
                        paint.alpha = 17
                        paint.strokeWidth = width*4f
                        canvas.drawPoints(points[i], 0, counts[i], paint)
                    }
                }
            }
        }
        Slider(value = if (direct || still) target else progress.coerceIn(0f,1f),
            onValueChange = { direct = true; target = it },
            modifier = Modifier.semantics { contentDescription = "星盘展开程度" })
        Row {
            TextButton(onClick = { direct = false; target = if (target < .5f) 1f else 0f }) {
                Text(if (target < .5f) "展开星盘" else "聚合成球")
            }
            if (!still) TextButton(onClick = { running = !running }) {
                Text(if (running) "暂停旋转" else "继续旋转")
            }
        }
    }
}
