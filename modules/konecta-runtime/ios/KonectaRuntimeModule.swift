import ExpoModulesCore
import Foundation

public final class KonectaRuntimeModule: Module {
  public func definition() -> ModuleDefinition {
    Name("KonectaRuntime")

    Function("getDeviceProfile") {
      let process = ProcessInfo.processInfo
      let thermal: String
      switch process.thermalState {
      case .nominal: thermal = "nominal"
      case .fair: thermal = "fair"
      case .serious: thermal = "serious"
      case .critical: thermal = "critical"
      @unknown default: thermal = "unknown"
      }

      return [
        "platform": "ios",
        "physicalMemoryMb": Int(process.physicalMemory / (1024 * 1024)),
        "processorCount": process.processorCount,
        "thermalState": thermal,
        "lowPowerModeEnabled": process.isLowPowerModeEnabled
      ] as [String: Any]
    }
  }
}
