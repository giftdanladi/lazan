package expo.modules.lazanvideomerger

import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMetadataRetriever
import android.media.MediaMuxer
import android.net.Uri
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.nio.ByteBuffer

class LazanVideoMergerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LazanVideoMerger")

    AsyncFunction("mergeVideos") { inputUris: List<String>, outputUri: String, promise: Promise ->
      Thread {
        var muxer: MediaMuxer? = null
        val extractors = mutableListOf<MediaExtractor>()

        try {
          if (inputUris.size < 2) {
            throw IllegalArgumentException("At least two video clips are required.")
          }

          val context = requireNotNull(appContext.reactContext)
          val outputFile = File(requireNotNull(Uri.parse(outputUri).path))
          outputFile.parentFile?.mkdirs()
          outputFile.delete()

          muxer = MediaMuxer(outputFile.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)

          val clipTracks = mutableListOf<Map<Int, MediaFormat>>()
          val muxerTracks = mutableMapOf<String, Int>()
          var hasVideoTrack = false

          for (inputUri in inputUris) {
            val extractor = MediaExtractor()
            extractors.add(extractor)
            extractor.setDataSource(context, Uri.parse(inputUri), null)

            val tracks = mutableMapOf<Int, MediaFormat>()
            for (trackIndex in 0 until extractor.trackCount) {
              val format = extractor.getTrackFormat(trackIndex)
              val mime = format.getString(MediaFormat.KEY_MIME) ?: continue
              val trackType = when {
                mime.startsWith("video/") -> "video"
                mime.startsWith("audio/") -> "audio"
                else -> continue
              }

              if (trackType == "video") {
                hasVideoTrack = true
              }
              tracks[trackIndex] = format
              if (!muxerTracks.containsKey(trackType)) {
                muxerTracks[trackType] = muxer!!.addTrack(format)
              }
            }
            clipTracks.add(tracks)
          }

          if (!hasVideoTrack) {
            throw IllegalArgumentException("No video track was found.")
          }

          muxer!!.start()

          var videoTimeOffsetUs = 0L
          var audioTimeOffsetUs = 0L
          var totalDurationSeconds = 0.0

          for ((clipIndex, inputUri) in inputUris.withIndex()) {
            val extractor = extractors[clipIndex]
            val clipDurationUs = getDurationUs(context, inputUri)
            val tracks = clipTracks[clipIndex]

            for ((sourceTrackIndex, format) in tracks) {
              val mime = format.getString(MediaFormat.KEY_MIME) ?: continue
              val trackType = when {
                mime.startsWith("video/") -> "video"
                mime.startsWith("audio/") -> "audio"
                else -> continue
              }
              val muxerTrackIndex = requireNotNull(muxerTracks[trackType])
              val timeOffsetUs = if (trackType == "video") videoTimeOffsetUs else audioTimeOffsetUs

              extractor.selectTrack(sourceTrackIndex)
              extractor.seekTo(0, MediaExtractor.SEEK_TO_CLOSEST_SYNC)

              val buffer = ByteBuffer.allocate(4 * 1024 * 1024)
              val bufferInfo = MediaCodec.BufferInfo()

              while (true) {
                val sampleSize = extractor.readSampleData(buffer, 0)
                if (sampleSize < 0) break

                val sampleTimeUs = extractor.sampleTime
                if (sampleTimeUs < 0) break

                bufferInfo.set(
                  0,
                  sampleSize,
                  sampleTimeUs + timeOffsetUs,
                  extractor.sampleFlags
                )
                muxer!!.writeSampleData(muxerTrackIndex, buffer, bufferInfo)
                extractor.advance()
              }
            }

            videoTimeOffsetUs += clipDurationUs
            audioTimeOffsetUs += clipDurationUs
            totalDurationSeconds += clipDurationUs / 1_000_000.0
          }

          muxer!!.stop()
          muxer!!.release()
          muxer = null

          promise.resolve(
            mapOf(
              "uri" to Uri.fromFile(outputFile).toString(),
              "durationSeconds" to totalDurationSeconds
            )
          )
        } catch (error: Exception) {
          promise.reject("E_MERGE_FAILED", error.message ?: "Unable to merge videos.", error)
        } finally {
          extractors.forEach { it.release() }
          muxer?.release()
        }
      }.start()
    }
  }

  private fun getDurationUs(context: android.content.Context, inputUri: String): Long {
    val retriever = MediaMetadataRetriever()
    return try {
      retriever.setDataSource(context, Uri.parse(inputUri))
      val durationMs = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
        ?.toLongOrNull() ?: 0L
      durationMs * 1000L
    } finally {
      retriever.release()
    }
  }
}
