package studio.frame.components.feedback

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

data class ShotVersion(val time: String, val location: String)
private val myVersion = ShotVersion("18:10", "东坡木栈桥")
private val crewVersion = ShotVersion("18:25", "西侧登船口")

/** A resolution emits one merged version or the two untouched source documents. */
@Composable
fun VersionConflict(
    modifier: Modifier = Modifier,
    mine: ShotVersion = myVersion, crew: ShotVersion = crewVersion,
    onResolved: (List<ShotVersion>) -> Unit = {}
) {
    val sources = listOf(mine,crew)
    var comparing by rememberSaveable(mine,crew) { mutableStateOf(false) }
    var timeSource by rememberSaveable(mine,crew) { mutableIntStateOf(0) }
    var placeSource by rememberSaveable(mine,crew) { mutableIntStateOf(1) }
    var result by rememberSaveable(mine,crew) { mutableIntStateOf(0) } // 1 = merged, 2 = both
    var savedTime by rememberSaveable(mine,crew) { mutableIntStateOf(0) }
    var savedPlace by rememberSaveable(mine,crew) { mutableIntStateOf(1) }
    val draft = ShotVersion(sources[timeSource].time, sources[placeSource].location)
    fun begin() { timeSource=savedTime; placeSource=savedPlace; comparing=true }
    fun complete(both: Boolean) {
        savedTime=timeSource; savedPlace=placeSource
        result=if (both) 2 else 1; comparing=false
        onResolved(if (both) sources else listOf(draft))
    }
    BackHandler(enabled=comparing) { comparing=false }
    Column(modifier.verticalScroll(rememberScrollState()).padding(16.dp),verticalArrangement=Arrangement.spacedBy(12.dp)) {
        Text("傍晚机位单",style=MaterialTheme.typography.headlineSmall)
        when {
            comparing -> {
                listOf("集合时间","机位地点").forEachIndexed { index,label ->
                    Text(label,style=MaterialTheme.typography.titleSmall)
                    Row(horizontalArrangement=Arrangement.spacedBy(6.dp)) {
                        sources.forEachIndexed { origin,version ->
                            val from = if (origin==0) "我的" else "制片"
                            val value = if (index==0) version.time else version.location
                            FilterChip(
                                selected = origin == if (index==0) timeSource else placeSource,
                                onClick = { if (index==0) timeSource=origin else placeSource=origin },
                                label = { Text("$from · $value") }
                            )
                        }
                    }
                }
                Text("合并预览 · ${draft.time} / ${draft.location}")
                Button(onClick={ complete(false) }) { Text("保存合并版") }
                OutlinedButton(onClick={ complete(true) }) { Text("保留两份") }
                TextButton(onClick={ comparing=false }) { Text("取消比较") }
            }
            result==1 -> {
                Text("合并版 · v04",style=MaterialTheme.typography.titleMedium)
                Text("${sources[savedTime].time} · ${sources[savedPlace].location}")
                OutlinedButton(onClick={ begin() }) { Text("重新比较") }
            }
            else -> {
                Text(if (result==2) "已保留两份带署名的副本。" else "两人同时改动了机位单，发现 2 处差异。")
                listOf("我的版本" to mine, "制片版本" to crew).forEach { (name,item) ->
                    OutlinedCard(Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(12.dp)) { Text(name); Text("${item.time} · ${item.location}") }
                    }
                }
                Button(onClick={ begin() }) { Text(if (result==2) "重新比较" else "比较两个版本") }
            }
        }
    }
}
