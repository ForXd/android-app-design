package studio.frame.components.controls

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

@Composable
fun PlaceOverflowMenu(modifier: Modifier = Modifier) {
    var open by remember { mutableStateOf(false) }
    var pinned by rememberSaveable { mutableStateOf(false) }
    var day by rememberSaveable { mutableIntStateOf(1) }
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Column(Modifier.weight(1f)) {
            Text("白沙渡口", style = MaterialTheme.typography.titleLarge)
            Text("第 ${day} 天 · ${if (pinned) "已置顶" else "普通站点"}")
        }
        Box {
            IconButton(onClick = { open = true }, modifier = Modifier.semantics { contentDescription = "白沙渡口操作" }) { Text("•••") }
            DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
                DropdownMenuItem(text = { Text(if (pinned) "取消置顶" else "置顶地点") }, onClick = { pinned = !pinned; open = false })
                DropdownMenuItem(text = { Text(if (day == 1) "移到第二天" else "移回第一天") }, onClick = { day = 3 - day; open = false })
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StayFilterSheet(modifier: Modifier = Modifier) {
    val beds = listOf("不限", "至少 2 张床", "至少 3 张床")
    val results = listOf("3 处 · 松风小院、临湖山舍、泊岸旅店", "2 处 · 临湖山舍、泊岸旅店", "1 处 · 泊岸旅店")
    var saved by rememberSaveable { mutableIntStateOf(0) }
    var draft by rememberSaveable { mutableIntStateOf(0) }
    var showing by rememberSaveable { mutableStateOf(false) }
    var choosing by rememberSaveable { mutableStateOf(false) }
    val opener = remember { FocusRequester() }
    val bedRow = remember { FocusRequester() }
    var focusBed by remember { mutableStateOf(false) }
    var focusOpener by remember { mutableStateOf(false) }
    fun close() { choosing = false; showing = false; focusOpener = true }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("松风谷住处", style = MaterialTheme.typography.titleLarge)
        Text("${beds[saved]} · ${results[saved]}")
        Button(onClick = { draft = saved; showing = true }, modifier = Modifier.focusRequester(opener)) { Text("筛选住处") }
    }
    if (showing) {
        ModalBottomSheet(onDismissRequest = { close() }) {
            Column(Modifier.fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("筛选住处", style = MaterialTheme.typography.titleLarge)
                OutlinedButton(onClick = { choosing = true }, modifier = Modifier.focusRequester(bedRow)) { Text("床位要求 · ${beds[draft]}") }
                Text(results[draft])
                Row {
                    TextButton(onClick = { close() }) { Text("取消") }
                    Button(onClick = { saved = draft; close() }) { Text("应用筛选") }
                }
            }
            if (!choosing && focusBed) LaunchedEffect(Unit) { bedRow.requestFocus(); focusBed = false }
        }
        if (choosing) {
            fun back() { choosing = false; focusBed = true }
            AlertDialog(
                onDismissRequest = { back() }, title = { Text("床位要求") },
                text = {
                    Column {
                        beds.forEachIndexed { i, item ->
                            TextButton(onClick = { draft = i; back() }) { Text(if (draft == i) "$item ✓" else item) }
                        }
                    }
                },
                confirmButton = { TextButton(onClick = { back() }) { Text("返回筛选") } },
                dismissButton = { TextButton(onClick = { close() }) { Text("取消全部修改") } }
            )
        }
    } else if (focusOpener) LaunchedEffect(Unit) { opener.requestFocus(); focusOpener = false }
}

@Composable
fun RemoveStopDialog(modifier: Modifier = Modifier) {
    var removed by rememberSaveable { mutableStateOf(false) }
    var confirm by rememberSaveable { mutableStateOf(false) }
    var refocus by remember { mutableStateOf(false) }
    val trigger = remember { FocusRequester() }
    val keep = remember { FocusRequester() }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("第二天行程", style = MaterialTheme.typography.titleLarge)
        Text("09:15　潮间书店")
        if (!removed) Text("16:40　黄昏渡口")
        OutlinedButton(onClick = {
            if (removed) { removed = false; refocus = true } else confirm = true
        }, modifier = Modifier.focusRequester(trigger)) { Text(if (removed) "撤销移除" else "移除渡口") }
    }
    fun dismiss() { confirm = false; refocus = true }
    if (confirm) {
        AlertDialog(
            onDismissRequest = { dismiss() }, title = { Text("移除黄昏渡口？") },
            text = { Text("第二天 16:40 的停靠点会从这份行程中移除。") },
            confirmButton = {
                TextButton(onClick = { removed = true; dismiss() }) { Text("移除", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = {
                TextButton(onClick = { dismiss() }, modifier = Modifier.focusRequester(keep)) { Text("保留") }
                LaunchedEffect(Unit) { keep.requestFocus() }
            }
        )
    } else if (refocus) LaunchedEffect(Unit) { trigger.requestFocus(); refocus = false }
}
