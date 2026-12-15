import { requireOptionalNativeModule } from 'expo';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

interface NativeMergerModule {
  mergeVideos(
    inputUris: string[],
    outputUri: string
  ): Promise<{ uri: string; durationSeconds: number }>;
}

export interface VideoMergeResult {
  success: boolean;
  uri?: string;
  durationSeconds?: number;
  error?: string;
}

export async function mergeVideoParts(
  videoUris: string[]
): Promise<VideoMergeResult> {
  if (videoUris.length < 2) {
    return { success: false, error: 'At least two video parts are required.' };
  }

  if (Platform.OS === 'web') {
    return { success: false, error: 'Video merging is unavailable on Web.' };
  }

  const NativeMerger =
    requireOptionalNativeModule<NativeMergerModule>('LazanVideoMerger');
  if (!NativeMerger) {
    return {
      success: false,
      error: 'Video merging requires a development build.',
    };
  }

  try {
    const cacheDirectory = FileSystem.cacheDirectory;
    const documentDirectory = FileSystem.documentDirectory;
    if (!cacheDirectory || !documentDirectory) {
      return { success: false, error: 'Unable to access local video storage.' };
    }

    const localUris = await Promise.all(
      videoUris.map(async (uri, index) => {
        const localUri = `${cacheDirectory}lazan_merge_part_${Date.now()}_${index}.mp4`;

        if (/^https?:\/\//i.test(uri)) {
          const downloaded = await FileSystem.downloadAsync(uri, localUri);
          return downloaded.uri;
        }

        if (uri.startsWith('data:video/mp4;base64,')) {
          const base64 = uri.slice('data:video/mp4;base64,'.length);
          await FileSystem.writeAsStringAsync(localUri, base64, {
            encoding: FileSystem.EncodingType.Base64,
          });
          return localUri;
        }

        return uri;
      })
    );

    const outputUri = `${documentDirectory}lazan_merged_${Date.now()}.mp4`;
    const result = await NativeMerger.mergeVideos(localUris, outputUri);

    return {
      success: true,
      uri: result.uri,
      durationSeconds: result.durationSeconds,
    };
  } catch (error) {
    console.warn('[VideoMerger] Local merge failed:', error);
    return {
      success: false,
      error: 'Unable to merge the selected video parts.',
    };
  }
}
