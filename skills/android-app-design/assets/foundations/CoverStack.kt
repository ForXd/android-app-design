import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.compose.ui.zIndex

@Composable
fun CoverStack() {
    val titles = listOf("Orbit", "Fold", "Echo")
    val paper = listOf(Color(0xFF2846CA), Color(0xFFCAEA65), Color(0xFFF58D79))
    val ink = listOf(Color(0xFFF4EC92), Color(0xFF20281B), Color(0xFF69212B))
    var front by rememberSaveable { mutableIntStateOf(0) }
    val next = { front = (front + 1) % titles.size }

    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        BoxWithConstraints(
            Modifier.fillMaxWidth().height(232.dp),
            contentAlignment = Alignment.Center
        ) {
            val coverWidth = (maxWidth * 0.42f).coerceAtMost(153.dp)
            titles.forEachIndexed { index, title ->
                val position = (index - front + titles.size) % titles.size
                // 正面、右后、左后。层级立即切换，空间变换连续过渡。
                val side by animateFloatAsState(
                    listOf(0f, 1f, -1f)[position], tween(360), label = "side"
                )
                val lift by animateFloatAsState(
                    listOf(-3f, 6f, 8f)[position], tween(360), label = "lift"
                )
                val tilt by animateFloatAsState(
                    listOf(-4f, 14f, -20f)[position], tween(360), label = "rotation"
                )
                val size by animateFloatAsState(
                    listOf(1f, 0.89f, 0.88f)[position], tween(360), label = "scale"
                )
                Box(
                    Modifier.zIndex((3 - position).toFloat()).graphicsLayer {
                        translationX = side * coverWidth.toPx() * 0.62f
                        translationY = lift.dp.toPx()
                        rotationZ = tilt
                        scaleX = size
                        scaleY = size
                    }.width(coverWidth).aspectRatio(200f / 256f)
                        .clip(RoundedCornerShape(4.dp))
                        .background(paper[index])
                        .clickable(
                            role = Role.Button,
                            onClickLabel = if (position == 0) "切换下一张" else "查看封面"
                        ) { if (position == 0) next() else front = index }
                        .padding(14.dp),
                    contentAlignment = Alignment.BottomStart
                ) {
                    Text(title, color = ink[index], style = MaterialTheme.typography.headlineMedium)
                }
            }
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = { front = (front + titles.size - 1) % titles.size }) { Text("上一张") }
            Text("${front + 1} / ${titles.size}")
            TextButton(onClick = next) { Text("下一张") }
        }
    }
}
