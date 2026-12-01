package studio.motionatlas.components.navigation

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun FestivalArchivePath() {
    val children = mapOf(
        "档案" to listOf("海岸", "山野"), "海岸" to listOf("潮汐之间", "夜航手记"),
        "山野" to listOf("群山来信")
    )
    val notes = mapOf("潮汐之间" to "从海岬灯塔走向退潮的河口。", "夜航手记" to "沿着暖灯驶回夜港。", "群山来信" to "沿着一条山路寻找春天。")
    var path by rememberSaveable { mutableStateOf(arrayListOf("档案", "海岸")) }
    fun truncate(size: Int) { path = ArrayList(path.take(size)) }
    BackHandler(path.size > 1) { truncate(path.size - 1) }
    Column(Modifier.padding(12.dp)) {
        Row(Modifier.horizontalScroll(rememberScrollState())) {
            path.forEachIndexed { i, name ->
                if (i > 0) Text("/", Modifier.padding(top = 12.dp))
                if (i == path.lastIndex) Text(name, Modifier.padding(12.dp))
                else TextButton(onClick = { truncate(i + 1) }) { Text(name) }
            }
        }
        val current = path.last()
        Text(current, style = MaterialTheme.typography.headlineMedium)
        val nested = children[current]
        if (nested != null) nested.forEach { name ->
            TextButton(onClick = { path = ArrayList(path + name) }) { Text(name) }
        } else {
            Text(notes[current].orEmpty())
            TextButton(onClick = { truncate(path.size - 1) }) { Text("返回上一级") }
        }
    }
}
