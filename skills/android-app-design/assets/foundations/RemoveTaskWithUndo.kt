import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp

@Composable
fun RemoveTaskWithUndo() {
    var removed by rememberSaveable { mutableStateOf(false) }
    var offerUndo by rememberSaveable { mutableStateOf(false) }
    val host = remember { SnackbarHostState() }

    LaunchedEffect(offerUndo) {
        if (offerUndo) {
            val result = host.showSnackbar(
                message = "任务已移除",
                actionLabel = "撤销",
                withDismissAction = true,
                duration = SnackbarDuration.Indefinite
            )
            if (result == SnackbarResult.ActionPerformed) removed = false
            offerUndo = false
        }
    }

    Column(
        Modifier.fillMaxWidth().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("今日待办", style = MaterialTheme.typography.titleLarge)
        if (!removed) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("整理灵感素材", Modifier.weight(1f))
                TextButton(onClick = {
                    removed = true
                    offerUndo = true
                }) { Text("移除") }
            }
        }
        Text(
            "完成阅读笔记",
            modifier = Modifier.semantics { stateDescription = "已完成" },
            textDecoration = TextDecoration.LineThrough
        )
        SnackbarHost(hostState = host)
    }
}
