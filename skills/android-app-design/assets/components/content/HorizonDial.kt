package studio.motionatlas.components.content

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.unit.dp
import kotlin.math.*

@Composable
fun HorizonDial(image: Painter, modifier: Modifier = Modifier) {
    var saved by rememberSaveable { mutableFloatStateOf(0f) }
    var angle by rememberSaveable { mutableFloatStateOf(0f) }
    fun adjust(value: Float) { angle = (value.coerceIn(-15f,15f)*2).roundToInt()/2f }
    Column(modifier.fillMaxSize().padding(12.dp)) {
        Text("校正潮线",style=MaterialTheme.typography.headlineMedium)
        Box(Modifier.fillMaxWidth().weight(1f).clipToBounds()) {
            Image(image, "潮汐河道", Modifier.fillMaxSize().graphicsLayer {
                val radians = abs(angle)*Math.PI/180
                val ratio = max(size.width/size.height.coerceAtLeast(1f),size.height/size.width.coerceAtLeast(1f))
                val cropScale = (cos(radians)+ratio*sin(radians)).toFloat()
                rotationZ=angle; scaleX=cropScale; scaleY=cropScale
            }, contentScale=ContentScale.Crop)
            Canvas(Modifier.fillMaxSize()) {
                for (part in 1..2) {
                    val x=size.width*part/3f;val y=size.height*part/3f
                    drawLine(Color.White.copy(alpha=.65f), Offset(x,0f), Offset(x,size.height))
                    drawLine(Color.White.copy(alpha=.65f), Offset(0f,y), Offset(size.width,y))
                }
                drawLine(Color.Yellow, Offset(0f,size.height/2), Offset(size.width,size.height/2))
            }
        }
        Text("水平角度  ${angle}°", Modifier.padding(vertical=8.dp))
        Canvas(Modifier.fillMaxWidth().height(48.dp).background(MaterialTheme.colorScheme.surfaceVariant)
            .semantics {
                progressBarRangeInfo=ProgressBarRangeInfo(angle,-15f..15f,59)
                setProgress { adjust(it); true }
            }.pointerInput(Unit) {
                var atStart=0f;var traveled=0f
                detectHorizontalDragGestures(onDragStart={atStart=angle;traveled=0f},onDragCancel={angle=atStart}) { change,dx ->
                    change.consume();traveled+=dx;adjust(atStart-traveled/9.dp.toPx())
                }
            }) {
            val dist=9.dp.toPx()
            for(tick in -30..30) {
                val x=size.width/2+(tick-angle)*dist
                drawLine(Color.DarkGray,Offset(x,8.dp.toPx()),Offset(x,(if(tick%5==0) 26.dp else 17.dp).toPx()))
            }
            drawLine(Color(0xffa34b31),Offset(size.width/2,0f),Offset(size.width/2,size.height),2.dp.toPx())
        }
        Row {
            TextButton(onClick={adjust(angle-.5f)}){Text("−")}
            TextButton(onClick={adjust(0f)}){Text("归零")}
            TextButton(onClick={adjust(angle+.5f)}){Text("＋")}
        }
        Row {
            TextButton(enabled=saved!=angle,onClick={angle=saved}) { Text("取消") }
            Button(enabled=saved!=angle,onClick={saved=angle}) { Text("应用") }
        }
    }
}
