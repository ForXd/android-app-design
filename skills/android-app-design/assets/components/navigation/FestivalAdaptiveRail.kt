package studio.motionatlas.components.navigation

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun FestivalAdaptiveRail() {
    val tabs = listOf("放映", "场馆", "行程")
    val marks = listOf("▤", "⌖", "◷")
    val pages = listOf("群山来信\n18:15 · 山脚礼堂", "灯塔放映厅\n16:40 · 潮汐之间", "夜航手记\n20:30 · 港湾露台")
    var active by rememberSaveable { mutableIntStateOf(0) }
    // The preview can override the breakpoint; the route state stays above either layout.
    var overrideWide by rememberSaveable { mutableStateOf<Boolean?>(null) }
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val wide = overrideWide ?: (maxWidth >= 600.dp)
        Column {
            TextButton(onClick = { overrideWide = !wide }) { Text(if (wide) "切换底栏" else "切换侧栏") }
            Row(Modifier.weight(1f)) {
                if (wide) NavigationRail {
                    tabs.forEachIndexed { i, title ->
                        NavigationRailItem(active == i, { active = i }, icon = { Text(marks[i]) }, label = { Text(title) })
                    }
                }
                Column(Modifier.padding(18.dp)) {
                    Text(tabs[active], style = MaterialTheme.typography.labelLarge)
                    Text(pages[active], style = MaterialTheme.typography.headlineMedium)
                }
            }
            if (!wide) NavigationBar {
                tabs.forEachIndexed { i, title ->
                    NavigationBarItem(active == i, { active = i }, icon = { Text(marks[i]) }, label = { Text(title) })
                }
            }
        }
    }
}
