package studio.frame.cinema

import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.HttpDataSource

enum class RecoveryAction { RETRY, OPEN_DETAILS, SELECT_OTHER, CHECK_STORAGE }
data class FailureHint(val message: String, val action: RecoveryAction)

@UnstableApi
fun classifyFailure(error: PlaybackException): FailureHint {
    val status = generateSequence<Throwable>(error) { it.cause }
        .filterIsInstance<HttpDataSource.InvalidResponseCodeException>().firstOrNull()?.responseCode
    return when {
        status == 401 || status == 403 -> FailureHint("访问已过期，请回详情重新确认观看资格", RecoveryAction.OPEN_DETAILS)
        status == 404 || status == 410 -> FailureHint("当前节目已不可用", RecoveryAction.SELECT_OTHER)
        status != null && status in 500..599 -> FailureHint("服务暂时不可用，可以稍后原位重试", RecoveryAction.RETRY)
        error.errorCode in listOf(PlaybackException.ERROR_CODE_IO_NETWORK_CONNECTION_FAILED,
            PlaybackException.ERROR_CODE_IO_NETWORK_CONNECTION_TIMEOUT) ->
            FailureHint("连接中断，可重试或前往已下载内容", RecoveryAction.RETRY)
        error.errorCode == PlaybackException.ERROR_CODE_IO_FILE_NOT_FOUND ->
            FailureHint("离线文件缺失，可重新下载", RecoveryAction.CHECK_STORAGE)
        else -> FailureHint("此资源当前无法播放，请回到节目详情选择其他版本", RecoveryAction.SELECT_OTHER)
    }
}

// 在 onPlayerError 时捕获 episodeId、contentPosition 和 playWhenReady。点击重试后再执行。
fun retryHere(player: Player, episodeId: String, positionMs: Long, wantsPlay: Boolean) {
    if (player.currentMediaItem?.mediaId != episodeId) return
    player.seekTo(positionMs.coerceAtLeast(0L))
    player.prepare()
    player.playWhenReady = wantsPlay
}
