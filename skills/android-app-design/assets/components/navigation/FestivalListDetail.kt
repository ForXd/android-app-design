package studio.motionatlas.components.navigation

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.unit.dp

@Composable
fun FestivalListDetail() {
    val places = listOf("灯塔放映厅", "山脚礼堂", "港湾露台")
    val shows = listOf("16:40  潮汐之间", "18:15  群山来信", "20:30  夜航手记")
    var selected by rememberSaveable { mutableIntStateOf(-1) }
    var returnTo by remember { mutableIntStateOf(-1) }
    val focus = remember { List(places.size) { FocusRequester() } }
    fun back() { returnTo = selected; selected = -1 }
    BackHandler(selected >= 0) { back() }
    BoxWithConstraints {
        val split = maxWidth >= 600.dp
        Row(Modifier.fillMaxWidth()) {
            if (split || selected < 0) Column(Modifier.weight(1f).padding(12.dp)) {
                Text("场馆索引", style = MaterialTheme.typography.headlineSmall)
                places.forEachIndexed { index, place ->
                    TextButton(
                        onClick = { selected = index },
                        modifier = Modifier.focusRequester(focus[index])
                    ) { Text(if (selected == index) "• $place" else place) }
                }
                LaunchedEffect(returnTo) {
                    if (returnTo in focus.indices) { focus[returnTo].requestFocus(); returnTo = -1 }
                }
            }
            if (split || selected >= 0) Column(Modifier.weight(1.3f).padding(12.dp)) {
                if (selected < 0) Text("选择场馆，查看放映安排") else {
                    TextButton(onClick = { back() }) { Text("返回场馆列表") }
                    Text(places[selected], style = MaterialTheme.typography.titleLarge)
                    Text(shows[selected])
                }
            }
        }
    }
}
