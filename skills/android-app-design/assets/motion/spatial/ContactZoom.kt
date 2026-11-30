package design.samples.motion.spatial

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.lerp
import androidx.compose.ui.zIndex

/** Optional photo painters follow the same order as the labels. */
@Composable
fun ContactZoom(
    photos: List<Painter> = emptyList(),
    labels: List<String> = listOf("潮汐之间", "群山来信", "夜航手记"),
    durationMillis: Int = 720,
) {
    if (labels.isEmpty()) return
    var expanded by rememberSaveable { mutableStateOf(false) }
    var selectedIndex by rememberSaveable { mutableIntStateOf(0) }
    val selected = selectedIndex.coerceIn(labels.indices)
    val progress by animateFloatAsState(
        if (expanded) 1f else 0f, tween(durationMillis.coerceAtLeast(0)), label = "contact bounds"
    )
    val colors = listOf(Color(0xFFC4714F), Color(0xFF55786D), Color(0xFF3C517A))
    BoxWithConstraints(Modifier.fillMaxWidth().aspectRatio(1.5f).clipToBounds().background(Color(0xFFF0EDE1))) {
        val margin = maxWidth * .045f
        val gap = maxWidth * .018f
        val startWidth = ((maxWidth - margin * 2 - gap * (labels.size - 1)) / labels.size).coerceAtLeast(1.dp)
        Text("沿岸影像档案", Modifier.offset(margin, maxHeight * .08f), color = Color.DarkGray)
        Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = progress * .9f)))
        labels.forEachIndexed { index, title ->
            val p = if (index == selected) progress else 0f
            val frameWidth = lerp(startWidth, maxWidth, progress)
            Box(
                Modifier.zIndex(if (index == selected) 1f else 0f)
                    .offset(lerp(margin + (startWidth + gap) * index, 0.dp, p), lerp(maxHeight * .34f, 0.dp, p))
                    .size(if (index == selected) frameWidth else startWidth, lerp(maxHeight * .45f, maxHeight, p))
                    .clipToBounds().background(Brush.verticalGradient(listOf(colors[index % colors.size], Color(0xFF1D303B))))
                    .clickable(enabled = !expanded || index == selected, role = Role.Button,
                        onClickLabel = if (expanded) "收起大图" else "放大$title") {
                        if (!expanded) selectedIndex = index
                        expanded = !expanded
                    },
                contentAlignment = Alignment.BottomStart
            ) {
                val photo = photos.getOrNull(index)
                if (photo != null) {
                    Image(photo, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                } else {
                    Canvas(Modifier.fillMaxSize()) {
                        // Use the same virtual 16:10 illustration as the changing frame crops it.
                        val unit = maxOf(size.width / 160f, size.height / 100f)
                        val x = (size.width - 160f * unit) / 2f
                        val y = (size.height - 100f * unit) / 2f
                        fun at(px: Float, py: Float) = Offset(x + px * unit, y + py * unit)
                        drawCircle(Color(0xFFF1C78A), 12f * unit, at(112f, 30f))
                        val skyline = Path().apply {
                            moveTo(x, y + 82f * unit)
                            listOf(32f to 54f, 48f to 64f, 80f to (38f + index * 7),
                                95f to 52f, 130f to 60f, 160f to 80f, 160f to 100f, 0f to 100f)
                                .forEach { (px, py) -> val point = at(px, py); lineTo(point.x, point.y) }
                            close()
                        }
                        drawPath(skyline, Color(0xFF283D40))
                    }
                }
                Text(title, Modifier.background(Color.Black.copy(alpha = .36f)).padding(6.dp), color = Color.White)
            }
        }
    }
}
