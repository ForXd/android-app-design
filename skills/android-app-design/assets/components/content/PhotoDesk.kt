package studio.motionatlas.components.content

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.expandVertically
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Image
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

/** The host supplies stable IDs and appropriately sized painters from its image loader. */
data class DeskPhoto(val id: String, val title: String, val image: Painter)

@Composable
fun PhotoReel(photos: List<DeskPhoto>, modifier: Modifier = Modifier) {
    if (photos.isEmpty()) return
    val pager = rememberPagerState(pageCount = { photos.size })
    val scope = rememberCoroutineScope()
    val index = pager.settledPage.coerceIn(photos.indices)
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        HorizontalPager(pager, key = { photos[it].id }) { page ->
            val photo = photos[page]
            Image(photo.image, photo.title, Modifier.fillMaxWidth().aspectRatio(1.8f), contentScale = ContentScale.Crop)
        }
        Text("${index + 1} / ${photos.size}　${photos[index].title}")
        androidx.compose.foundation.lazy.LazyRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            items(photos.size, key = { photos[it].id }) { page ->
                val photo = photos[page]
                val current = page == index
                val outline = if (current) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline
                Image(photo.image, photo.title, Modifier.size(62.dp, 48.dp).border(2.dp, outline)
                    .semantics { stateDescription = if (current) "当前照片" else "未选中" }
                    .clickable(role = Role.Button) { scope.launch { pager.animateScrollToPage(page) } }
                    .padding(3.dp), contentScale = ContentScale.Crop)
            }
        }
    }
}

