import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DestinationFilter() {
    val filters = listOf("全部", "城市", "自然")
    var selected by rememberSaveable { mutableStateOf("全部") }
    var open by rememberSaveable { mutableStateOf(false) }
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val scope = rememberCoroutineScope()

    val places = listOf("上海街区漫游" to "城市", "莫干山森林步道" to "自然")
    val closeSheet: () -> Unit = {
        scope.launch {
            sheetState.hide()
            if (!sheetState.isVisible) open = false
        }
    }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("周末去处", Modifier.weight(1f), style = MaterialTheme.typography.titleLarge)
            OutlinedButton(onClick = { open = true }) { Text(if (selected == "全部") "筛选" else selected) }
        }
        places.filter { selected == "全部" || it.second == selected }.forEach { (name, category) ->
            Column {
                Text(name, style = MaterialTheme.typography.titleMedium)
                Text(category, style = MaterialTheme.typography.bodySmall)
            }
        }
    }

    if (open) {
        ModalBottomSheet(sheetState = sheetState, onDismissRequest = { open = false }) {
            Column(
                Modifier.fillMaxWidth().selectableGroup()
                    .padding(start = 24.dp, end = 24.dp, bottom = 24.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("筛选去处", Modifier.weight(1f), style = MaterialTheme.typography.titleLarge)
                    TextButton(onClick = closeSheet) { Text("关闭") }
                }
                filters.forEach { filter ->
                    Row(
                        Modifier.fillMaxWidth().heightIn(min = 48.dp)
                            .selectable(
                                selected = filter == selected,
                                role = Role.RadioButton,
                                onClick = {
                                    selected = filter
                                    closeSheet()
                                }
                            ),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        RadioButton(selected = filter == selected, onClick = null)
                        Spacer(Modifier.width(12.dp))
                        Text(filter)
                    }
                }
            }
        }
    }
}
