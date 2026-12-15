import { GoogleGenAI } from '@google/genai';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
import { BrandAsset } from '@/data/mockVideos';
import { OmniPolicyViolationError } from './contentModeration';

export const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

export function getFriendlyGenerationError(rawError: string): { title: string; message: string } {
  console.warn('[VideoGeneration] Raw generation error:', rawError);

  const normalized = rawError.toLowerCase();
  if (
    normalized.includes('prohibited') ||
    normalized.includes('policy') ||
    normalized.includes('filtered out') ||
    normalized.includes('violated') ||
    normalized.includes('guidelines') ||
    normalized.includes('blocked') ||
    normalized.includes('safety')
  ) {
    return {
      title: 'AI Content Policy',
      message:
        'Your prompt or script violated the AI content policy. Please adjust your idea and try again.',
    };
  }
  if (
    normalized.includes('429') ||
    normalized.includes('quota') ||
    normalized.includes('resource_exhausted') ||
    normalized.includes('billing') ||
    normalized.includes('credit') ||
    normalized.includes('limit') ||
    normalized.includes('capacity') ||
    normalized.includes('overloaded') ||
    normalized.includes('503')
  ) {
    return {
      title: 'Studio Capacity Reached',
      message:
        'Our video servers are experiencing high demand right now. Please try again in a few moments.',
    };
  }

  if (
    normalized.includes('api key') ||
    normalized.includes('401') ||
    normalized.includes('403') ||
    normalized.includes('permission_denied') ||
    normalized.includes('unauthenticated') ||
    normalized.includes('missing expo_public')
  ) {
    return {
      title: 'Service Temporarily Unavailable',
      message:
        'Video rendering is temporarily unavailable while we perform maintenance. Please try again shortly.',
    };
  }

  if (
    normalized.includes('timed out') ||
    normalized.includes('timeout') ||
    normalized.includes('deadline_exceeded')
  ) {
    return {
      title: 'Render Timed Out',
      message:
        'Your video took longer than expected to render. Please try again or choose a shorter duration.',
    };
  }

  if (
    normalized.includes('network') ||
    normalized.includes('fetch') ||
    normalized.includes('offline') ||
    normalized.includes('econn') ||
    normalized.includes('enotfound')
  ) {
    return {
      title: 'Connection Interrupted',
      message: 'Please check your internet connection and try again.',
    };
  }

  return {
    title: 'Unable to Generate Video',
    message: 'We ran into a temporary issue rendering your video. Please try again.',
  };
}

// Singleton Google GenAI client
let aiClient: GoogleGenAI | null = null;

export function getGenAIClient(): GoogleGenAI {
  if (!aiClient) {
    if (!GEMINI_API_KEY) {
      throw new Error('Missing EXPO_PUBLIC_GEMINI_API_KEY');
    }
    aiClient = new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
    });
  }
  return aiClient;
}

export interface EnhanceVideoPromptOptions {
  style: string;
  mood: string;
  cameraStyle: string;
  aspectRatio: string;
}

function cleanEnhancedPrompt(text: string): string {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^(enhanced prompt|rewritten prompt)\s*:?\s*/i, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.!?])/g, '$1')
    .trim();

  if (cleaned.length <= 460) return cleaned;

  const truncated = cleaned.slice(0, 460);
  const lastWhitespace = truncated.lastIndexOf(' ');
  return (lastWhitespace > 0 ? truncated.slice(0, lastWhitespace) : truncated).trim();
}

