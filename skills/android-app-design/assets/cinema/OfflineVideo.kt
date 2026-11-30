package studio.frame.cinema

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.media3.common.util.UnstableApi
import androidx.media3.database.StandaloneDatabaseProvider
import androidx.media3.datasource.DefaultHttpDataSource
import androidx.media3.datasource.cache.CacheDataSource
import androidx.media3.datasource.cache.NoOpCacheEvictor
import androidx.media3.datasource.cache.SimpleCache
import androidx.media3.exoplayer.offline.Download
import androidx.media3.exoplayer.offline.DownloadManager
import androidx.media3.exoplayer.offline.DownloadRequest
import androidx.media3.exoplayer.offline.DownloadService
import androidx.media3.exoplayer.scheduler.Scheduler
import androidx.media3.exoplayer.source.ProgressiveMediaSource
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.util.concurrent.Executor

@UnstableApi
class OfflineVideo private constructor(private val context: Context) {
    private val database = StandaloneDatabaseProvider(context)
    private val cache = SimpleCache(File(context.filesDir, "cinema-downloads"), NoOpCacheEvictor(), database)
    val manager = DownloadManager(context, database, cache, DefaultHttpDataSource.Factory(), Executor { it.run() })

    companion object {
        @Volatile private var instance: OfflineVideo? = null
        // 与 DownloadService 同进程，在主线程首次初始化，所有页面共享缓存和管理器。
        fun get(context: Context): OfflineVideo = instance ?: synchronized(this) {
            instance ?: OfflineVideo(context.applicationContext).also { instance = it }
        }
    }

    // 以下操作由前台界面上的明确点击触发。id 要包含资料或离线授权的稳定作用域。
    fun add(id: String, uri: Uri) {
        val request = DownloadRequest.Builder(id, uri).setCustomCacheKey(id).build()
        DownloadService.sendAddDownload(context, CinemaDownloadService::class.java, request, false)
    }
    fun pause(id: String, paused: Boolean) {
        DownloadService.sendSetStopReason(context, CinemaDownloadService::class.java, id,
            if (paused) 1 else Download.STOP_REASON_NONE, false)
    }
    fun remove(id: String) {
        DownloadService.sendRemoveDownload(context, CinemaDownloadService::class.java, id, false)
    }
    suspend fun savedEntry(id: String): Download? {
        val index = manager.downloadIndex
        return withContext(Dispatchers.IO) { index.getDownload(id) }
    }
    fun stateLabel(entry: Download, waitingOnNetwork: Boolean): String = when (entry.state) {
        Download.STATE_DOWNLOADING -> if (entry.percentDownloaded >= 0)
            "下载中 ${entry.percentDownloaded.toInt()}%" else "下载中"
        Download.STATE_QUEUED -> if (waitingOnNetwork) "等待网络" else "已排队"
        Download.STATE_STOPPED -> "已暂停"
        Download.STATE_COMPLETED -> "可离线观看"
        Download.STATE_FAILED -> "下载失败"
        Download.STATE_REMOVING -> "正在移除"
        else -> "等待更新"
    }

    // 仅处理无 DRM、单文件渐进式视频。下载前后使用相同的 key 和缓存。
    suspend fun offlineSource(downloadId: String, episodeId: String): ProgressiveMediaSource? {
        val entry = savedEntry(downloadId)?.takeIf { it.state == Download.STATE_COMPLETED } ?: return null
        val cacheOnly = CacheDataSource.Factory().setCache(cache)
            .setUpstreamDataSourceFactory(null).setCacheWriteDataSinkFactory(null)
        val item = entry.request.toMediaItem().buildUpon().setMediaId(episodeId).build()
        return ProgressiveMediaSource.Factory(cacheOnly).createMediaSource(item)
    }
}

@UnstableApi
class CinemaDownloadService : DownloadService(7301) {
    private val channel = "cinema-offline"
    override fun onCreate() {
        super.onCreate()
        if (Build.VERSION.SDK_INT >= 26) {
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(NotificationChannel(channel, "离线影片", NotificationManager.IMPORTANCE_LOW))
        }
    }
    override fun getDownloadManager(): DownloadManager = OfflineVideo.get(this).manager
    override fun getScheduler(): Scheduler? = null
    override fun getForegroundNotification(downloads: MutableList<Download>, notMetRequirements: Int): Notification {
        val active = downloads.count { it.state == Download.STATE_DOWNLOADING }
        return NotificationCompat.Builder(this, channel).setSmallIcon(android.R.drawable.stat_sys_download)
            .setContentTitle("离线影片").setContentText(if (active > 0) "正在下载 $active 集" else "等待下载")
            .setOngoing(true).setOnlyAlertOnce(true).build()
    }
}
