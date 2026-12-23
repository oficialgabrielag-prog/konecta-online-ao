package expo.modules.konectaruntime

import android.app.ActivityManager
import android.content.Context
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class KonectaRuntimeModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("KonectaRuntime")

    Function("getDeviceProfile") {
      val context = appContext.reactContext
        ?: throw IllegalStateException("Android context is not available")

      val activityManager =
        context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
      val memoryInfo = ActivityManager.MemoryInfo()
      activityManager.getMemoryInfo(memoryInfo)

      mapOf(
        "platform" to "android",
        "lowRamDevice" to activityManager.isLowRamDevice,
        "memoryClassMb" to activityManager.memoryClass,
        "largeMemoryClassMb" to activityManager.largeMemoryClass,
        "totalMemoryMb" to (memoryInfo.totalMem / (1024L * 1024L)),
        "availableMemoryMb" to (memoryInfo.availMem / (1024L * 1024L)),
        "processorCount" to Runtime.getRuntime().availableProcessors()
      )
    }
  }
}
