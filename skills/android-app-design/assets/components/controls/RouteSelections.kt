package studio.frame.components.controls

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.input.key.*
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt

private data class TripMode(val name: String, val estimate: String, val points: List<Pair<Float, Float>>)
private val travelModes = listOf(
    TripMode("步行", "42 分钟 · 3.1 km", listOf(.1f to .8f, .27f to .66f, .34f to .48f, .66f to .5f, .9f to .2f)),
    TripMode("骑行", "18 分钟 · 4.6 km", listOf(.1f to .8f, .19f to .42f, .36f to .27f, .65f to .14f, .9f to .2f)),
    TripMode("公交", "25 分钟 · 5.2 km", listOf(.1f to .8f, .32f to .87f, .65f to .69f, .81f to .56f, .9f to .2f))
)

@Composable
fun TravelModeSelector(modifier: Modifier = Modifier) {
    var selected by rememberSaveable { mutableIntStateOf(0) }
    val focus = remember { travelModes.map { FocusRequester() } }
    val mode = travelModes[selected]
    val ink = MaterialTheme.colorScheme.primary
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("车站到灯塔", style = MaterialTheme.typography.titleLarge)
        Canvas(Modifier.fillMaxWidth().height(100.dp)) {
            drawRect(Color(0xFFC9D9C6))
            drawLine(Color(0xFFA5C9CA), Offset(0f, size.height * .85f), Offset(size.width, size.height * .27f), 9.dp.toPx())
            val path = mode.points.map { Offset(it.first * size.width, it.second * size.height) }
            path.zipWithNext().forEach { (a, b) -> drawLine(ink, a, b, 3.dp.toPx(), StrokeCap.Round) }
            listOf(path.first(), path.last()).forEach { point ->
                drawCircle(ink, 5.dp.toPx(), point)
                drawCircle(Color.White, 2.dp.toPx(), point)
            }
        }
        Row(Modifier.selectableGroup(), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
            travelModes.forEachIndexed { i, item ->
                Surface(color = if (selected == i) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface) {
                    Text(item.name, Modifier.focusRequester(focus[i]).onPreviewKeyEvent { event ->
                        if (event.type != KeyEventType.KeyDown) return@onPreviewKeyEvent false
                        val direction = when (event.key) {
                            Key.DirectionRight -> 1
                            Key.DirectionLeft -> -1
                            else -> return@onPreviewKeyEvent false
                        }
                        selected = (i + direction + travelModes.size) % travelModes.size
                        focus[selected].requestFocus()
                        true
                    }.selectable(selected == i, role = Role.RadioButton) { selected = i }
                        .padding(horizontal = 14.dp, vertical = 14.dp))
                }
            }
        }
        Text(mode.estimate)
    }
}

private val walks = listOf(
    "西湾木栈道" to listOf("湖景", "补给"),
    "松林环线" to listOf("骑行", "补给"),
    "滨水绿道" to listOf("湖景", "骑行")
)

@Composable
fun TrailFilterChips(modifier: Modifier = Modifier) {
    val tags = listOf("湖景", "骑行", "补给")
    var selection by rememberSaveable { mutableIntStateOf(0) }
    val matches = walks.filter { (_, features) ->
        tags.indices.all { i -> selection and (1 shl i) == 0 || tags[i] in features }
    }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("挑一条步道", style = MaterialTheme.typography.titleLarge)
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            tags.forEachIndexed { i, tag ->
                FilterChip(selected = selection and (1 shl i) != 0, onClick = { selection = selection xor (1 shl i) }, label = { Text(tag) })
            }
        }
        if (matches.isEmpty()) {
            Text("没有同时符合这些条件的步道。")
            TextButton(onClick = { selection = 0 }) { Text("清除条件") }
        }
        matches.forEach { (name, features) -> Text("$name  ·  ${features.joinToString(" / ")}") }
    }
}

private val rooms = listOf("松风小院" to 250, "白塔客房" to 350, "泊岸旅店" to 450,
    "风廊客栈" to 550, "临湖山舍" to 650, "栖湾小屋" to 750)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StayBudgetRange(modifier: Modifier = Modifier) {
    var minimum by rememberSaveable { mutableIntStateOf(300) }
    var maximum by rememberSaveable { mutableIntStateOf(700) }
    val matches = rooms.filter { (_, price) -> price in minimum..maximum }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("每晚预算", style = MaterialTheme.typography.titleLarge)
        Text("¥$minimum — ¥$maximum", style = MaterialTheme.typography.headlineSmall)
        Row(horizontalArrangement = Arrangement.spacedBy(3.dp), verticalAlignment = Alignment.Bottom) {
            rooms.forEach { (_, price) ->
                Surface(
                    color = if (price in minimum..maximum) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                    modifier = Modifier.weight(1f).height((price / 18).dp)
                ) {}
            }
        }
        RangeSlider(
            value = minimum.toFloat()..maximum.toFloat(), valueRange = 200f..800f, steps = 11,
            onValueChange = { range ->
                minimum = (range.start / 50f).roundToInt() * 50
                maximum = (range.endInclusive / 50f).roundToInt() * 50
            }
        )
        Text(if (matches.isEmpty()) "此预算内暂无住宿" else "${matches.size} 处 · ${matches.joinToString("、") { it.first }}")
    }
}
