package studio.frame.components.controls

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

/** The same insertion operation drives the default and alternate positions. */
@Composable
fun SplitRouteButton(modifier: Modifier = Modifier) {
    var insertedAt by rememberSaveable { mutableIntStateOf(-1) }
    var menu by remember { mutableStateOf(false) }
    val names = mutableListOf("北岸车站", "潮间书店")
    if (insertedAt >= 0) names.add(insertedAt, "海岬灯塔")
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("海岬灯塔", style = MaterialTheme.typography.headlineSmall)
        Text(names.mapIndexed { i, name -> "${i + 1}. $name" }.joinToString("  ›  "))
        if (insertedAt < 0) {
            Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                Button(onClick = { insertedAt = names.size }) { Text("加入行程") }
                Box {
                    FilledTonalButton(
                        onClick = { menu = true },
                        modifier = Modifier.semantics { contentDescription = "选择插入位置" }
                    ) { Text("▾") }
                    DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                        listOf("设为第一站", "插为第二站").forEachIndexed { position, label ->
                            DropdownMenuItem(text = { Text(label) }, onClick = {
                                insertedAt = position
                                menu = false
                            })
                        }
                    }
                }
            }
        } else {
            TextButton(onClick = { insertedAt = -1 }) { Text("撤销加入") }
        }
    }
}

@Composable
fun FieldNoteFab(modifier: Modifier = Modifier) {
    var notes by rememberSaveable { mutableStateOf(arrayListOf("北坡风大，沿松林背风行走。")) }
    var editing by rememberSaveable { mutableStateOf(false) }
    var draft by rememberSaveable { mutableStateOf("") }
    val field = remember { FocusRequester() }
    val trigger = remember { FocusRequester() }
    var returnFocus by remember { mutableStateOf(false) }
    fun closeEditor() {
        draft = ""
        returnFocus = true
        editing = false
    }
    BackHandler(enabled = editing) { closeEditor() }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("山线札记", style = MaterialTheme.typography.headlineSmall)
        if (editing) {
            OutlinedTextField(
                value = draft, onValueChange = { if (it.length <= 60) draft = it },
                label = { Text("新札记") }, maxLines = 3,
                modifier = Modifier.fillMaxWidth().focusRequester(field)
            )
            Row {
                TextButton(onClick = { closeEditor() }) { Text("取消") }
                Button(enabled = draft.isNotBlank(), onClick = {
                    notes = ArrayList(listOf(draft.trim()) + notes)
                    closeEditor()
                }) { Text("保存") }
            }
            LaunchedEffect(Unit) { field.requestFocus() }
        } else {
            notes.forEachIndexed { index, note -> Text("${index + 1}  $note") }
            ExtendedFloatingActionButton(
                text = { Text("写札记") }, icon = { Text("＋") },
                onClick = { editing = true }, modifier = Modifier.focusRequester(trigger)
            )
            LaunchedEffect(Unit) {
                if (returnFocus) { trigger.requestFocus(); returnFocus = false }
            }
        }
    }
}