@Composable
fun ContactLayout(photos: List<DeskPhoto>, modifier: Modifier = Modifier) {
    var grid by rememberSaveable { mutableStateOf(true) }
    var selected by rememberSaveable { mutableStateOf<String?>(null) }
    Column(modifier) {
        Row {
            FilterChip(grid, { grid = true }, { Text("网格") })
            Spacer(Modifier.width(8.dp))
            FilterChip(!grid, { grid = false }, { Text("清单") })
        }
        LazyVerticalGrid(columns = GridCells.Fixed(if (grid) 2 else 1), modifier = Modifier.heightIn(max = 390.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            items(photos, key = { it.id }) { photo ->
                val isSelected = selected == photo.id
                val frame = if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant
                Surface(Modifier.animateItem().fillMaxWidth().border(if (isSelected) 2.dp else 1.dp, frame)
                    .semantics { stateDescription = if (isSelected) "已选" else "未选" }
                    .clickable(role = Role.Button) { selected = photo.id }) {
                    if (grid) Column {
                        Image(photo.image, null, Modifier.fillMaxWidth().height(80.dp), contentScale = ContentScale.Crop)
                        Text(photo.title, Modifier.padding(8.dp))
                    } else Row(verticalAlignment = Alignment.CenterVertically) {
                        Image(photo.image, null, Modifier.size(66.dp, 48.dp), contentScale = ContentScale.Crop)
                        Text(photo.title, Modifier.padding(horizontal = 12.dp))
                    }
                }
            }
        }
    }
}

@Composable
fun SectionFold(modifier: Modifier = Modifier) {
    val sections = listOf("日出前" to listOf("检查潮汐与能见度", "收好滤镜与测光表"),
        "上岸后" to listOf("复核灯塔逆光构图", "记录渡船航线"), "回到暗房" to listOf("备份存储卡", "标记本日选片"))
    // Production groups should use stable domain IDs. These fixture labels are unique.
    var expanded by rememberSaveable { mutableStateOf(arrayListOf("日出前")) }
    var done by rememberSaveable { mutableStateOf(arrayListOf<String>()) }
    Column(modifier) {
        for ((title, tasks) in sections) {
            val open = title in expanded
            val rotation by animateFloatAsState(if (open) 90f else 0f, label = "章节展开")
            Row(Modifier.fillMaxWidth().heightIn(min = 48.dp)
                .semantics { stateDescription = if (open) "已展开" else "已折叠" }
                .clickable(role = Role.Button) { expanded = ArrayList(if (open) expanded - title else expanded + title) },
                verticalAlignment = Alignment.CenterVertically) {
                Text(title, Modifier.weight(1f))
                Text("${tasks.count { it in done }} / ${tasks.size}")
                Text("›", Modifier.padding(horizontal = 10.dp).graphicsLayer { rotationZ = rotation })
            }
            AnimatedVisibility(open, enter = expandVertically(), exit = shrinkVertically()) {
                Column {
                    for (task in tasks) {
                        val checked = task in done
                        Row(Modifier.fillMaxWidth().heightIn(min = 48.dp).toggleable(value = checked, role = Role.Checkbox) {
                            done = ArrayList(if (it) done + task else done - task)
                        }, verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(checked, null); Text(task, Modifier.padding(start = 8.dp))
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ProofDivider(before: Painter, after: Painter, modifier: Modifier = Modifier) {
    var split by rememberSaveable { mutableFloatStateOf(.48f) }
    val percent = (split * 100).toInt()
    Column(modifier) {
        Box(Modifier.fillMaxWidth().aspectRatio(1.8f).clipToBounds()) {
            Image(after, "彩色成片", Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
            Image(before, "黑白样张", Modifier.fillMaxSize().drawWithContent {
                clipRect(right = size.width * split) { this@drawWithContent.drawContent() }
                val x = size.width * split
                drawLine(androidx.compose.ui.graphics.Color.White, Offset(x, 0f), Offset(x, size.height), 2.dp.toPx())
            }, contentScale = ContentScale.Crop)
            // Native Slider supplies TalkBack and keyboard increments. Put the thumb directly on the photo.
            Slider(value = split, onValueChange = { split = it },
                modifier = Modifier.fillMaxWidth().align(Alignment.Center)
                    .semantics { stateDescription = "黑白样张 $percent%" },
                colors = SliderDefaults.colors(activeTrackColor = androidx.compose.ui.graphics.Color.Transparent,
                    inactiveTrackColor = androidx.compose.ui.graphics.Color.Transparent))
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("黑白 $percent%", Modifier.weight(1f))
            TextButton(onClick = { split = .5f }) { Text("分割线居中") }
        }
    }
}

@Composable
fun DetailLoupe(photo: DeskPhoto, modifier: Modifier = Modifier) {
    key(photo.id) {
        var scale by rememberSaveable { mutableFloatStateOf(1f) }
        var position by remember { mutableStateOf(Offset.Zero) }
        var frame by remember { mutableStateOf(IntSize.Zero) }
        fun bounded(point: Offset, zoom: Float): Offset {
            val dx = frame.width * (zoom - 1) / 2
            val dy = frame.height * (zoom - 1) / 2
            return Offset(point.x.coerceIn(-dx, dx), point.y.coerceIn(-dy, dy))
        }
        fun transform(next: Float, anchor: Offset, movement: Offset = Offset.Zero) {
            val z = next.coerceIn(1f, 3f)
            position = bounded(anchor + (position - anchor) * (z / scale) + movement, z)
            scale = z
        }
        Column(modifier) {
            Box(Modifier.fillMaxWidth().aspectRatio(1.8f).clipToBounds().onSizeChanged {
                frame = it; position = bounded(position, scale)
            }.pointerInput(Unit) {
                detectTapGestures(onDoubleTap = { at ->
                    transform(if (scale > 1f) 1f else 2f, at - Offset(size.width / 2f, size.height / 2f))
                })
            }.pointerInput(Unit) {
                detectTransformGestures { centroid, pan, zoom, _ ->
                    transform(scale * zoom, centroid - Offset(size.width / 2f, size.height / 2f), pan)
                }
            }) {
                Image(photo.image, photo.title, Modifier.fillMaxSize().graphicsLayer {
                    scaleX = scale; scaleY = scale; translationX = position.x; translationY = position.y
                }, contentScale = ContentScale.Crop)
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("${(scale * 100).toInt()}%", Modifier.weight(1f))
                TextButton(onClick = { transform(scale - .5f, Offset.Zero) }, enabled = scale > 1f) { Text("缩小") }
                TextButton(onClick = { transform(scale + .5f, Offset.Zero) }, enabled = scale < 3f) { Text("放大") }
                TextButton(onClick = { transform(1f, Offset.Zero) }) { Text("复位") }
            }
        }
    }
}
