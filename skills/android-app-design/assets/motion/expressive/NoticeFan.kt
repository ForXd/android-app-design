package studio.frame.motion.expressive

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.unit.dp

@Composable
fun NoticeFan(modifier: Modifier = Modifier) {
    val titles=listOf("纸张已入库","校样已确认","封面已送印")
    val times=listOf("09:12","09:24","09:38")
    val colors=listOf(Color(0xffd2a9a2),Color(0xffead6c0),Color(0xfff7e9d0))
    var open by rememberSaveable { mutableStateOf(false) }
    val progress by animateFloatAsState(if(open) 1f else 0f,tween(790,easing=LinearEasing),label="通知层叠")
    Column(modifier.fillMaxWidth().background(Color(0xff572634)).padding(16.dp)) {
        Text("版房来信",color=Color(0xfff4deca))
        Box(Modifier.fillMaxWidth().height(185.dp)
            .clickable(role=Role.Button,onClickLabel=if(open) "收起三条通知" else "展开三条通知"){open=!open},
            contentAlignment=Alignment.BottomCenter) {
            titles.forEachIndexed { i,title ->
                val depth=2-i
                val t=((progress-if(i==0) .08f else 0f)/(if(i==0) .92f else 1f)).coerceIn(0f,1f)
                val u=t*t*(3-2*t)
                val scale=1f-depth*.052f*(1-u)
                // Pin the newest message; older messages travel by their own depth and height.
                val a11y = Modifier.clearAndSetSemantics { if(open || depth==0) contentDescription=title+" "+times[i] }
                Box(Modifier.fillMaxWidth().height(46.dp).graphicsLayer {
                    translationY=-depth*(8f+48f*u).dp.toPx()
                    scaleX=scale;scaleY=scale;rotationZ=-depth*2.1f*(1-u)
                }.background(colors[i],RoundedCornerShape(5.dp)).then(a11y)) {
                    Row(Modifier.fillMaxSize().padding(horizontal=14.dp),horizontalArrangement=Arrangement.SpaceBetween,
                        verticalAlignment=Alignment.CenterVertically) {
                        Text(title,color=Color(0xff3b222a)); Text(times[i],color=Color(0xff57373c))
                    }
                }
            }
        }
        Text(if(open) "轻点收起" else "三条通知 · 轻点展开", color=Color(0xfff4deca),modifier=Modifier.padding(top=10.dp))
    }
}
