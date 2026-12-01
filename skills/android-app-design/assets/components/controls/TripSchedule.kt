package studio.frame.components.controls

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.input.key.*
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import java.util.Calendar
import java.util.Locale
import java.util.TimeZone

private const val dayMillis = 86_400_000L
private fun utcCalendar() = Calendar.getInstance(TimeZone.getTimeZone("UTC"), Locale.ROOT)
private fun epochDay(year: Int, month: Int, date: Int): Long = utcCalendar().run {
    clear()
    set(year, month, date)
    timeInMillis / dayMillis
}
private fun calendarOf(day: Long) = utcCalendar().apply { timeInMillis = day * dayMillis }
private fun monthStart(day: Long): Long = calendarOf(day).run {
    epochDay(get(Calendar.YEAR), get(Calendar.MONTH), 1)
}
private fun shiftMonth(day: Long, shift: Int): Long = calendarOf(day).run {
    add(Calendar.MONTH, shift)
    timeInMillis / dayMillis
}
private fun dateLabel(day: Long): String = calendarOf(day).run {
    "${get(Calendar.YEAR)} 年 ${get(Calendar.MONTH) + 1} 月 ${get(Calendar.DAY_OF_MONTH)} 日"
}

@Composable
fun TripDateRange(modifier: Modifier = Modifier) {
    val today = remember { Calendar.getInstance().run { epochDay(get(Calendar.YEAR), get(Calendar.MONTH), get(Calendar.DAY_OF_MONTH)) } }
    var month by rememberSaveable { mutableLongStateOf(monthStart(today)) }
    var start by rememberSaveable { mutableStateOf<Long?>(null) }
    var end by rememberSaveable { mutableStateOf<Long?>(null) }
    var savedStart by rememberSaveable { mutableStateOf<Long?>(null) }
    var savedEnd by rememberSaveable { mutableStateOf<Long?>(null) }
    var pendingFocus by remember { mutableStateOf<Long?>(null) }
    val dirty = start != savedStart || end != savedEnd
    fun cancel() {
        start = savedStart
        end = savedEnd
        val target = savedStart ?: today
        month = monthStart(target)
        pendingFocus = target
    }
    fun choose(day: Long) {
        val first = start
        if (first == null || end != null) { start = day; end = null }
        else { start = minOf(day, first); end = maxOf(day, first) }
    }
    BackHandler(enabled = dirty) { cancel() }
    val calendar = calendarOf(month)
    val firstColumn = (calendar.get(Calendar.DAY_OF_WEEK) + 5) % 7
    val days = calendar.getActualMaximum(Calendar.DAY_OF_MONTH)
    Column(modifier, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text("出行日期", style = MaterialTheme.typography.titleLarge)
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            TextButton(onClick = { month = shiftMonth(month, -1) }) { Text("上个月") }
            Text("${calendar.get(Calendar.YEAR)} / ${calendar.get(Calendar.MONTH) + 1}", Modifier.padding(top = 13.dp))
            TextButton(onClick = { month = shiftMonth(month, 1) }) { Text("下个月") }
        }
        Row {
            listOf("一","二","三","四","五","六","日").forEach { Text(it, Modifier.weight(1f)) }
        }
        repeat((firstColumn + days + 6) / 7) { row ->
            Row {
                repeat(7) { col ->
                    val index = row * 7 + col - firstColumn
                    if (index !in 0 until days) {
                        Spacer(Modifier.weight(1f))
                    } else {
                        val day = month + index
                        key(day) {
                            val focus = remember { FocusRequester() }
                            val selected = day == start || day == end
                            val inside = day >= (start ?: Long.MAX_VALUE) && day <= (end ?: Long.MIN_VALUE)
                            val dateDescription = dateLabel(day) + when { selected -> "，已选"; inside -> "，行程中"; else -> "" }
                            TextButton(
                                onClick = { choose(day) },
                                modifier = Modifier.weight(1f).focusRequester(focus)
                                    .semantics { contentDescription = dateDescription }
                                    .onPreviewKeyEvent { event ->
                                        if (event.type != KeyEventType.KeyDown) return@onPreviewKeyEvent false
                                        val target = when (event.key) {
                                            Key.DirectionRight -> day + 1
                                            Key.DirectionLeft -> day - 1
                                            Key.DirectionDown -> day + 7
                                            Key.DirectionUp -> day - 7
                                            Key.PageDown -> shiftMonth(day, 1)
                                            Key.PageUp -> shiftMonth(day, -1)
                                            Key.Escape -> { if (dirty) cancel(); return@onPreviewKeyEvent dirty }
                                            else -> return@onPreviewKeyEvent false
                                        }
                                        month = monthStart(target)
                                        pendingFocus = target
                                        true
                                    }, contentPadding = PaddingValues(0.dp),
                                colors = ButtonDefaults.textButtonColors(
                                    containerColor = when {
                                        selected -> MaterialTheme.colorScheme.primaryContainer
                                        inside -> MaterialTheme.colorScheme.surfaceVariant
                                        else -> MaterialTheme.colorScheme.surface
                                    }
                                )
                            ) { Text((index + 1).toString()) }
                            if (pendingFocus == day) LaunchedEffect(day) { focus.requestFocus(); pendingFocus = null }
                        }
                    }
                }
            }
        }
        Text(start?.let { first -> end?.let { last ->
            "${if (dirty) "待确认" else "已保存"} · ${dateLabel(first)} 至 ${dateLabel(last)}，${last - first + 1} 天"
        } ?: "${dateLabel(first)} 起，请选结束日" } ?: "请选择出行日期")
        Row {
            TextButton(enabled = start != null, onClick = { start = null; end = null }) { Text("清除") }
            TextButton(enabled = dirty, onClick = { cancel() }) { Text("取消修改") }
            Button(enabled = dirty && (start == null || end != null), onClick = { savedStart = start; savedEnd = end }) { Text("确认日期") }
        }
    }
}

/** Persist these preferences per event. A host can schedule or cancel a device reminder in onChange. */
@Composable
fun DepartureReminder(modifier: Modifier = Modifier, onChange: (Boolean, Int) -> Unit = { _, _ -> }) {
    var enabled by rememberSaveable { mutableStateOf(false) }
    var minutes by rememberSaveable { mutableIntStateOf(30) }
    var menu by remember { mutableStateOf(false) }
    fun lead(value: Int) = if (value == 60) "1 小时" else "$value 分钟"
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("海岬日出", style = MaterialTheme.typography.titleLarge)
        Text("06:40 · 海岬步道入口")
        Row {
            Text("出发提醒", Modifier.weight(1f).padding(top = 11.dp))
            Switch(checked = enabled, onCheckedChange = {
                enabled = it
                menu = false
                onChange(enabled, minutes)
            }, modifier = Modifier.semantics { contentDescription = "出发提醒" })
        }
        if (enabled) {
            Box {
                OutlinedButton(onClick = { menu = true }) { Text("提前 ${lead(minutes)} ▾") }
                DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                    listOf(10, 30, 60).forEach { amount ->
                        DropdownMenuItem(text = { Text("提前 ${lead(amount)}") }, onClick = {
                            minutes = amount
                            menu = false
                            onChange(true, amount)
                        })
                    }
                }
            }
            val clock = 6 * 60 + 40 - minutes
            Text(String.format(Locale.ROOT, "本次提醒 · %02d:%02d", clock / 60, clock % 60))
        } else Text("已关闭 · 保留提前 ${lead(minutes)} 的设置")
    }
}