function createOfflinePromptFallback(
  rawPrompt: string,
  options: EnhanceVideoPromptOptions
): string {
  const cleanRawPrompt = rawPrompt
    .replace(/\b(nike|adidas|apple|google|coca-cola|pepsi|gucci|louis vuitton)\b/gi, 'premium brand')
    .replace(/[^\w\s,.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const fallback = `${options.style} scene with ${cleanRawPrompt}. ${options.mood} atmosphere, cinematic ${options.cameraStyle.toLowerCase()}, expressive lighting, and intentional subject movement.`;
  return cleanEnhancedPrompt(fallback);
}

export async function enhanceVideoPrompt(
  rawPrompt: string,
  options: EnhanceVideoPromptOptions
): Promise<string> {
  const trimmedPrompt = rawPrompt.trim();
  if (!trimmedPrompt) {
    return createOfflinePromptFallback(
      'A striking subject in a cinematic environment',
      options
    );
  }

  try {
    const ai = getGenAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Rewrite this video idea as one cohesive, vivid, visual-first prompt under 460 characters.

User idea:
"${trimmedPrompt}"

Selected style: ${options.style}
Mood: ${options.mood}
Camera motion: ${options.cameraStyle}
Aspect ratio: ${options.aspectRatio}

Requirements:
- Incorporate subject action, cinematic lighting, atmosphere, and camera motion.
- Use the selected style and mood naturally.
- Return only the rewritten prompt with no labels, quotes, bullets, or appended suffixes.
- Avoid real brand trademarks, copyrighted character names, and awkward repetition.
- Keep it concise and ready to use directly in a video generator.`,
    });

    const enhanced = cleanEnhancedPrompt(response.text || '');
    return enhanced || createOfflinePromptFallback(trimmedPrompt, options);
  } catch (err) {
    console.warn('[VideoGeneration] Prompt enhancement fallback:', err);
    return createOfflinePromptFallback(trimmedPrompt, options);
  }
}

/**
 * Loads image binary from local URI or web data URL into base64 for multimodal vision analysis.
 */
async function getAssetBase64(uri: string): Promise<{ data: string; mimeType: string } | null> {
  try {
    if (uri.startsWith('data:image/')) {
      const parts = uri.split(';base64,');
      const mime = parts[0].replace('data:', '');
      return { data: parts[1], mimeType: mime };
    }

    if (Platform.OS === 'web') {
      const res = await fetch(uri);
      const blob = await res.blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64data = reader.result as string;
          const mime = blob.type || 'image/png';
          const base64 = base64data.split(',')[1] || base64data;
          resolve({ data: base64, mimeType: mime });
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    }

    // Native iOS / Android
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const extension = uri.split('.').pop()?.toLowerCase();
    const mimeType =
      extension === 'jpg' || extension === 'jpeg'
        ? 'image/jpeg'
        : extension === 'webp'
        ? 'image/webp'
        : 'image/png';

    return { data: base64, mimeType };
  } catch (err) {
    console.warn('[VideoGeneration] Failed to load brand asset for analysis:', err);
    return null;
  }
}

export interface AIScene {
  sceneNumber: number;
  timestamp?: string;
  title: string;
  shotType: string;
  visualDescription: string;
  cameraMovement: string;
  narrationSnippet?: string;
}

export interface VideoGenerationParams {
  prompt: string;
  mode?: 'prompt' | 'script';
  customScript?: string;
  narrationMode?: 'voiceover' | 'visual_only';
  style?: string;
  aspectRatio?: '16:9' | '9:16' | '1:1' | string;
  durationSeconds?: number;
  resolution?: '360p' | '720p' | '1080p' | '4k';
  mood?: string;
  cameraStyle?: string;
  mockDiffusion?: boolean;
  assets?: BrandAsset[];
  watermarkLogo?: boolean;
  continuationInfo?: {
    partNumber: number;
    totalParts: number;
    partLabel: string;
  };
}

export interface VideoGenerationResult {
  success: boolean;
  title: string;
  synopsis: string;
  narrationScript: string;
  scenes: AIScene[];
  videoUrl?: string;
  source: 'google-omni' | 'gemini-director' | 'fallback';
  message?: string;
}

/**
 * Intelligent screenplay scene generator that partitions a user script or prompt
 * into sequential, cinematic scenes spanning the exact requested duration (e.g. 1m or 2m).
 */
export function generateSequentialScenes(
  scriptText: string,
  prompt: string,
  isScript: boolean,
  durationSeconds: number,
  targetSceneCount: number,
  style: string,
  cameraStyle: string,
  isVisualOnly: boolean,
  assets: BrandAsset[] = []
): AIScene[] {
  const sceneDuration = Math.max(1, Math.floor(durationSeconds / targetSceneCount));

  let scriptChunks: string[] = [];
  if (isScript && scriptText.trim()) {
    // Split on sentence boundaries or newlines
    const rawSentences = scriptText
      .split(/(?<=[.?!;])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const sentences = rawSentences.length > 0 ? rawSentences : [scriptText.trim()];

    if (sentences.length <= targetSceneCount) {
      for (let i = 0; i < targetSceneCount; i++) {
        const sentenceIdx = Math.min(i, sentences.length - 1);
        scriptChunks.push(sentences[sentenceIdx]);
      }
    } else {
      const itemsPerChunk = Math.ceil(sentences.length / targetSceneCount);
      for (let i = 0; i < targetSceneCount; i++) {
        const chunk = sentences.slice(i * itemsPerChunk, (i + 1) * itemsPerChunk).join(' ');
        scriptChunks.push(chunk || sentences[sentences.length - 1]);
      }
    }
  }

  const shotTypes = [
    'Establishing Wide Shot',
    'Medium Narrative Focus',
    'Dynamic Tracking Shot',
    'Intimate Character Close-Up',
    'Sweeping Drone Aerial',
    'Low-Angle Cinematic Hero Shot',
    'Over-the-Shoulder Detail',
    'Climactic Resolution Shot',
  ];

  const cameraMovements = [
    'Slow cinematic push-in with shallow anamorphic depth of field',
    'Smooth horizontal tracking dolly across scene elements',
    'Low-angle upward tilt with dramatic atmospheric lighting',
    'Fluid orbital steadicam movement around focal subject',
    'Gentle lateral pan capturing environment scale',
    'Slow zoom into emotional detail',
    'Sweeping cinematic crane pull-out revealing grand vista',
    'Dynamic handheld motion with natural cinematic energy',
  ];

  // Prepare brand/merch asset integration cue if available
  const primaryAsset = assets.find((a) => a.type === 'merch') ||
    assets.find((a) => a.type === 'product') ||
    assets.find((a) => a.type === 'logo') ||
    assets[0];

  let assetNote = '';
  if (primaryAsset) {
    if (primaryAsset.type === 'merch') {
      assetNote = ` The character visibly wears the custom "${primaryAsset.name}" merchandise, illuminated by dynamic studio rim lighting.`;
    } else if (primaryAsset.type === 'product') {
      assetNote = ` Hero commercial product shot highlighting the "${primaryAsset.name}" design with crisp cinematic reflections.`;
    } else if (primaryAsset.type === 'logo') {
      assetNote = ` Official "${primaryAsset.name}" branding is prominently displayed in the scene environment with sleek lighting.`;
    } else {
      assetNote = ` Seamlessly incorporates the client's "${primaryAsset.name}" asset into the scene composition.`;
    }
  }

  const scenes: AIScene[] = [];
  for (let i = 0; i < targetSceneCount; i++) {
    const startSec = i * sceneDuration;
    const endSec = i === targetSceneCount - 1 ? durationSeconds : (i + 1) * sceneDuration;
    const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60) < 10 ? '0' : ''}${s % 60}`;
    const timestamp = `${formatTime(startSec)} - ${formatTime(endSec)}`;

    const snippet = isScript
      ? (scriptChunks[i] || scriptChunks[scriptChunks.length - 1] || scriptText)
      : `Scene ${i + 1}: ${prompt}`;

    const snippetWords = snippet.split(' ').slice(0, 5).join(' ');
    // Feature asset prominently in scene 1 or scene 2
    const sceneAssetTag = (i === 0 || i === 1) && assetNote ? assetNote : '';

    scenes.push({
      sceneNumber: i + 1,
      timestamp,
      title: isScript
        ? `Scene ${i + 1}: ${snippetWords}...`
        : primaryAsset && i === 0
        ? `Scene 1: Hero ${primaryAsset.type.toUpperCase()} Showcase`
        : `Scene ${i + 1}: ${shotTypes[i % shotTypes.length]}`,
      shotType: shotTypes[i % shotTypes.length],
      visualDescription: isScript
        ? `Cinematic realization: "${snippet}". Styled with ${style.toLowerCase()} lighting and high visual fidelity.${sceneAssetTag}`
        : `${prompt} — scene progression ${i + 1} of ${targetSceneCount} with ${style.toLowerCase()} atmosphere.${sceneAssetTag}`,
      cameraMovement: cameraMovements[i % cameraMovements.length],
      narrationSnippet: isVisualOnly ? '' : snippet,
    });
  }

  return scenes;
}

/**
 * Generates an AI video using Google's Gemini Omni 1.1 Flash model (gemini-omni-1.1-flash)
 * for true text-to-video diffusion, paired with Gemini 3.8 Flash for screenplay direction.
 */
export async function generateAIVideo(
  params: VideoGenerationParams
): Promise<VideoGenerationResult> {
  const {
    prompt,
    mode = 'prompt',
    customScript,
    narrationMode = 'voiceover',
    style = 'Cinematic',
    aspectRatio = '16:9',
    durationSeconds = 10,
    mood = 'Inspiring',
    cameraStyle = 'Cinematic tracking shot',
    assets = [],
    watermarkLogo = false,
  } = params;

  try {
    const ai = getGenAIClient();
    const isScript = mode === 'script' && !!customScript?.trim();
    const scriptText = isScript && customScript ? customScript.trim() : '';
    const isVisualOnly = narrationMode === 'visual_only';
    const targetSceneCount = durationSeconds >= 15 ? 3 : durationSeconds >= 10 ? 2 : 1;
    const durationLabel = `${durationSeconds} seconds`;
    const isPortrait = aspectRatio === '9:16';
    const isSquare = aspectRatio === '1:1';
    const continuationDirective = params.continuationInfo
      ? `\n- Multi-Part Continuity: This video is Part ${params.continuationInfo.partNumber} of ${params.continuationInfo.totalParts} (${params.continuationInfo.partLabel}). Maintain consistent character design, environment, and visual continuity.`
      : '';
    const ratioTag = isPortrait
      ? 'aspect ratio: 9:16 vertical portrait format (mobile TikTok, Instagram Reels, Shorts format, 1080x1920)'
      : isSquare
      ? 'aspect ratio: 1:1 square format (Instagram feed 1080x1080)'
      : 'aspect ratio: 16:9 widescreen landscape format (YouTube, cinema 1920x1080)';

    // Multimodal Vision Inspection of all attached brand & merchandise assets
    const brandDirectives: string[] = [];
    const loadedAssetsForOmni: Array<{
      name: string;
      type: BrandAsset['type'];
      data: string;
      mimeType: string;
    }> = [];
    if (assets.length > 0) {
      for (let idx = 0; idx < Math.min(assets.length, 3); idx++) {
        const asset = assets[idx];
        try {
          const assetData = await getAssetBase64(asset.uri);
          if (assetData) {
            loadedAssetsForOmni.push({
              name: asset.name,
              type: asset.type,
              data: assetData.data,
              mimeType: assetData.mimeType,
            });

            const visionRes = await ai.models.generateContent({
              model: 'gemini-3.8-flash',
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      inlineData: {
                        data: assetData.data,
                        mimeType: assetData.mimeType,
                      },
                    },
                    {
                      text: `You are an AI Film Director at Lazan Studios. The user provided this asset (Filename: "${asset.name}", User Category: "${asset.type}") to be featured in an AI video generation.
Analyze this image and describe in 2 concise sentences:
1) What the item is (e.g. brand logo, apparel merchandise such as a hoodie/t-shirt/cap, packaged product, beverage bottle, tech gadget, flyer).
2) The primary colors, graphics, text, logo placement, and how characters or scenes should naturally showcase it (e.g. worn as hero apparel, hero commercial close-up shot, storefront neon sign).`,
                    },
                  ],
                },
              ],
            });
            const insightText = visionRes.text?.trim() || '';
            if (insightText) {
              brandDirectives.push(`- ASSET ${idx + 1} ("${asset.name}" • ${asset.type.toUpperCase()}): ${insightText}`);
              console.log(`[VideoGeneration] 🔍 Asset ${idx + 1} (${asset.name}) Vision Analysis:`, insightText);
            }
          }
        } catch (err) {
          console.warn(`[VideoGeneration] Multimodal vision inspection fallback for ${asset.name}:`, err);
        }
      }
    }

    const brandDirective = assets.length > 0
      ? `\n\nCRITICAL BRAND ASSET & MERCHANDISE INTEGRATION DIRECTIVE:
