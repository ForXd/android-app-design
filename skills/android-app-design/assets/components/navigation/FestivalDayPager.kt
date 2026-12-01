package studio.motionatlas.components.navigation

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.key.*
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

@Composable
fun FestivalDayPager() {
    val days = listOf("周五", "周六", "周日")
    val films = listOf("16:40  潮汐之间", "18:15  群山来信", "20:30  夜航手记")
    val pager = rememberPagerState { days.size }
    val scope = rememberCoroutineScope()
    Column {
        TabRow(pager.currentPage, modifier = Modifier.onPreviewKeyEvent { event ->
            if (event.type != KeyEventType.KeyDown) return@onPreviewKeyEvent false
            val next = when (event.key) {
                Key.DirectionLeft -> pager.currentPage - 1
                Key.DirectionRight -> pager.currentPage + 1
                else -> return@onPreviewKeyEvent false
            }
            scope.launch { pager.animateScrollToPage(next.coerceIn(days.indices)) }
            true
        }) {
            days.forEachIndexed { index, day ->
                Tab(
                    selected = index == pager.currentPage,
                    onClick = { scope.launch { pager.animateScrollToPage(index) } },
                    text = { Text(day) }
                )
            }
        }
        HorizontalPager(state = pager, modifier = Modifier.fillMaxWidth()) { page ->
            Column(Modifier.fillMaxWidth().padding(24.dp)) {
                Text(days[page], style = MaterialTheme.typography.labelLarge)
                Text(films[page], style = MaterialTheme.typography.headlineMedium)
            }
        }
    }
}
