package design.samples.reader

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// Pass every addressable section in reading order. IDs must be immutable for this book.
@Composable
fun ReaderScene(bookId: String, title: String, passages: List<Passage>) {
    if (passages.isEmpty()) { Text("这本书还没有可读章节"); return }
    val context = LocalContext.current
    val pref = remember(bookId) { context.getSharedPreferences("reader_$bookId", Context.MODE_PRIVATE) }
    var anchor by remember(bookId) { mutableStateOf(pref.getString("anchor", null)) }
    var lastJump by rememberSaveable(bookId) { mutableStateOf<String?>(null) }
    var marks by remember(bookId) { mutableStateOf(pref.getStringSet("marks", emptySet())?.toSet().orEmpty()) }
    var size by remember(bookId) { mutableIntStateOf(pref.getInt("size", 19).coerceIn(16, 26)) }
    var night by remember(bookId) { mutableStateOf(pref.getBoolean("night", false)) }
    var highlighted by rememberSaveable(bookId) { mutableStateOf("") }
    var reading by rememberSaveable(bookId) { mutableStateOf(false) }
    var tool by rememberSaveable(bookId) { mutableStateOf("") }
    val index = passages.indexOfFirst { it.id == anchor }.coerceAtLeast(0)
    val current = passages[index]
    val scroll = rememberScrollState()
    LaunchedEffect(current.id, reading) { scroll.scrollTo(0) }
    fun enter(id: String, jump: Boolean, searchTerm: String = "") {
        highlighted = searchTerm
        if (jump && current.id != id) lastJump = current.id
        anchor = id
        pref.edit().putString("anchor", id).apply()
        reading = true
        tool = ""
    }
    fun toggleMark(id: String) {
        marks = if (id in marks) marks - id else marks + id
        pref.edit().putStringSet("marks", marks.toSet()).apply()
    }
    MaterialTheme(colorScheme = if (night) darkColorScheme() else lightColorScheme()) {
        Column(
            Modifier.fillMaxWidth().background(MaterialTheme.colorScheme.surface)
                .verticalScroll(scroll).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            val ink = MaterialTheme.colorScheme.onSurface
            if (!reading) {
                Text(title, style = MaterialTheme.typography.headlineMedium, color = ink)
                Text(if (anchor != null) "读到「${current.title}」" else "我的书架", color = ink)
                Button(onClick = { enter(current.id, false) }) { Text(if (anchor == null) "打开书页" else "继续阅读") }
                TextButton(onClick = { tool = "目录" }) { Text("本书目录") }
            } else {
                Row {
                    TextButton(onClick = { reading = false }) { Text("书架") }
                    listOf("目录", "排版", "查找").forEach { name ->
                        TextButton(onClick = { tool = name }) { Text(name) }
                    }
                }
                Text(current.chapter, color = ink)
                Text(current.title, style = MaterialTheme.typography.headlineMedium, color = ink)
                val highlightStyle = SpanStyle(background = MaterialTheme.colorScheme.tertiaryContainer,
                    color = MaterialTheme.colorScheme.onTertiaryContainer)
                val body = buildAnnotatedString {
                    append(current.body)
                    if (highlighted.isNotEmpty()) {
                        var at = current.body.indexOf(highlighted, ignoreCase = true)
                        while (at >= 0) {
                            addStyle(highlightStyle, at, at + highlighted.length)
                            at = current.body.indexOf(highlighted, at + highlighted.length, ignoreCase = true)
                        }
                    }
                }
                Text(body, fontSize = size.sp, lineHeight = (size * 1.8f).sp, color = ink)
                Row {
                    TextButton(enabled = index > 0, onClick = { enter(passages[index - 1].id, false) }) { Text("上一节") }
                    TextButton(onClick = { toggleMark(current.id) }) { Text(if (current.id in marks) "已夹书签" else "夹书签") }
                    TextButton(onClick = {
                        if (index < passages.lastIndex) enter(passages[index + 1].id, false) else reading = false
                    }) { Text(if (index == passages.lastIndex) "回书架" else "下一节") }
                }
                Row {
                    TextButton(onClick = { tool = "书签" }) { Text("书签列表") }
                    TextButton(onClick = { tool = "进度" }) { Text("${index + 1} / ${passages.size}") }
                    lastJump?.takeIf { id -> passages.any { it.id == id } }?.let { old ->
                        TextButton(onClick = { lastJump = null; enter(old, false) }) { Text("回跳转前") }
                    }
                }
            }
        }
        ReadingTools(tool, passages, current, marks, size, night,
            onSize = { size = it; pref.edit().putInt("size", it).apply() },
            onNight = { night = it; pref.edit().putBoolean("night", it).apply() },
            onMark = ::toggleMark, onJump = { enter(it, true) },
            onSearchHit = { id, term -> enter(id, true, term) }, onDismiss = { tool = "" })
    }
}
