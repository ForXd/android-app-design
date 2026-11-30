package studio.frame.cinema

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.media3.common.Player
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

data class ViewerProfile(val id: String, val name: String, val allowedFilmIds: Set<String>)

// allowedFilmIds 由内容目录/家长控制服务为该资料返回。界面过滤不承担授权判定。
class ProfileSwitcher(context: Context, initial: ViewerProfile) {
    private val app = context.applicationContext
    var profile by mutableStateOf(initial)
        private set
    var library by mutableStateOf(ProfileLibrary(app, initial.id))
        private set

    fun visibleFilms(films: List<Film>) = films.filter { it.id in profile.allowedFilmIds }

    fun switchTo(target: ViewerProfile, player: Player) {
        if (profile.id == target.id) return
        val oldId = player.currentMediaItem?.mediaId
        val at = player.contentPosition
        if (!oldId.isNullOrBlank() && (at > 0 || player.playbackState == Player.STATE_ENDED))
            library.rememberPosition(oldId, at, player.playbackState == Player.STATE_ENDED)
        player.pause()
        player.clearMediaItems()
        library = ProfileLibrary(app, target.id)
        profile = target
    }
}

enum class Access { UNKNOWN, CHECKING, LOCKED, ACTIVE, UNAVAILABLE }

// 宿主将 Play Billing 的购买/恢复流程与后端票据验证接在接口背后。
// 所有受限资产（包括《幕后札记》正文）由服务端校验资料和 entitlement 再返回。
fun interface EntitlementBackend { suspend fun hasAccess(profileId: String, resourceId: String): Boolean }

class EntitlementGate(private val backend: EntitlementBackend) {
    private var generation = 0L
    var access by mutableStateOf(Access.UNKNOWN)
        private set

    // 切资料、退出登录、收到撤销事件时先使旧请求失效。以下状态操作在主线程调用。
    fun invalidate() { generation++; access = Access.UNKNOWN }
    suspend fun refresh(profileId: String, resourceId: String) {
        val check = ++generation
        access = Access.CHECKING
        val next = try {
            if (backend.hasAccess(profileId, resourceId)) Access.ACTIVE else Access.LOCKED
        } catch (cancelled: CancellationException) {
            if (check == generation) access = Access.UNKNOWN
            throw cancelled
        } catch (_: Exception) { Access.UNAVAILABLE }
        if (check == generation) access = next
    }
}

data class WatchTransfer(val episodeId: String, val positionMs: Long, val wantsPlay: Boolean)
data class Receiver(val id: String, val name: String)

// SDK 适配器仅在接收端确认 load 成功时返回。停止前取最后一个远端状态；
// 它负责 SessionManager 的连接、RemoteMediaClient、授权及 SDK 超时。
interface CastSessionPort {
    suspend fun discover(): List<Receiver>
    suspend fun load(device: Receiver, media: WatchTransfer)
    suspend fun stopAndSnapshot(): WatchTransfer
}
enum class CastPhase { LOCAL, SEARCHING, CHOOSING, CONNECTING, REMOTE, FAILED }

class CastHandoff(private val port: CastSessionPort) {
    private val change = Mutex()
    var phase by mutableStateOf(CastPhase.LOCAL)
        private set
    var receivers by mutableStateOf(emptyList<Receiver>())
        private set
    var activeReceiver by mutableStateOf<Receiver?>(null)
        private set

    suspend fun search() = change.withLock {
        if (activeReceiver != null) return@withLock
        phase = CastPhase.SEARCHING
        receivers = emptyList()
        try {
            receivers = port.discover()
            phase = CastPhase.CHOOSING
        } catch (e: CancellationException) { phase = CastPhase.LOCAL; throw e }
          catch (_: Exception) { phase = CastPhase.FAILED }
    }
    suspend fun connect(device: Receiver, media: WatchTransfer, pauseLocal: () -> Unit) = change.withLock {
        if (activeReceiver != null || device !in receivers) return@withLock
        phase = CastPhase.CONNECTING
        try {
            port.load(device, media)
            activeReceiver = device
            phase = CastPhase.REMOTE
            pauseLocal()
        } catch (e: CancellationException) { phase = CastPhase.LOCAL; throw e }
          catch (_: Exception) { phase = CastPhase.FAILED }
    }
    suspend fun stop(resumeLocal: (WatchTransfer) -> Unit) = change.withLock {
        if (activeReceiver == null) return@withLock
        try {
            val last = port.stopAndSnapshot()
            activeReceiver = null
            phase = CastPhase.LOCAL
            resumeLocal(last)
        } catch (e: CancellationException) { throw e }
          catch (_: Exception) { phase = CastPhase.FAILED }
    }
}

enum class AdPhase { CONTENT, AD_PLAYING, AD_PAUSED }
interface AdControls { fun pause(); fun resume(); fun requestSkip() }

// 播放状态、跳过资格和回正片都来自当前广告段的 SDK 事件。
// 不将 UI 倒计时、系统时钟或页面切换写作可计费的曝光或播完事件。
class AdBreakUi(private val sdk: AdControls) {
    var phase by mutableStateOf(AdPhase.CONTENT)
        private set
    var maySkip by mutableStateOf(false)
        private set
    private var breakId: String? = null
    fun onStarted(id: String) { breakId = id; maySkip = false; phase = AdPhase.AD_PLAYING }
    fun onSkipAvailability(id: String, enabled: Boolean) { if (id == breakId) maySkip = enabled }
    fun onPaused(id: String, paused: Boolean) {
        if (id == breakId) phase = if (paused) AdPhase.AD_PAUSED else AdPhase.AD_PLAYING
    }
    fun togglePause() {
        when (phase) {
            AdPhase.AD_PLAYING -> sdk.pause()
            AdPhase.AD_PAUSED -> sdk.resume()
            AdPhase.CONTENT -> Unit
        }
    }
    fun requestSkip() { if (breakId != null && maySkip) sdk.requestSkip() }
    fun onContentResumeRequested(id: String) {
        if (id != breakId) return
        breakId = null
        maySkip = false
        phase = AdPhase.CONTENT
    }
}
