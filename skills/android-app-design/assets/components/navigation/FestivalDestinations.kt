package studio.motionatlas.components.navigation

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun FestivalDestinations() {
    val destinations = listOf("放映", "场馆", "行程")
    val lists = listOf(
        listOf("潮汐之间", "群山来信", "夜航手记"),
        listOf("灯塔放映厅", "山脚礼堂", "港湾露台"),
        listOf("16:40 潮汐之间", "20:30 夜航手记")
    )
    var active by rememberSaveable { mutableIntStateOf(0) }
    // Each root keeps its own item and depth. Primitive arrays survive recreation.
    var items by rememberSaveable { mutableStateOf(IntArray(3)) }
    var depths by rememberSaveable { mutableStateOf(IntArray(3)) }
    fun setDepth(depth: Int) {
        depths = depths.copyOf().also { it[active] = depth }
    }
    BackHandler(enabled = depths[active] > 0) { setDepth(depths[active] - 1) }
    Scaffold(bottomBar = {
        NavigationBar {
            destinations.forEachIndexed { index, label ->
                NavigationBarItem(
                    selected = active == index,
                    onClick = { active = index },
                    icon = { Text(listOf("▤", "⌖", "◷")[index]) },
                    label = { Text(label) }
                )
            }
        }
    }) { insets ->
        AnimatedContent(Triple(active, depths[active], items[active]), Modifier.padding(insets), label = "destination") { (tab, depth, item) ->
            Column(Modifier.padding(16.dp)) {
                if (depth > 0) TextButton(onClick = { setDepth(depth - 1) }) { Text("返回") }
                when (depth) {
                    0 -> {
                        Text(destinations[tab], style = MaterialTheme.typography.headlineMedium)
                        lists[tab].forEachIndexed { index, text ->
                            TextButton(onClick = {
                                items = items.copyOf().also { it[tab] = index }
                                setDepth(1)
                            }) { Text(text) }
                        }
                    }
                    1 -> {
                        Text(lists[tab][item], style = MaterialTheme.typography.headlineMedium)
                        Button(onClick = { setDepth(2) }) { Text("查看场次信息") }
                    }
                    else -> {
                        val film = if (tab == 2 && item == 1) 2 else item
                        Text(lists[1][film], style = MaterialTheme.typography.titleLarge)
                        Text("${listOf("16:40", "18:15", "20:30")[film]} · ${lists[0][film]}")
                    }
                }
            }
        }
    }
}
