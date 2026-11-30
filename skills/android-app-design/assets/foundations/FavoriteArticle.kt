import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.keyframes
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch

@Composable
fun FavoriteArticle() {
    var saved by rememberSaveable { mutableStateOf(false) }
    val scale = remember { Animatable(1f) }
    val scope = rememberCoroutineScope()

    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("散文随笔", style = MaterialTheme.typography.labelMedium)
        Text("留住片刻", style = MaterialTheme.typography.headlineSmall)
        Text("关于日常，也关于停留。")
        Row(
            Modifier.heightIn(min = 48.dp).toggleable(
                value = saved,
                role = Role.Checkbox,
                onValueChange = { checked ->
                    saved = checked
                    scope.launch {
                        scale.snapTo(1f)
                        scale.animateTo(1f, animationSpec = keyframes {
                            durationMillis = 260
                            1.26f at 114
                        })
                    }
                }
            ).padding(horizontal = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = if (saved) "♥" else "♡",
                color = if (saved) MaterialTheme.colorScheme.primary else LocalContentColor.current,
                fontSize = 28.sp,
                modifier = Modifier.graphicsLayer {
                    scaleX = scale.value
                    scaleY = scale.value
                }.clearAndSetSemantics { }
            )
            Text(if (saved) "已收藏" else "收藏")
        }
    }
}
