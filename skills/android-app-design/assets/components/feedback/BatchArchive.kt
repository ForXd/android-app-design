package studio.frame.components.feedback

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.selection.toggleable
import androidx.compose.ui.Alignment
import androidx.compose.ui.semantics.Role

@Composable
fun BatchArchive(modifier: Modifier = Modifier) {
    val names = listOf("灯塔晨光", "退潮河口", "渔船归岸")
    var archive by remember { mutableStateOf(emptySet<Int>()) }
    var selection by remember { mutableStateOf(emptySet<Int>()) }
    var viewingArchive by remember { mutableStateOf(false) }
    val visible = names.indices.filter { (it in archive) == viewingArchive }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("镜头校样", style = MaterialTheme.typography.titleLarge)
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            FilterChip(selected = !viewingArchive, onClick = { viewingArchive = false; selection = emptySet() },
                label = { Text("待整理 ${names.size - archive.size}") })
            FilterChip(selected = viewingArchive, onClick = { viewingArchive = true; selection = emptySet() },
                label = { Text("已归档 ${archive.size}") })
        }
        visible.forEach { id ->
            val checked = id in selection
            Row(Modifier.fillMaxWidth().toggleable(value = checked, role = Role.Checkbox,
                onValueChange = { selection = if (it) selection + id else selection - id })
                .heightIn(min = 48.dp), verticalAlignment = Alignment.CenterVertically) {
                Checkbox(checked = checked, onCheckedChange = null)
                Spacer(Modifier.width(8.dp)); Text(names[id])
            }
        }
        if (visible.isEmpty()) Text("此处暂无镜头。")
        Button(enabled = selection.isNotEmpty(), onClick = {
            archive = if (viewingArchive) archive - selection else archive + selection
            selection = emptySet()
        }) { Text((if (viewingArchive) "移回待整理" else "归档所选") + " · ${selection.size}") }
    }
}