The client has provided official brand assets that MUST be visibly integrated and featured in the video scenes:
${brandDirectives.length > 0 ? brandDirectives.join('\n') : assets.map((a) => `- ${a.type.toUpperCase()}: "${a.name}"`).join('\n')}

MANDATORY INTEGRATION INSTRUCTIONS FOR THE SCENES:
1. MERCHANDISE / APPAREL (Hoodies, T-shirts, Caps, Jackets, Bags):
   - Characters in the scenes MUST wear and showcase this merchandise.
   - Explicitly describe the clothing items, their colors, graphic prints, and fit on the characters.
   - Include medium shots and close-ups that emphasize the merchandise in action with cinematic lighting.
2. PHYSICAL PRODUCTS / PACKAGING (Bottles, Cans, Boxes, Gadgets):
   - Feature the product prominently in dedicated hero product shots with commercial studio reflections.
   - Describe characters interacting with, presenting, or holding the product organically.
3. COMPANY LOGOS & BRANDING:
   - Feature the company logo in the scene environment (e.g., modern architectural signage, digital displays, backdrop banners, laptop decals, or uniform embroidery).
4. In your JSON response, each scene's "visualDescription" MUST explicitly describe how the uploaded asset(s) appear and are integrated on screen.`
      : '';

    const diffusionBrandTag = brandDirectives.length > 0
      ? ` Featured brand assets: ${brandDirectives.join(' ')}. Characters wearing the custom merchandise, hero product placement shots with commercial lighting, and prominent company branding in the scene environment.`
      : '';

    // 1. Kick off Gemini Omni 1.1 Flash Video Generation (Bypassed in Test Mode to preserve Cloud credits)
    const isMock = params.mockDiffusion ?? (process.env.EXPO_PUBLIC_MOCK_VIDEO_DIFFUSION === 'true');

    let omniPromise: Promise<any>;
    if (isMock) {
      console.log('[VideoGeneration] ⚡ Free Test Mode: Bypassing Google Omni GPU diffusion to preserve Cloud credits.');
      omniPromise = Promise.resolve(null);
    } else {
      // Sanitize diffusion input to stay compliant with Google's safety & content guidelines
      const rawSubject = isScript ? scriptText : prompt;
      const sanitizedSubject = rawSubject
        .slice(0, 240)
        .replace(/[^\w\s,.-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      const diffusionPromptText = `Cinematic ${style} scene: ${sanitizedSubject}. ${ratioTag}, camera: ${cameraStyle}, lighting: ${mood}.${diffusionBrandTag}`;
      const omniInput =
        loadedAssetsForOmni.length > 0
          ? [
              { type: 'text' as const, text: diffusionPromptText },
              ...loadedAssetsForOmni.map((img) => ({
                type: 'image' as const,
                data: img.data,
                mime_type: img.mimeType,
              })),
            ]
          : diffusionPromptText;

      const attemptDiffusion = async (input: typeof omniInput): Promise<any> => {
        try {
          return await ai.interactions.create({
            model: 'gemini-omni-1.1-flash',
            input,
            response_format: {
              type: 'video',
              resolution: '720p',
              aspect_ratio: aspectRatio === '9:16' ? '9:16' : '16:9',
              duration: `${durationSeconds}s`,
            },
          });
        } catch (err: any) {
          const msg = (err?.message || String(err)).toLowerCase();
          // If blocked by Google's automated content guidelines, signal the policy event so users can be educated and give council
          if (
            msg.includes('prohibited') ||
            msg.includes('policy') ||
            msg.includes('filtered out') ||
            msg.includes('violated') ||
            msg.includes('guidelines') ||
            msg.includes('blocked') ||
            msg.includes('safety')
          ) {
            console.warn('[VideoGeneration] Omni rejected input due to prohibited content guidelines.');
            throw new OmniPolicyViolationError(msg, rawSubject);
          }
          throw err;
        }
      };

      omniPromise = attemptDiffusion(omniInput);
    }

    // 2. Simultaneously generate custom screenplay & storyboard via Gemini Flash
    const directorPrompt = isScript
      ? `You are an expert AI Film Director at Lazan Studios.
Analyze the user's custom video script:
- User's Custom Script: "${scriptText}"
- Visual Style: ${style}
- Camera: ${cameraStyle}
- Mood: ${mood}${continuationDirective}
- Framing & Aspect Ratio: ${aspectRatio} (${isPortrait ? '9:16 Vertical Portrait framing (subject centered for mobile screen)' : isSquare ? '1:1 Square framing' : '16:9 Widescreen Landscape framing'})
- Target Video Duration: ${durationLabel} (${durationSeconds} seconds)
- Audio Preference: ${isVisualOnly ? 'Visual Directing Only (NO spoken voiceover, background soundtrack only)' : 'Word-for-Word Spoken Voiceover'}${brandDirective}

MANDATORY SCRIPT COMPLETION & DURATION RULES:
1. FULL SCRIPT INTEGRITY: You MUST map and adapt 100% of the user's script from start to finish. Never truncate, cut short, or omit any sentences.
2. DURATION SCENE EXPANSION: The video length is ${durationLabel} (${durationSeconds} seconds). Generate EXACTLY ${targetSceneCount} sequential scenes (Scene 1 to Scene ${targetSceneCount}) spanning the full ${durationSeconds} seconds.
3. SCENE BREAKDOWN:
   - "sceneNumber": 1 to ${targetSceneCount}
   - "timestamp": time range, e.g. "0:00 - 0:15", "0:15 - 0:30", etc.
   - "title": Specific descriptive scene name
   - "shotType": Specific camera shot (e.g. Extreme Wide, Close-Up, Tracking, Hero Orbit)
   - "visualDescription": Highly detailed visual description depicting what is happening in the scene
   - "cameraMovement": Directing camera cue (e.g. "Slow cinematic push-in with shallow focus")
   - "narrationSnippet": ${isVisualOnly ? '""' : 'The exact portion of the user script spoken during this scene window'}

Generate a production director package in pure JSON format:
{
  "title": "Bespoke Catchy Title for this script",
  "synopsis": "Engaging 2-sentence synopsis capturing the complete story arc.",
  "narrationScript": ${isVisualOnly ? '""' : JSON.stringify(scriptText)},
  "scenes": [
    {
      "sceneNumber": 1,
      "timestamp": "0:00 - 0:15",
      "title": "Opening Scene",
      "shotType": "Extreme Wide Shot",
      "visualDescription": "Detailed visual description.",
      "cameraMovement": "Slow push-in",
      "narrationSnippet": ${isVisualOnly ? '""' : '"Corresponding line from the script"'}
    }
  ]
}
Respond with ONLY valid JSON containing all ${targetSceneCount} scenes without markdown code fences.`
      : `You are an expert AI Film Director at Lazan Studios.
Analyze the user's video prompt:
- Prompt: "${prompt}"
- Visual Style: ${style}
- Camera: ${cameraStyle}
- Mood: ${mood}
- Framing & Aspect Ratio: ${aspectRatio} (${isPortrait ? '9:16 Vertical Portrait framing' : isSquare ? '1:1 Square framing' : '16:9 Widescreen Landscape framing'})
- Target Video Duration: ${durationLabel} (${durationSeconds} seconds)${brandDirective}

DURATION & PACING REQUIREMENTS:
1. The requested video length is ${durationLabel} (${durationSeconds} seconds).
2. Generate EXACTLY ${targetSceneCount} sequential scenes (Scene 1 to Scene ${targetSceneCount}) covering the entire story arc from beginning to climax.
3. Write a rich, complete voiceover narration script that spans the full ${durationLabel} duration.

Generate a production director package in pure JSON format:
{
  "title": "Bespoke Catchy Title",
  "synopsis": "Engaging 2-sentence overview of the video narrative.",
  "narrationScript": "Full spoken voiceover script paced across ${durationLabel}.",
  "scenes": [
    {
      "sceneNumber": 1,
      "timestamp": "0:00 - 0:15",
      "title": "Scene Name",
      "shotType": "Extreme Wide Shot",
      "visualDescription": "Detailed visual description.",
      "cameraMovement": "Specific camera instruction",
      "narrationSnippet": "Opening voiceover line"
    }
  ]
}
Respond with ONLY valid JSON containing all ${targetSceneCount} scenes without markdown code fences.`;

    const callDirector = async (): Promise<any> => {
      const candidateModels = [
        'gemini-3.8-flash',
        'gemini-3.8-flash-lite',
        'gemini-2.5-flash',
      ];
      for (const m of candidateModels) {
        try {
          const res = await ai.models.generateContent({
            model: m,
            contents: directorPrompt,
          });
          return res;
        } catch (err) {
          console.warn(`[VideoGeneration] Director attempt with ${m} notice:`, err);
        }
      }
      throw new Error('All candidate director models unavailable');
    };

    const directorPromise = callDirector();

    const [omniResult, directorResult] = await Promise.allSettled([
      omniPromise,
      directorPromise,
    ]);

    // Parse Director Results - Initialize with sequential scenes spanning full duration
    let title = isScript
      ? (scriptText.slice(0, 48).trim() || 'Custom Script Creation')
      : (prompt.split(',')[0].slice(0, 48).trim() || 'Untitled AI Creation');
    let synopsis = isScript
      ? `A ${style.toLowerCase()} production based on your custom screenplay.`
      : `A ${style.toLowerCase()} production based on "${prompt}".`;
    let narrationScript = isVisualOnly ? '' : (isScript ? scriptText : 'Every journey begins with a singular vision.');

    let scenes: AIScene[] = generateSequentialScenes(
      scriptText,
      prompt,
      isScript,
      durationSeconds,
      targetSceneCount,
      style,
      cameraStyle,
      isVisualOnly,
      assets
    );

    if (directorResult.status === 'fulfilled') {
      try {
        const rawText = directorResult.value.text || '';
        const cleaned = rawText.replace(/```json\n?|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (parsed.title) title = parsed.title;
        if (parsed.synopsis) synopsis = parsed.synopsis;
        if (isVisualOnly) {
          narrationScript = '';
        } else if (isScript) {
          // Guarantee 100% full user script is preserved
          narrationScript = scriptText;
        } else if (parsed.narrationScript) {
          narrationScript = parsed.narrationScript;
        }
        if (Array.isArray(parsed.scenes) && parsed.scenes.length >= 2) {
          scenes = parsed.scenes;
        }
      } catch (parseErr) {
        console.warn('[VideoGeneration] Director JSON parse notice, retaining sequential scenes:', parseErr);
      }
    } else {
      console.warn('[VideoGeneration] Director call note, retaining full sequential scenes:', directorResult.reason);
    }

    // Process Omni Video Render
    let generatedVideoUrl: string | undefined;
    let source: VideoGenerationResult['source'] = 'gemini-director';
    let omniErrorMessage: string | undefined;

    if (omniResult.status === 'fulfilled') {
      const interaction = omniResult.value as {
        output_video?: { data?: string; uri?: string };
        outputs?: { type?: string; data?: string; uri?: string }[];
      } | null;
      const directOutput = interaction?.output_video;
      const outputVideo =
        directOutput?.data || directOutput?.uri
          ? directOutput
          : interaction?.outputs?.find(
              (output) => output?.type === 'video' && (output.data || output.uri)
            );

      if (outputVideo?.data) {
        try {
          if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.atob === 'function') {
            const byteCharacters = window.atob(outputVideo.data);
            const byteNumbers = new Uint8Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const blob = new Blob([byteNumbers], { type: 'video/mp4' });
            generatedVideoUrl = URL.createObjectURL(blob);
            source = 'google-omni';
            console.log('[VideoGeneration] Generated Web Blob URL for Omni video');
          } else {
            const cacheDir = FileSystem.cacheDirectory || `${FileSystem.documentDirectory || ''}cache/`;
            const localFilePath = `${cacheDir}lazan_omni_${Date.now()}.mp4`;
            await FileSystem.writeAsStringAsync(localFilePath, outputVideo.data, {
              encoding: FileSystem.EncodingType.Base64,
            });
            generatedVideoUrl = localFilePath;
            source = 'google-omni';
            console.log('[VideoGeneration] Successfully rendered and cached Google Omni video to:', localFilePath);
          }
        } catch (writeErr) {
          console.warn('[VideoGeneration] File write fallback, using data URI:', writeErr);
          generatedVideoUrl = `data:video/mp4;base64,${outputVideo.data}`;
          source = 'google-omni';
        }
      } else if (outputVideo?.uri) {
        generatedVideoUrl = outputVideo.uri;
        source = 'google-omni';
      } else if (!isMock) {
        omniErrorMessage = 'Google Omni completed without returning a video payload.';
      }
    } else {
      if (omniResult.reason instanceof OmniPolicyViolationError) {
        throw omniResult.reason;
      }
      omniErrorMessage =
        omniResult.reason instanceof Error
          ? omniResult.reason.message
          : String(omniResult.reason);
      console.warn('[VideoGeneration] Omni video generation notice:', omniResult.reason);
    }

    return {
      success: Boolean(generatedVideoUrl) || isMock,
      title,
      synopsis,
      narrationScript,
      scenes,
      videoUrl: generatedVideoUrl,
      source,
      message: omniErrorMessage,
    };
  } catch (error: any) {
    if (error instanceof OmniPolicyViolationError) {
      throw error;
    }
    const errorMessage = error?.message || String(error);
    console.warn('[VideoGeneration] Pipeline fallback notice:', errorMessage);

    const isScript = mode === 'script' && !!customScript?.trim();
    const scriptText = isScript && customScript ? customScript.trim() : '';
    const isVisualOnly = narrationMode === 'visual_only';
    const targetSceneCount = durationSeconds >= 15 ? 3 : durationSeconds >= 10 ? 2 : 1;

    const fallbackScenes = generateSequentialScenes(
      scriptText,
      prompt,
      isScript,
      durationSeconds,
      targetSceneCount,
      style,
      cameraStyle,
      isVisualOnly
    );

    return {
      success: false,
      title: isScript ? (scriptText.slice(0, 36).trim() + '...') : (prompt.split(',')[0].slice(0, 32).trim() || 'Untitled AI Creation'),
      synopsis: isScript ? `A full ${style.toLowerCase()} production based on your custom screenplay.` : `A ${style.toLowerCase()} scene based on "${prompt}".`,
      narrationScript: isVisualOnly ? '' : (isScript ? scriptText : 'In a world shaped by innovation, every frame tells a story.'),
      scenes: fallbackScenes,
      source: 'fallback',
      message: errorMessage,
    };
  }
}
