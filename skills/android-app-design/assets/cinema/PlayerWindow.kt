package studio.frame.cinema

import android.app.Activity
import android.app.PictureInPictureParams
import android.content.pm.PackageManager
import android.graphics.Rect
import android.os.Build
import android.util.Rational
import android.view.View
import androidx.annotation.RequiresApi
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

// 进入页面时记录原状态；此函数返回离开全屏时要调用的恢复操作。
fun setImmersive(activity: Activity): () -> Unit {
    val decor = activity.window.decorView
    val controller = WindowCompat.getInsetsController(activity.window, decor)
    val insets = androidx.core.view.ViewCompat.getRootWindowInsets(decor)
    val oldStatus = insets?.isVisible(WindowInsetsCompat.Type.statusBars()) ?: true
    val oldNavigation = insets?.isVisible(WindowInsetsCompat.Type.navigationBars()) ?: true
    val oldBehavior = controller.systemBarsBehavior
    controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    controller.hide(WindowInsetsCompat.Type.systemBars())
    return {
        controller.systemBarsBehavior = oldBehavior
        if (oldStatus) controller.show(WindowInsetsCompat.Type.statusBars()) else controller.hide(WindowInsetsCompat.Type.statusBars())
        if (oldNavigation) controller.show(WindowInsetsCompat.Type.navigationBars()) else controller.hide(WindowInsetsCompat.Type.navigationBars())
    }
}

@RequiresApi(26)
private fun pipParams(surface: View, playing: Boolean): PictureInPictureParams {
    val bounds = Rect()
    val builder = PictureInPictureParams.Builder().setAspectRatio(Rational(16, 9))
    if (surface.getGlobalVisibleRect(bounds) && !bounds.isEmpty) builder.setSourceRectHint(bounds)
    if (Build.VERSION.SDK_INT >= 31) builder.setAutoEnterEnabled(playing)
    return builder.build()
}

fun supportsPip(activity: Activity) = Build.VERSION.SDK_INT >= 26 &&
    activity.packageManager.hasSystemFeature(PackageManager.FEATURE_PICTURE_IN_PICTURE)

// 视频视图布局、播放状态或当前页面变化后调用。仅在视频可见且允许后台继续时开启自动进入。
fun updatePip(activity: Activity, surface: View, playing: Boolean) {
    if (Build.VERSION.SDK_INT >= 26 && supportsPip(activity))
        activity.setPictureInPictureParams(pipParams(surface, playing))
}

fun enterPip(activity: Activity, surface: View, playing: Boolean): Boolean {
    if (Build.VERSION.SDK_INT < 26 || !supportsPip(activity) || !playing || activity.isFinishing) return false
    return activity.enterPictureInPictureMode(pipParams(surface, playing))
}
