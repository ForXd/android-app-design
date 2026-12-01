package studio.frame.components.controls

import android.util.Patterns
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.input.key.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import java.util.Locale

@Composable
fun CrewEmailField(modifier: Modifier = Modifier) {
    var addresses by rememberSaveable { mutableStateOf(arrayListOf("lin@example.com")) }
    var value by rememberSaveable { mutableStateOf("") }
    var touched by rememberSaveable { mutableStateOf(false) }
    val focus = remember { FocusRequester() }
    val address = value.trim().lowercase(Locale.ROOT)
    val problem = when {
        address.isEmpty() -> "请输入邮箱地址"
        !Patterns.EMAIL_ADDRESS.matcher(address).matches() -> "请写完整邮箱，例如 lin@example.com"
        address in addresses -> "这位同行人已在名单中"
        else -> null
    }
    fun add() {
        touched = true
        if (problem == null) {
            addresses = ArrayList(listOf(address) + addresses)
            value = ""
            touched = false
        }
        focus.requestFocus()
    }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("同行名单", style = MaterialTheme.typography.titleLarge)
        OutlinedTextField(value = value, onValueChange = { value = it; if ('@' in it) touched = true },
            singleLine = true, label = { Text("同行人邮箱") }, isError = touched && problem != null,
            supportingText = { if (touched && problem != null) Text(problem) },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions(onDone = { add() }),
            modifier = Modifier.fillMaxWidth().focusRequester(focus).onFocusChanged {
                if (!it.isFocused && value.isNotBlank()) touched = true
            })
        Button(onClick = { add() }) { Text("加入") }
        addresses.forEach { Text(it) }
    }
}

private data class TripPlace(val title: String, val detail: String, val latin: String)
private val suggestedPlaces = listOf(
    TripPlace("白沙渡口", "轮渡 · 西湾", "baisha dukou"),
    TripPlace("白塔书屋", "书店 · 北岸", "baita shuwu"),
    TripPlace("松风湖", "湖泊 · 山麓", "songfeng hu"),
    TripPlace("海岬灯塔", "观景 · 海岸", "haijia dengta")
)

@Composable
fun StopSuggestions(modifier: Modifier = Modifier) {
    var picked by rememberSaveable { mutableStateOf(arrayListOf<String>()) }
    var query by rememberSaveable { mutableStateOf("") }
    var open by remember { mutableStateOf(false) }
    var active by remember { mutableIntStateOf(-1) }
    val matches = suggestedPlaces.filter { place ->
        place.title !in picked && listOf(place.title, place.detail, place.latin).any { it.contains(query.trim(), ignoreCase = true) }
    }
    val focus = remember { FocusRequester() }
    fun select(place: TripPlace) {
        picked = ArrayList(picked + place.title)
        query = ""
        active = -1
        focus.requestFocus()
        open = false
    }
    BackHandler(enabled = open) { open = false; active = -1 }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text("找一个停靠点", style = MaterialTheme.typography.titleLarge)
        OutlinedTextField(
            value = query, onValueChange = { query = it; active = -1; open = true }, singleLine = true,
            label = { Text("搜索地点或拼音") },
            modifier = Modifier.fillMaxWidth().focusRequester(focus)
                .onFocusChanged { if (it.isFocused) open = true }
                .onPreviewKeyEvent { event ->
                    if (event.type != KeyEventType.KeyDown) return@onPreviewKeyEvent false
                    when (event.key) {
                        Key.DirectionDown, Key.DirectionUp -> {
                            open = true
                            if (matches.isNotEmpty()) active = if (event.key == Key.DirectionDown)
                                (active + 1) % matches.size
                            else if (active < 0) matches.lastIndex else (active - 1 + matches.size) % matches.size
                            true
                        }
                        Key.Enter -> matches.getOrNull(active)?.takeIf { open }?.let { select(it); true } ?: false
                        Key.Escape -> if (open) { open = false; active = -1; true } else false
                        else -> false
                    }
                },
            supportingText = {
                if (open && active in matches.indices) Text(matches[active].title,
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite })
            }
        )
        if (open) {
            if (matches.isEmpty()) Text("没有匹配地点")
            matches.forEachIndexed { index, place ->
                TextButton(onClick = { select(place) }) {
                    Text("${if (index == active) "› " else ""}${place.title} · ${place.detail}")
                }
            }
        }
        Text(if (picked.isEmpty()) "还没有停靠点" else "已加入：${picked.joinToString("、")}")
    }
}
