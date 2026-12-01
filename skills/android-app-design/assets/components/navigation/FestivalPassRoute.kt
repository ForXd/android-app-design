package studio.motionatlas.components.navigation

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun FestivalPassRoute() {
    val shows = listOf("16:40  潮汐之间", "20:30  夜航手记")
    val seats = listOf("A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4")
    val taken = listOf(setOf(2, 6), setOf(0, 4))
    var step by rememberSaveable { mutableIntStateOf(0) }
    var show by rememberSaveable { mutableIntStateOf(0) }
    var seat by rememberSaveable { mutableIntStateOf(-1) }
    BackHandler(step in 1..2) { step-- }
    AnimatedContent(step, transitionSpec = {
        val sign = if (targetState >= initialState) 1 else -1
        slideInHorizontally { it / 6 * sign } togetherWith slideOutHorizontally { -it / 6 * sign }
    }, label = "pass stage") { stage ->
        Column(Modifier.padding(16.dp)) {
            Text(listOf("选择场次", "选择座位", "核对行程", "已生成行程")[stage], style = MaterialTheme.typography.titleLarge)
            when (stage) {
                0 -> shows.forEachIndexed { i, text ->
                    FilterChip(selected = show == i, onClick = {
                        show = i
                        if (seat in taken[show]) seat = -1
                    }, label = { Text(text) })
                }
                1 -> seats.indices.chunked(4).forEach { seatRow ->
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        seatRow.forEach { i ->
                            FilterChip(selected = seat == i, onClick = { seat = i },
                                enabled = i !in taken[show], label = { Text(seats[i]) })
                        }
                    }
                }
                else -> Text("${shows[show]} · 座位 ${seats.getOrNull(seat).orEmpty()}")
            }
            Row {
                if (stage in 1..2) TextButton(onClick = { step-- }) { Text("上一步") }
                Button(enabled = stage != 1 || seat >= 0, onClick = {
                    if (stage == 3) { step = 0; show = 0; seat = -1 } else step++
                }) { Text(listOf("选择座位", "核对行程", "生成行程", "重新安排")[stage]) }
            }
        }
    }
}
