package studio.frame.motion.expressive

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathMeasure
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.abs

@Composable
fun InkTrace(modifier: Modifier = Modifier, quote: String = "在路上，\n留住微光。") {
    var marked by rememberSaveable(quote) { mutableStateOf(false) }
    var layout by remember(quote) { mutableStateOf<TextLayoutResult?>(null) }
    val strokeLength = remember(quote) { Animatable(if (marked) 1f else 0f) }
    LaunchedEffect(marked, quote) {
        val target = if (marked) 1f else 0f
        val duration = (980 * abs(target - strokeLength.value)).toInt().coerceAtLeast(105)
        strokeLength.animateTo(target, tween(duration, easing = LinearEasing))
    }
    Column(modifier.fillMaxWidth().background(Color(0xfff5edda)).clickable(
        role=Role.Button, onClickLabel=if(marked) "取消标记" else "标记摘句"
    ) { marked = !marked }.padding(22.dp)) {
        Text("间页书房 / 阅读札记",color=Color(0xff563132))
        Text(quote,color=Color(0xff302e39),fontSize=42.sp,lineHeight=55.sp,fontFamily=FontFamily.Serif,
            onTextLayout={layout=it}, modifier=Modifier.fillMaxWidth().padding(vertical=10.dp).drawBehind {
                val lines=layout ?: return@drawBehind
                val progress=strokeLength.value
                for(i in 0 until lines.lineCount) {
                    val t=(progress*(lines.lineCount-.15f)+.15f-i).coerceIn(0f,1f)
                    if(t<=0f || progress==0f) continue
                    val left=lines.getLineLeft(i)
                    val right=lines.getLineRight(i)
                    val height=lines.getLineBottom(i)-lines.getLineTop(i)
                    val y=lines.getLineBaseline(i)-height*.26f
                    val stroke=Path().apply {
                        moveTo(left,y)
                        quadraticTo((left+right)*.5f,y-height*.08f,right,y-height*.018f)
                    }
                    val measure=PathMeasure().apply {setPath(stroke,false)}
                    val drawn=Path()
                    measure.getSegment(0f,measure.length*t,drawn,true)
                    drawPath(drawn,Color(0xffefbf42),style=Stroke(width=height*.53f,cap=StrokeCap.Butt))
                }
            })
        Text(if(marked) "摘句已标记" else "点按标记摘句",color=Color(0xff563132))
    }
}
