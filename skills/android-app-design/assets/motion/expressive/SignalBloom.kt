package studio.frame.motion.expressive

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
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
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.sin

/** Synthetic signal for an interaction preview; this component never reads the microphone. */
@Composable
fun SignalBloom(modifier: Modifier = Modifier) {
    var angleCycles by remember { mutableFloatStateOf(0f) }
    var amplitude by remember { mutableFloatStateOf(0f) }
    var strike by remember { mutableIntStateOf(0) }
    val colors = remember { listOf(0xff477b86,0xff5bd8a0,0xff84e0c5,0xffc6ed8f,0xfff7cd8c,0xffff947d,0xffed7a9a,0xffb688cf,0xff8576a7).map { Color(it) } }
    LaunchedEffect(strike) {
        if (strike == 0) return@LaunchedEffect
        val startAngle = angleCycles
        val startAmplitude = amplitude
        Animatable(0f).animateTo(1f, tween(1610, easing = LinearEasing)) {
            val pulse = sin(value * PI).coerceAtLeast(0.0).pow(1.15).toFloat()
            angleCycles = startAngle + 2f * value
            amplitude = startAmplitude * (1f-value) + (1f-startAmplitude) * pulse
        }
    }
    Column(modifier.fillMaxWidth().background(Color(0xff071515)).clickable(role=Role.Button, onClickLabel="触发合成脉冲"){strike++}.padding(16.dp)) {
        Text("声谱实验室 / 合成信号", color=Color(0xffc3e9ce))
        Canvas(Modifier.fillMaxWidth().height(158.dp)) {
            val angle=angleCycles*2*PI
            val energy=.35+.65*amplitude
            colors.forEachIndexed { i, color ->
                val spread=(i-4)/4.0
                val trace=Path()
                for(j in 0..120) {
                    val u=j/120.0
                    val a=u*2*PI
                    val envelope=sin(PI*u).coerceAtLeast(0.0).pow(1.12)
                    val harmonic=.62*sin(2*a+angle+spread*1.52)+.25*sin(3.5*a-angle*.76+spread*.83)+.16*cos(a+angle*.7-spread)
                    val y=(size.height*(.5+envelope*(energy*harmonic*.42+spread*.076))).toFloat()
                    val x=(size.width*u).toFloat()
                    if(j==0)trace.moveTo(x,y) else trace.lineTo(x,y)
                }
                drawPath(trace,color,style=Stroke(if(i==4) 2.5.dp.toPx() else 1.4.dp.toPx()))
            }
        }
        Text(if(strike==0) "点按触发脉冲" else "再次触发",color=Color(0xffd0e9ae))
    }
}
