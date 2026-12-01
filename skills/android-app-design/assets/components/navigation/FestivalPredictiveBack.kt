package studio.motionatlas.components.navigation

import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.collect
import kotlinx.coroutines.launch

/** Enable android:enableOnBackInvokedCallback="true" in the host manifest. */
@Composable
fun FestivalPredictiveBack() {
    var detail by rememberSaveable { mutableStateOf(true) }
    var manual by remember { mutableStateOf(false) }
    val progress = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    var settling by remember { mutableStateOf<Job?>(null) }

    fun settle(target: Float, commit: Boolean) {
        settling?.cancel()
        settling = scope.launch {
            progress.animateTo(target, tween(185))
            if (commit) detail = false
            manual = !commit && target > 0f
        }
    }
    // The system decides completion. A cancelled collection never pops the route.
    PredictiveBackHandler(enabled = detail) { events ->
        settling?.cancel()
        manual = false
        try {
            events.collect { event -> progress.snapTo(event.progress) }
        } catch (cancelled: CancellationException) {
            settle(0f, commit = false)
            throw cancelled
        }
        settle(1f, commit = true)
    }
    Column {
        BoxWithConstraints(Modifier.fillMaxWidth().height(190.dp)) {
            val widthPx = constraints.maxWidth.toFloat()
            Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.secondaryContainer).padding(16.dp)) {
                Text("海岸场次", style = MaterialTheme.typography.headlineMedium)
                if (detail) Text("16:40  潮汐之间") else Button(onClick = {
                    scope.launch { progress.snapTo(0f); detail = true }
                }) { Text("打开潮汐之间") }
            }
            if (detail) Column(
                Modifier.fillMaxSize().graphicsLayer {
                    translationX = widthPx * progress.value
                    scaleX = 1f - .04f * progress.value
                    scaleY = scaleX
                }.background(MaterialTheme.colorScheme.surface).padding(20.dp)
            ) {
                Text("放映详情", style = MaterialTheme.typography.labelLarge)
                Text("潮汐之间", style = MaterialTheme.typography.headlineMedium)
                Text("灯塔放映厅 · 16:40")
            }
        }
        if (detail) Row {
            TextButton(onClick = {
                if (manual) settle(0f, false) else settle(.43f, false)
            }) { Text(if (manual) "取消预览" else "预览返回") }
            Button(onClick = { settle(1f, true) }) { Text("返回场次") }
        }
    }
}
