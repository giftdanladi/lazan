import AVFoundation
import ExpoModulesCore

public class LazanVideoMergerModule: Module {
  public func definition() -> ModuleDefinition {
    Name("LazanVideoMerger")

    AsyncFunction("mergeVideos") { (inputUris: [String], outputUri: String, promise: Promise) in
      DispatchQueue.global(qos: .userInitiated).async {
        do {
          guard inputUris.count >= 2 else {
            throw NSError(
              domain: "LazanVideoMerger",
              code: 1,
              userInfo: [NSLocalizedDescriptionKey: "At least two video clips are required."]
            )
          }

          let composition = AVMutableComposition()
          let videoTrack = composition.addMutableTrack(
            withMediaType: .video,
            preferredTrackID: kCMPersistentTrackID_Invalid
          )
          guard let videoTrack else {
            throw NSError(
              domain: "LazanVideoMerger",
              code: 2,
              userInfo: [NSLocalizedDescriptionKey: "Unable to create a video track."]
            )
          }

          var audioTrack: AVMutableCompositionTrack?
          var insertionTime = CMTime.zero
          var firstVideoTransform: CGAffineTransform?

          for inputUri in inputUris {
            guard let inputUrl = URL(string: inputUri) else {
              throw NSError(
                domain: "LazanVideoMerger",
                code: 3,
                userInfo: [NSLocalizedDescriptionKey: "Invalid video URI."]
              )
            }

            let asset = AVURLAsset(url: inputUrl)
            guard let sourceVideoTrack = asset.tracks(withMediaType: .video).first else {
              throw NSError(
                domain: "LazanVideoMerger",
                code: 4,
                userInfo: [NSLocalizedDescriptionKey: "A video clip has no video track."]
              )
            }

            let clipRange = CMTimeRange(start: .zero, duration: asset.duration)
            try videoTrack.insertTimeRange(clipRange, of: sourceVideoTrack, at: insertionTime)

            if firstVideoTransform == nil {
              firstVideoTransform = sourceVideoTrack.preferredTransform
            }

            if let sourceAudioTrack = asset.tracks(withMediaType: .audio).first {
              if audioTrack == nil {
                audioTrack = composition.addMutableTrack(
                  withMediaType: .audio,
                  preferredTrackID: kCMPersistentTrackID_Invalid
                )
              }
              if let audioTrack {
                try audioTrack.insertTimeRange(clipRange, of: sourceAudioTrack, at: insertionTime)
              }
            }

            insertionTime = CMTimeAdd(insertionTime, asset.duration)
          }

          if let firstVideoTransform {
            videoTrack.preferredTransform = firstVideoTransform
          }

          guard let outputUrl = URL(string: outputUri) else {
            throw NSError(
              domain: "LazanVideoMerger",
              code: 5,
              userInfo: [NSLocalizedDescriptionKey: "Invalid output URI."]
            )
          }

          try FileManager.default.createDirectory(
            at: outputUrl.deletingLastPathComponent(),
            withIntermediateDirectories: true
          )
          if FileManager.default.fileExists(atPath: outputUrl.path) {
            try FileManager.default.removeItem(at: outputUrl)
          }

          guard let exportSession = AVAssetExportSession(
            asset: composition,
            presetName: AVAssetExportPresetHighestQuality
          ) else {
            throw NSError(
              domain: "LazanVideoMerger",
              code: 6,
              userInfo: [NSLocalizedDescriptionKey: "Unable to create the video exporter."]
            )
          }

          exportSession.outputURL = outputUrl
          exportSession.outputFileType = .mp4
          exportSession.shouldOptimizeForNetworkUse = true
          exportSession.exportAsynchronously {
            switch exportSession.status {
            case .completed:
              promise.resolve([
                "uri": outputUrl.absoluteString,
                "durationSeconds": composition.duration.seconds,
              ])
            case .failed, .cancelled:
              promise.reject(
                "E_MERGE_FAILED",
                exportSession.error?.localizedDescription ?? "Unable to merge videos."
              )
            default:
              promise.reject("E_MERGE_FAILED", "Video export did not complete.")
            }
          }
        } catch {
          promise.reject("E_MERGE_FAILED", error.localizedDescription)
        }
      }
    }
  }
}
