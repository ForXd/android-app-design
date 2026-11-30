import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp

@Composable
fun ReadingPeriodTabs() {
    val periods = listOf("今日", "本周", "本月")
    val totals = listOf("42 分钟", "5.2 小时", "18.5 小时")
    val activity = listOf(
        listOf(25, 34, 18, 53, 72, 44, 32),
        listOf(70, 46, 87, 55, 76, 39, 65),
        listOf(36, 58, 79, 55, 67, 75, 93)
    )
    var selected by rememberSaveable { mutableIntStateOf(0) }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("阅读时光", style = MaterialTheme.typography.titleLarge)
        BoxWithConstraints(
            Modifier.fillMaxWidth().clip(CircleShape)
                .background(MaterialTheme.colorScheme.surfaceVariant).padding(4.dp)
        ) {
            val tabWidth = maxWidth / periods.size.toFloat()
            val x by animateDpAsState(
                tabWidth * selected.toFloat(), tween(220), label = "indicator"
            )
            Box(
                Modifier.offset(x = x).width(tabWidth).height(48.dp)
                    .background(MaterialTheme.colorScheme.primary, CircleShape)
            )
            Row(Modifier.fillMaxWidth().selectableGroup()) {
                periods.forEachIndexed { index, period ->
                    val active = selected == index
                    Box(
                        Modifier.weight(1f).height(48.dp).clip(CircleShape)
                            .selectable(selected = active, role = Role.Tab) { selected = index },
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            period,
                            color = if (active) MaterialTheme.colorScheme.onPrimary
                                else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.Bottom) {
            Text(totals[selected], style = MaterialTheme.typography.headlineMedium)
            Row(Modifier.height(48.dp), horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.Bottom) {
                activity[selected].forEachIndexed { index, percent ->
                    val fraction by animateFloatAsState(percent / 100f, tween(220), label = "bar")
                    val color = if (index == 5) MaterialTheme.colorScheme.secondary
                                else MaterialTheme.colorScheme.primary
                    Box(Modifier.width(8.dp).fillMaxHeight(fraction).background(color))
                }
            }
        }
    }
}
