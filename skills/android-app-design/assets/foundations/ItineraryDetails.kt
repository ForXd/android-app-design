import androidx.compose.animation.*
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.dp

@Composable
fun ItineraryDetails() {
    var expanded by rememberSaveable { mutableStateOf(false) }

    Column(Modifier.fillMaxWidth()) {
        Text("周末行程", style = MaterialTheme.typography.labelMedium)
        Text("杭州漫步", style = MaterialTheme.typography.titleLarge)
        Row(
            Modifier.fillMaxWidth().heightIn(min = 48.dp)
                .semantics { stateDescription = if (expanded) "已展开" else "已折叠" }
                .clickable(
                    role = Role.Button,
                    onClickLabel = if (expanded) "收起行程" else "展开行程"
                ) { expanded = !expanded }.padding(horizontal = 16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(Modifier.weight(1f)) {
                Text("西湖西线", style = MaterialTheme.typography.titleMedium)
                Text("步行路线", style = MaterialTheme.typography.bodySmall)
            }
            Text(if (expanded) "收起" else "展开")
        }
        AnimatedVisibility(
            visible = expanded,
            enter = expandVertically(tween(220), expandFrom = Alignment.Top) + fadeIn(tween(220)),
            exit = shrinkVertically(tween(220), shrinkTowards = Alignment.Top) + fadeOut(tween(220))
        ) {
            Column(
                Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text("09:00  曲院风荷")
                Text("10:30  茅家埠")
            }
        }
    }
}
