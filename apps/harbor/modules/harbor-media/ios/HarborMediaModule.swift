import ExpoModulesCore

/// Harbor media for iOS: the hm-ffi node (publishing until each server's node
/// holds every piece) and the loopback URL the player reads.
public class HarborMediaModule: Module {
  private var media: HarborMedia?

  private func node() throws -> HarborMedia {
    guard let media else { throw Exception(name: "NotStarted", description: "Call start first") }
    return media
  }

  public func definition() -> ModuleDefinition {
    Name("HarborMedia")
    Events("onPublished")

    Function("start") { (storeDir: String) throws in
      if self.media == nil {
        let dir = URL(string: storeDir)?.path ?? storeDir
        self.media = try HarborMedia(storeDir: dir)
      }
    }

    AsyncFunction("publish") { (paths: [String], name: String) throws -> [String: Any] in
      let files = paths.map { URL(string: $0)?.path ?? $0 }
      let published = try self.node().publish(paths: files, name: name)
      return ["infohash": published.infohash, "info": published.info.base64EncodedString(), "files": published.files]
    }

    Function("seedTo") { (infohash: String, origins: [String]) throws in
      try self.node().seedTo(infohash: infohash, origins: origins, listener: Listener(module: self, infohash: infohash))
    }

    Function("watch") { (infoBase64: String, origins: [String], path: String, durationMs: Double) throws -> String in
      guard let info = Data(base64Encoded: infoBase64) else { throw Exception(name: "BadInfo", description: "info is not base64") }
      return try self.node().watch(info: info, origins: origins, path: path, durationMs: UInt64(max(0, durationMs)))
    }

    Function("mediaUrl") { (infohash: String, path: String) throws -> String in
      try self.node().mediaUrl(infohash: infohash, path: path)
    }

    Function("setPlayhead") { (infohash: String, path: String, seconds: Double, durationSeconds: Double) throws in
      try self.node().setPlayhead(infohash: infohash, path: path, seconds: seconds, durationSeconds: durationSeconds)
    }
  }

  final class Listener: PublishListener, @unchecked Sendable {
    weak var module: HarborMediaModule?
    let infohash: String
    init(module: HarborMediaModule, infohash: String) {
      self.module = module
      self.infohash = infohash
    }
    func published(origin: String) {
      module?.sendEvent("onPublished", ["infohash": infohash, "origin": origin])
    }
  }
}
