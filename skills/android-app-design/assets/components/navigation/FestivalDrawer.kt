package studio.motionatlas.components.navigation

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

@Composable
fun FestivalDrawer() {
    val sections = listOf("全景放映", "沿岸单元", "山野单元")
    val shows = listOf(listOf("潮汐之间", "群山来信", "夜航手记"), listOf("潮汐之间", "夜航手记"), listOf("群山来信"))
    var selected by rememberSaveable { mutableIntStateOf(0) }
    val drawer = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    BackHandler(drawer.isOpen) { scope.launch { drawer.close() } }
    ModalNavigationDrawer(drawerState = drawer, drawerContent = {
        ModalDrawerSheet {
            Text("节目单元", Modifier.padding(16.dp))
            sections.forEachIndexed { index, title ->
                NavigationDrawerItem(
                    label = { Text(title) }, selected = selected == index,
                    onClick = {
                        selected = index
                        scope.launch { drawer.close() }
                    }
                )
            }
        }
    }) {
        Column(Modifier.padding(16.dp)) {
            TextButton(onClick = { scope.launch { drawer.open() } }) { Text("影展目录") }
            Text(sections[selected], style = MaterialTheme.typography.headlineMedium)
            shows[selected].forEach { Text(it, Modifier.padding(vertical = 8.dp)) }
        }
    }
}
