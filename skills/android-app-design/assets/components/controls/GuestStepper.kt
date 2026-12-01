package studio.frame.components.controls

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp

@Composable
fun GuestStepper(modifier: Modifier = Modifier, onPartyChanged: (adults: Int, children: Int) -> Unit = { _, _ -> }) {
    var adults by rememberSaveable { mutableIntStateOf(2) }
    var children by rememberSaveable { mutableIntStateOf(0) }
    var lastAdults by rememberSaveable { mutableIntStateOf(-1) }
    var lastChildren by rememberSaveable { mutableIntStateOf(0) }
    val capacity = 6
    val total = adults + children
    fun adjust(adult: Boolean, delta: Int) {
        val a = adults + if (adult) delta else 0
        val c = children + if (adult) 0 else delta
        if (a < 1 || c < 0 || a + c > capacity) return
        lastAdults = adults; lastChildren = children
        adults = a; children = c
        onPartyChanged(a,c)
    }
    Column(modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("北岸渡线", style = MaterialTheme.typography.headlineSmall)
        Text("西湾　→　海岬")
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            repeat(capacity) { i ->
                val color = when { i < adults -> MaterialTheme.colorScheme.primary; i < total -> MaterialTheme.colorScheme.tertiary; else -> MaterialTheme.colorScheme.surfaceVariant }
                Surface(modifier = Modifier.size(width=24.dp,height=17.dp), color = color, shape=MaterialTheme.shapes.small) {}
            }
        }
        listOf("成人","儿童").forEachIndexed { i,label ->
            val adult = i == 0
            val n = if (adult) adults else children
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(label); Text(if (adult) "13 岁及以上" else "2–12 岁", style = MaterialTheme.typography.bodySmall)
                }
                OutlinedIconButton(enabled = n > if (adult) 1 else 0, onClick = { adjust(adult,-1) },
                    modifier=Modifier.semantics { contentDescription="减少$label" }) { Text("−") }
                Text(n.toString(), Modifier.padding(horizontal=8.dp))
                OutlinedIconButton(enabled = total < capacity, onClick = { adjust(adult,1) },
                    modifier=Modifier.semantics { contentDescription="增加$label" }) { Text("+") }
            }
        }
        Text("$total 位乘客 · 余 ${capacity-total} 个名额", Modifier.semantics { liveRegion = LiveRegionMode.Polite })
        OutlinedButton(enabled=lastAdults >= 0, onClick={
            adults=lastAdults; children=lastChildren; lastAdults=-1; onPartyChanged(adults,children)
        }) { Text("撤销上次调整") }
    }
}
