package studio.frame.cinema

import androidx.activity.compose.BackHandler
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.Saver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.media3.common.Player

enum class CinemaMenu { CLOSED, SETTINGS, SPEED, SUBTITLES }
enum class CinemaReturnFocus { SETTINGS_BUTTON, SPEED_ROW, SUBTITLES_ROW }
enum class CinemaExit { PREVIOUS, DISCOVER }

/** Keep one instance per watch destination. The host owns its navigation stack and Player. */
@Stable
class JourneyNavigator(initialMenu: CinemaMenu = CinemaMenu.CLOSED) {
    var menu by mutableStateOf(initialMenu)
        private set
    private var leaving = false

    fun openSettings() {
        if (!leaving) menu = CinemaMenu.SETTINGS
    }

    fun openChoice(choice: CinemaMenu) {
        if (menu == CinemaMenu.SETTINGS &&
            (choice == CinemaMenu.SPEED || choice == CinemaMenu.SUBTITLES)
        ) menu = choice
    }

    /** Bind the result to focus after the parent layer is visible. */
    fun dismissMenu(): CinemaReturnFocus? {
        val focus = when (menu) {
            CinemaMenu.CLOSED -> return null
            CinemaMenu.SETTINGS -> CinemaReturnFocus.SETTINGS_BUTTON
            CinemaMenu.SPEED -> CinemaReturnFocus.SPEED_ROW
            CinemaMenu.SUBTITLES -> CinemaReturnFocus.SUBTITLES_ROW
        }
        menu = if (menu == CinemaMenu.SETTINGS) CinemaMenu.CLOSED else CinemaMenu.SETTINGS
        return focus
    }

    /** Call on the player thread. An explicit exit goes to Discover, system Back pops one origin. */
    fun leavePlayer(player: Player, library: ProfileLibrary, target: CinemaExit, navigate: (CinemaExit) -> Unit) {
        if (leaving) return
        leaving = true
        val itemId = player.currentMediaItem?.mediaId
        val time = player.contentPosition
        val ended = player.playbackState == Player.STATE_ENDED
        if (!itemId.isNullOrBlank() && player.playbackState != Player.STATE_IDLE && (time > 0L || ended)) {
            library.rememberPosition(itemId, time, ended)
        }
        player.pause()
        menu = CinemaMenu.CLOSED
        navigate(target)
    }
}

@Composable
fun rememberJourneyNavigator(): JourneyNavigator = rememberSaveable(
    saver = Saver<JourneyNavigator, String>(
        save = { it.menu.name },
        restore = { name ->
            JourneyNavigator(CinemaMenu.values().firstOrNull { it.name == name } ?: CinemaMenu.CLOSED)
        }
    )
) { JourneyNavigator() }

/**
 * Install inside the watch destination. A visible ModalBottomSheet/Dialog with its own Back
 * handler should call dismissMenu() in onDismissRequest. Only one layer consumes each press.
 * consumeWindowBack exits immersive/locked presentation if the host treats it as transient.
 * For PREVIOUS, pop the origin or show Discover on a cold deep link with no prior destination.
 */
@Composable
fun CinemaJourneyBack(
    journey: JourneyNavigator,
    player: Player,
    library: ProfileLibrary,
    consumeWindowBack: () -> Boolean,
    restoreFocus: (CinemaReturnFocus) -> Unit,
    navigate: (CinemaExit) -> Unit
) {
    BackHandler {
        val focus = journey.dismissMenu()
        if (focus != null) {
            restoreFocus(focus)
        } else if (!consumeWindowBack()) {
            journey.leavePlayer(player, library, CinemaExit.PREVIOUS, navigate)
        }
    }
}
