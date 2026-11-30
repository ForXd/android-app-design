package design.samples.motion.navigation

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.lerp

/**
 * Inline three-state navigation. Supply a place name, description and full-page paragraph.
 * The source stays composed, preserving its own text/scroll state while the reader peeks.
 */
@Composable
fun PeekWindow(
    place: String = "北岸灯塔",
    description: String = "沿旧码头步行约十五分钟，抵达看日出的岬角。",
    fullText: String = "堤岸尽头的红顶灯塔面向外海。清早的潮汐会漫过石阶，退潮后再沿步道折返。",
) {
    var mode by rememberSaveable { mutableIntStateOf(0) } // 0 source, 1 preview, 2 page
    var visited by rememberSaveable { mutableStateOf(false) }
    val linkFocus = remember { FocusRequester() }
    val peekFocus = remember { FocusRequester() }
    val pageFocus = remember { FocusRequester() }
    var sourceCenter by remember { mutableStateOf(Offset.Zero) }
    var stageCenter by remember { mutableStateOf(Offset.Zero) }
    val appear by animateFloatAsState(
        if (mode == 0) 0f else 1f, tween(if (mode == 0) 210 else 360), label = "peek opening"
    )
    val expansion by animateFloatAsState(if (mode == 2) 1f else 0f, tween(480), label = "promote page")
    BackHandler(enabled = mode != 0) { mode = 0 }
    LaunchedEffect(mode) {
        when (mode) {
            1 -> peekFocus.requestFocus()
            2 -> pageFocus.requestFocus()
            else -> if (visited) linkFocus.requestFocus()
        }
        Unit
    }
    val ink = Color(0xFF2A3D43)
    val paper = Color(0xFFFFF5DD)
    BoxWithConstraints(
        Modifier.fillMaxWidth().aspectRatio(1.4f).clipToBounds().background(Color(0xFFA7BCC2))
            .onGloballyPositioned { stageCenter = it.boundsInRoot().center },
        contentAlignment = Alignment.Center
    ) {
        Column(
            Modifier.fillMaxWidth(.88f).background(paper)
                .then(if (mode != 0) Modifier.clearAndSetSemantics {} else Modifier).padding(14.dp)
        ) {
            Text("沿岸邮局", color = ink, style = MaterialTheme.typography.labelMedium)
            Text("周末寄来的信", color = ink, style = MaterialTheme.typography.headlineSmall)
            Text("天亮后沿堤岸往北走，灯塔就在海雾散开的地方。", color = ink)
            TextButton(onClick = { visited = true; mode = 1 }, enabled = mode == 0,
                modifier = Modifier.focusRequester(linkFocus).onGloballyPositioned { sourceCenter = it.boundsInRoot().center }) {
                Text("预览$place")
            }
        }
        if (mode != 0 || appear > .001f) {
            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = .34f * appear))
                .clickable(enabled = mode == 1, onClickLabel = "关闭预览") { mode = 0 })
            val cardWidth = lerp(maxWidth * .78f, maxWidth, expansion)
            val cardHeight = lerp(maxHeight * .76f, maxHeight, expansion)
            val radius = (9f * (1f - expansion)).dp
            Column(
                Modifier.size(cardWidth, cardHeight).graphicsLayer {
                    translationX = (sourceCenter.x - stageCenter.x) * (1f - appear) * .55f
                    translationY = (sourceCenter.y - stageCenter.y) * (1f - appear) * .55f
                    scaleX = .68f + .32f * appear
                    scaleY = scaleX
                    alpha = appear
                }.clip(RoundedCornerShape(radius)).background(paper)
                    .semantics { paneTitle = if (mode == 2) "完整地点页" else "地点预览" }
            ) {
                Row(Modifier.fillMaxWidth().background(Color(0xFFEFE8D5)).padding(horizontal = 5.dp),
                    verticalAlignment = Alignment.CenterVertically) {
                    Text(if (mode == 2) "步行手册" else "地点预览", Modifier.weight(1f), color = ink,
                        style = MaterialTheme.typography.labelSmall)
                    if (mode == 1) {
                        TextButton(onClick = { mode = 2 }, modifier = Modifier.focusRequester(peekFocus)) { Text("展开") }
                        TextButton(onClick = { mode = 0 }) { Text("关闭") }
                    } else if (mode == 2) {
                        TextButton(onClick = { mode = 0 }, modifier = Modifier.focusRequester(pageFocus)) { Text("返回信件") }
                    }
                }
                Canvas(Modifier.fillMaxWidth().weight(1f).background(Color(0xFFC4DADB))) {
                    val coast = Path().apply {
                        moveTo(0f,0f); lineTo(size.width*.77f,0f)
                        cubicTo(size.width*.64f,size.height*.3f,size.width*.62f,size.height*.11f,size.width*.52f,size.height*.45f)
                        cubicTo(size.width*.43f,size.height*.8f,size.width*.32f,size.height*.45f,size.width*.23f,size.height)
                        lineTo(0f,size.height);close()
                    }
                    drawPath(coast, Color(0xFFE6DEBA))
                    drawCircle(Color(0xFFAC5039), 6.dp.toPx(), Offset(size.width*.52f,size.height*.45f))
                }
                Column(Modifier.padding(9.dp)) {
                    Text(place, color = ink, style = MaterialTheme.typography.titleLarge)
                    Text(description, color = ink, style = MaterialTheme.typography.bodySmall)
                    if (mode == 2) Text(fullText, color = ink, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}
