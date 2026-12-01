package studio.frame.components.feedback

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun UndoDispatch(modifier: Modifier = Modifier) {
    val host = remember { SnackbarHostState() }
    var sent by remember { mutableStateOf(false) }
    var showNotice by remember { mutableStateOf(false) }
    LaunchedEffect(showNotice) {
        if (!showNotice) return@LaunchedEffect
        val result = host.showSnackbar(
            message = "意见已发送", actionLabel = "撤销发送",
            withDismissAction = true, duration = SnackbarDuration.Indefinite
        )
        if (result == SnackbarResult.ActionPerformed) sent = false
        showNotice = false
    }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(if (sent) "已发送 · 调色组" else "草稿 · 调色组", style = MaterialTheme.typography.titleLarge)
        Text("河口段落 · 审片意见"); Text("保留水面的高光，下一版稍微压低岸边阴影。")
        if (!sent) Button(onClick = { sent = true; showNotice = true }) { Text("发送审片意见") }
        else if (!showNotice) OutlinedButton(onClick = { sent = false }) { Text("再写一封") }
        SnackbarHost(hostState = host)
    }
}
