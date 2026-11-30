package studio.frame.cinema

import androidx.media3.common.C
import androidx.media3.common.Player
import androidx.media3.common.TrackSelectionOverride
import androidx.media3.common.Tracks

data class TrackChoice(val group: Tracks.Group, val index: Int, val label: String, val selected: Boolean)

// 每次 onTracksChanged 重新构建菜单，包括切集、换源或实际选中项变化。
fun supportedTracks(player: Player, type: Int): List<TrackChoice> = buildList {
    for (group in player.currentTracks.groups.filter { it.type == type }) {
        for (i in 0 until group.length) {
            if (!group.isTrackSupported(i)) continue
            val f = group.getTrackFormat(i)
            val label = listOfNotNull(f.label, f.language).distinct().joinToString(" / ")
                .ifBlank { "轨道 ${size + 1}" }
            add(TrackChoice(group, i, label, group.isTrackSelected(i)))
        }
    }
}

fun selectTrack(player: Player, choice: TrackChoice) {
    if (!player.isCommandAvailable(Player.COMMAND_SET_TRACK_SELECTION_PARAMETERS)) return
    val currentGroup = player.currentTracks.groups.firstOrNull {
        it.mediaTrackGroup == choice.group.mediaTrackGroup
    } ?: return
    if (choice.index !in 0 until currentGroup.length || !currentGroup.isTrackSupported(choice.index)) return
    player.trackSelectionParameters = player.trackSelectionParameters.buildUpon()
        .setTrackTypeDisabled(currentGroup.type, false)
        .setOverrideForType(TrackSelectionOverride(currentGroup.mediaTrackGroup, choice.index))
        .build()
}

fun turnOffSubtitles(player: Player) {
    if (!player.isCommandAvailable(Player.COMMAND_SET_TRACK_SELECTION_PARAMETERS)) return
    player.trackSelectionParameters = player.trackSelectionParameters.buildUpon()
        .clearOverridesOfType(C.TRACK_TYPE_TEXT).setTrackTypeDisabled(C.TRACK_TYPE_TEXT, true).build()
}

fun availableHeights(player: Player): List<Int> =
    supportedTracks(player, C.TRACK_TYPE_VIDEO).map { it.group.getTrackFormat(it.index).height }
        .filter { it > 0 }.distinct().sorted()

// height 为上限。多轨流仍可在该范围内自适应，空值恢复自动。
fun applyHeightLimit(player: Player, height: Int?) {
    if (!player.isCommandAvailable(Player.COMMAND_SET_TRACK_SELECTION_PARAMETERS)) return
    if (height != null && height !in availableHeights(player)) return
    player.trackSelectionParameters = player.trackSelectionParameters.buildUpon()
        .clearOverridesOfType(C.TRACK_TYPE_VIDEO)
        .setMaxVideoSize(Int.MAX_VALUE, height ?: Int.MAX_VALUE)
        .build()
}

fun applySpeed(player: Player, speed: Float) {
    if (speed in setOf(0.75f, 1f, 1.25f, 1.5f, 2f) &&
        player.isCommandAvailable(Player.COMMAND_SET_SPEED_AND_PITCH)) player.setPlaybackSpeed(speed)
}

fun setMuted(player: Player, muted: Boolean, previousVolume: Float = 1f) {
    if (player.isCommandAvailable(Player.COMMAND_SET_VOLUME))
        player.volume = if (muted) 0f else previousVolume.coerceIn(0f, 1f)
}
