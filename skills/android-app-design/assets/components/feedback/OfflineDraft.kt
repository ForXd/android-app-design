package studio.frame.components.feedback

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics

@Composable
fun OfflineDraft(modifier: Modifier = Modifier) {
    var draft by rememberSaveable { mutableStateOf("保留末尾三秒的海浪声。") }
    var cloud by rememberSaveable { mutableStateOf<String?>(null) }
    var online by rememberSaveable { mutableStateOf(false) }
    var attempted by rememberSaveable { mutableStateOf(false) }
    var saving by remember { mutableStateOf(false) }
    LaunchedEffect(saving) {
        if (saving) { delay(680); cloud = draft; saving = false }
    }
    val status = when {
        !online && attempted -> "暂时无法同步，编辑内容已保留。"
        !online -> "当前离线，仍可修改草稿。"
        saving -> "正在同步审片意见…"
        cloud == draft -> "云端已保存当前版本。"
        else -> "连接已恢复，草稿待同步。"
    }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("声音剪辑批注", style = MaterialTheme.typography.titleLarge)
        OutlinedTextField(value = draft, onValueChange = { draft = it.take(180) }, readOnly = saving,
            label = { Text("河口段落") }, modifier = Modifier.fillMaxWidth())
        Text(status, Modifier.semantics { liveRegion = LiveRegionMode.Polite })
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(enabled = !saving && (!online || cloud != draft), onClick = {
                attempted = true
                if (online) saving = true
            }) { Text("保存到云端") }
            if (!online && attempted) TextButton(onClick = { online = true; attempted = false }) { Text("恢复连接") }
            if (online && !saving) TextButton(onClick = { online = false; attempted = false }) { Text("再次离线") }
        }
    }
}
