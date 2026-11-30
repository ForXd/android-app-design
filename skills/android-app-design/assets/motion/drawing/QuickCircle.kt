package studio.frame.motion.drawing

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.MotionDurationScale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import kotlin.coroutines.coroutineContext
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

private data class BrushSample(val point: Offset, val pressure: Float = .5f)

private fun roundSpecimen(): List<BrushSample> = (0..98).map { i ->
    val a=2*PI*i/98-.67
    val r=.33+.028*sin(a*3+.3)+.019*sin(a*5-1.1)+.008*sin(a*9)
    BrushSample(Offset((cos(a)*r).toFloat(),(sin(a)*r*.97).toFloat()),(.55+.3*sin(a*2+.8)).toFloat())
}

// Coordinates are normalized against the canvas's smaller dimension so rotation preserves shape.
private fun fitNearCircle(points: List<BrushSample>): List<BrushSample>? {
    if(points.size<12) return null
    val left=points.minOf { it.point.x }; val right=points.maxOf { it.point.x }
    val top=points.minOf { it.point.y }; val bottom=points.maxOf { it.point.y }
    val w=right-left; val h=bottom-top
    if(min(w,h)<.09f || min(w,h)/max(w,h)<.72f) return null
    val center=Offset((left+right)/2,(top+bottom)/2)
    val radius=(w+h)/4
    if((points.first().point-points.last().point).getDistance()>.56f*radius) return null
    val perimeter=points.zipWithNext().sumOf { (a,b) -> (a.point-b.point).getDistance().toDouble() }
    if(perimeter !in (2*PI*radius*.8)..(2*PI*radius*1.22)) return null
    var deviation=0.0
    val bins=mutableSetOf<Int>()
    val result=points.map { sample ->
        val delta=sample.point-center
        val angle=atan2(delta.y.toDouble(),delta.x.toDouble())
        val error=delta.getDistance()-radius
        deviation+=error*error
        bins.add(floor((angle+PI)*12/(2*PI)).toInt()%12)
        BrushSample(center + Offset((radius*cos(angle)).toFloat(),(radius*sin(angle)).toFloat()), sample.pressure)
    }.toMutableList()
    if(bins.size<11 || sqrt(deviation/points.size)/radius>.16) return null
    result[result.lastIndex]=result.first()
    return result
}

@Composable
fun QuickCircle(modifier: Modifier = Modifier) {
    var raw by remember { mutableStateOf(roundSpecimen()) }
    var fitted by remember { mutableStateOf(fitNearCircle(raw)) }
    var snapped by remember { mutableStateOf(false) }
    var down by remember { mutableStateOf(false) }
    var anchor by remember { mutableStateOf(Offset.Zero) }
    var example by remember { mutableIntStateOf(0) }
    val blend by animateFloatAsState(if(snapped) 1f else 0f,tween(330,easing=FastOutSlowInEasing),label="停笔套准")
    LaunchedEffect(down,anchor) {
        if(down && !snapped) {
            delay(440)
            fitted=fitNearCircle(raw)
            if(fitted!=null) snapped=true
        }
    }
    LaunchedEffect(example) {
        if(example>0) {
            val seed=roundSpecimen()
            val durationScale=coroutineContext[MotionDurationScale]?.scaleFactor ?: 1f
            if(durationScale>0f) {
                for(n in 3 until seed.size step 3) { raw=seed.take(n);delay((24*durationScale).toLong()) }
                raw=seed
                delay(440)
            } else raw=seed
            fitted=fitNearCircle(raw);snapped=fitted!=null
        }
    }
    Column(modifier.fillMaxWidth().background(Color(0xfff3ebd5)).padding(12.dp)) {
        Text("套准画室",color=Color(0xff23334a))
        Canvas(Modifier.fillMaxWidth().height(225.dp)
            .semantics { contentDescription="可手绘近圆；下方按钮支持示范、套准和还原" }
            .pointerInput(Unit) {
                awaitEachGesture {
                    val first=awaitFirstDown(requireUnconsumed=false)
                    example=0; snapped=false; fitted=null; down=true
                    fun norm(p:Offset):Offset = (p-Offset(size.width/2f,size.height/2f)) /
                        min(size.width,size.height).coerceAtLeast(1).toFloat()
                    val start=norm(first.position);raw=listOf(BrushSample(start));anchor=start;first.consume()
                    try {
                        while(true) {
                            val event=awaitPointerEvent()
                            val change=event.changes.firstOrNull { it.id==first.id } ?: break
                            if(!change.pressed)break
                            val p=norm(change.position)
                            if(!snapped && (p-raw.last().point).getDistance()>.003f) {
                                raw=raw+BrushSample(p,change.pressure.coerceIn(.2f,1f))
                                if((p-anchor).getDistance()>.012f)anchor=p
                            }
                            change.consume()
                        }
                    } finally {
                        down=false
                        if(!snapped)fitted=fitNearCircle(raw)
                    }
                }
            }) {
            if(raw.isEmpty()) return@Canvas
            val aligned=fitted
            val pts=raw.mapIndexed { i,s ->
                val q=aligned?.getOrNull(i)?.point ?: s.point
                center+(s.point+(q-s.point)*blend)*size.minDimension
            }
            if(pts.size==1) {drawCircle(Color(0xff19365a),3.dp.toPx(),pts.first());return@Canvas}
            val left=ArrayList<Offset>(pts.size);val right=ArrayList<Offset>(pts.size)
            for(i in pts.indices) {
                val direction=pts[(i+1).coerceAtMost(pts.lastIndex)]-pts[(i-1).coerceAtLeast(0)]
                val normal=Offset(-direction.y,direction.x)/direction.getDistance().coerceAtLeast(.01f)
                val half=(2.5f+2.4f*raw[i].pressure).dp.toPx()
                left.add(pts[i]+normal*half);right.add(pts[i]-normal*half)
            }
            val outline=Path().apply {
                moveTo(left.first().x,left.first().y)
                left.drop(1).forEach {lineTo(it.x,it.y)}
                right.asReversed().forEach {lineTo(it.x,it.y)}
                close()
            }
            drawPath(outline,Color(0xff19365a))
        }
        Text(if(snapped) "已套准，可还原原笔迹" else "画个近圆，按住收笔处",color=Color(0xff23334a))
        Row {
            TextButton(onClick={snapped=false; fitted=null;example++}){Text("示范一笔")}
            Button(enabled=fitted!=null && !down,onClick={example=0;snapped=!snapped}){
                Text(if(snapped) "还原手稿" else "套准")
            }
        }
    }
}
