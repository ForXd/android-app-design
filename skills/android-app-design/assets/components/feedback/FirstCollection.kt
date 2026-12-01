package studio.frame.components.feedback

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester

@Composable
fun FirstCollection(modifier: Modifier = Modifier) {
    var created by rememberSaveable { mutableStateOf("") }
    var draft by rememberSaveable { mutableStateOf("") }
    var editing by rememberSaveable { mutableStateOf(false) }
    var submitted by rememberSaveable { mutableStateOf(false) }
    val field = remember { FocusRequester() }
    LaunchedEffect(editing) { if (editing) field.requestFocus() }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("我的素材集", style = MaterialTheme.typography.titleLarge)
        when {
            created.isNotEmpty() -> {
                Text(created, style = MaterialTheme.typography.titleMedium); Text("等待加入镜头")
                OutlinedButton(onClick = { created = ""; draft = ""; submitted = false }) { Text("重新体验") }
            }
            editing -> {
                val invalid = submitted && draft.isBlank()
                OutlinedTextField(value = draft, onValueChange = { draft = it.take(32) },
                    modifier = Modifier.fillMaxWidth().focusRequester(field), singleLine = true,
                    label = { Text("素材集名称") }, isError = invalid,
                    supportingText = { if (invalid) Text("请输入素材集名称。") })
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = {
                        submitted = true
                        if (draft.isNotBlank()) { created = draft.trim(); editing = false }
                    }) { Text("创建素材集") }
                    TextButton(onClick = { editing = false; draft = ""; submitted = false }) { Text("取消") }
                }
            }
            else -> {
                Text("还没有素材集"); Text("把同一主题的镜头收进一个地方。")
                Button(onClick = { editing = true }) { Text("创建第一个素材集") }
            }
        }
    }
}
