package studio.motionatlas.components.content

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.roundToInt

@Composable
fun SwipeTools(photo: DeskPhoto, starred: Boolean, onStarChanged: (Boolean) -> Unit, modifier: Modifier = Modifier) {
    key(photo.id) {
        val width = with(LocalDensity.current) { 80.dp.toPx() }
        var open by rememberSaveable { mutableStateOf(false) }
        var drag by remember { mutableStateOf<Float?>(null) }
        val anchor = if (open) -width else 0f
        val x by animateFloatAsState(drag ?: anchor, if (drag == null) tween(160) else snap(), label = "行操作")
        BackHandler(enabled = open) { open = false }
        Box(modifier.fillMaxWidth().heightIn(min = 56.dp).clipToBounds()
            .background(MaterialTheme.colorScheme.secondaryContainer)) {
            if (open) TextButton(onClick = { onStarChanged(!starred); open = false },
                modifier = Modifier.align(Alignment.CenterEnd).width(80.dp)) {
                Text(if (starred) "移除星标" else "加星")
            }
            Row(Modifier.offset { IntOffset(x.roundToInt(), 0) }.fillMaxWidth()
                .background(MaterialTheme.colorScheme.surface)
                .pointerInput(width) {
                    detectHorizontalDragGestures(
                        onDragStart = { drag = if (open) -width else 0f },
                        onDragEnd = {
                            val initial = if (open) -width else 0f
                            val delta = (drag ?: initial) - initial
                            if (abs(delta) >= width * .28f) open = delta < 0
                            drag = null
                        },
                        onDragCancel = { drag = null }
                    ) { change, dx ->
                        change.consume()
                        drag = ((drag ?: 0f) + dx).coerceIn(-width, 0f)
                    }
                }.padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Image(photo.image, null, Modifier.size(64.dp, 54.dp), contentScale = ContentScale.Crop)
                Text(photo.title + if (starred) " ★" else "", Modifier.weight(1f).padding(horizontal = 8.dp))
                TextButton(onClick = { open = !open }, modifier = Modifier.semantics {
                    stateDescription = if (open) "操作已展开" else "操作已收起"
                }) { Text("更多") }
            }
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun LocationIndex(modifier: Modifier = Modifier) {
    val sections = remember { listOf(
        "北岸" to listOf("海雾哨所", "北坡灯站", "旧盐田", "礁石湾", "云梯台阶", "西侧礁台"),
        "河口" to listOf("金色浅滩", "候潮渡口", "回流航道", "滩尾堤坝", "海草湿地", "滩头船屋"),
        "南港" to listOf("夜港平台", "渔船棚", "转运栈桥", "港务灯楼", "泊船石阶", "旧防波堤")
    ) }
    val starts = remember(sections) { sections.runningFold(0) { sum, group -> sum + group.second.size + 1 }.dropLast(1) }
    val state = rememberLazyListState()
    val selected by remember { derivedStateOf { starts.indexOfLast { it <= state.firstVisibleItemIndex }.coerceAtLeast(0) } }
    val scope = rememberCoroutineScope()
    Row(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        LazyColumn(state = state, modifier = Modifier.height(190.dp).weight(1f)) {
            for ((area, locations) in sections) {
                stickyHeader(key = area) {
                    Surface(color = MaterialTheme.colorScheme.surfaceVariant) {
                        Text(area, Modifier.fillMaxWidth().padding(8.dp))
                    }
                }
                items(locations.size, key = { locations[it] }) { i ->
                    Text(locations[i], Modifier.fillMaxWidth().heightIn(min = 48.dp).padding(10.dp))
                }
            }
        }
        Column {
            sections.forEachIndexed { index, section ->
                FilterChip(selected == index,
                    onClick = { scope.launch { state.animateScrollToItem(starts[index]) } },
                    label = { Text(section.first) })
            }
        }
    }
}
