import { GoogleGenAI } from '@google/genai';

export interface PolicyGuidelineDetails {
  reason: string;
  explanation: string;
  flaggedElements: string[];
  originalText: string;
  suggestedPrompt: string;
  educationalTips: string[];
}

export class OmniPolicyViolationError extends Error {
  originalText: string;
  constructor(message: string, originalText: string) {
    super(message);
    this.name = 'OmniPolicyViolationError';
    this.originalText = originalText;
  }
}

function sanitizeModerationText(text: string): string {
  return text
    .replace(/\bGoogle\s+Omni\b/gi, 'Lazan AI')
    .replace(/\bGoogle\b/gi, 'Lazan')
    .replace(/\bGemini\b/gi, 'Lazan AI')
    .replace(/\bOmni\b/gi, 'Lazan AI');
}

/**
 * Analyzes a prompt or script that triggered Google Omni's content guidelines,
 * educates the user on why it was flagged, and generates a policy-compliant refactor.
 */
export async function analyzeAndRefactorPrompt(
  rawText: string,
  style = 'Cinematic'
): Promise<PolicyGuidelineDetails> {
  const trimmed = rawText.trim();
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

  try {
    if (!apiKey) {
      throw new Error('Missing Gemini API key');
    }
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `You are an AI Film Producer and Safety Compliance Specialist at Lazan Studios.
The user submitted this prompt/script for Lazan AI video generation, but it triggered the Lazan video engine's prohibited content guidelines:

User's Text:
"""
${trimmed}
"""

Visual Style: ${style}

TASKS:
1. Identify what specific words, concepts, or elements likely triggered Lazan's content guidelines (e.g. real brand names/trademarks, weapons/violence, sensitive terminology, copyright claims, or unsafe keywords).
2. Write a warm, friendly, educational explanation in layman terms explaining WHY Lazan's video engine flagged it, and what to keep in mind for future prompts.
3. Write an expert AI-refactored version of the prompt/screenplay that:
   - 100% removes or replaces all prohibited/flagged elements with safe creative metaphors or generic artistic equivalents.
   - Strictly preserves the user's intended story arc, atmosphere, visual aesthetic, and character emotions.
   - Formulates it as a safe, highly cinematic visual script suitable for diffusion.
4. Provide 3 quick, practical bullet tips for creating Lazan AI-compliant video prompts.

Never mention Google, Gemini, Omni, or any external provider name in any returned text.

Respond in pure JSON without code fences:
{
  "reason": "Brief summary of the policy trigger (e.g. Brand trademark / sensitive violence cue)",
  "explanation": "Friendly 2-sentence explanation educating the user on why Lazan's video engine flagged this.",
  "flaggedElements": ["element 1", "element 2"],
  "suggestedPrompt": "Refactored, compliant, cinematic prompt or script text",
  "educationalTips": [
    "Tip 1 on avoiding policy triggers",
    "Tip 2 on framing visual action",
    "Tip 3 on generic brand styling"
  ]
}`,
    });

    const rawResponse = response.text || '';
    const cleaned = rawResponse.replace(/```json\n?|```/g, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      reason: sanitizeModerationText(parsed.reason || 'Content Guidelines Flag'),
      explanation: sanitizeModerationText(
        parsed.explanation ||
          "Lazan's video engine flagged potential sensitive terms or trademark references in your prompt."
      ),
      flaggedElements: Array.isArray(parsed.flaggedElements)
        ? parsed.flaggedElements.map(sanitizeModerationText)
        : [],
      originalText: trimmed,
      suggestedPrompt: sanitizeModerationText(
        parsed.suggestedPrompt || cleanPromptHeuristic(trimmed, style)
      ),
      educationalTips: Array.isArray(parsed.educationalTips) && parsed.educationalTips.length > 0
        ? parsed.educationalTips.map(sanitizeModerationText)
        : [
            'Use generic descriptions instead of real brand names or copyrighted characters.',
            'Describe actions through cinematic camera angles rather than intense combat/weapons.',
            'Focus on lighting, scenery, and emotions to convey dramatic impact safely.',
          ],
    };
  } catch (err) {
    console.warn('[ContentModeration] Gemini refactor fallback:', err);
    return {
      reason: 'Prohibited Content Guidelines',
      explanation:
        "Lazan's video engine flagged certain phrases in your prompt as sensitive or restricted under video generation safety guidelines.",
      flaggedElements: ['Sensitive phrasing or restricted references'],
      originalText: trimmed,
      suggestedPrompt: cleanPromptHeuristic(trimmed, style),
      educationalTips: [
        'Avoid real brand names, logos, or public figures in video prompts.',
        'Replace aggressive or graphic words with cinematic atmospheric cues.',
        'Highlight lighting, environmental beauty, and character reactions.',
      ],
    };
  }
}

/**
 * Heuristic fallback to clean prompts if AI model is unreachable
 */
function cleanPromptHeuristic(text: string, style: string): string {
  let cleaned = text
    .replace(/\b(kill|blood|weapon|gun|knife|attack|fight|shoot|dead|death|murder)\b/gi, 'confrontation')
    .replace(/\b(nike|adidas|apple|google|coca-cola|pepsi|gucci|louis vuitton)\b/gi, 'premium brand')
    .replace(/[^\w\s,.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned || cleaned.length < 10) {
    cleaned = `A cinematic, dramatic ${style.toLowerCase()} scene with evocative lighting, expressive characters, and professional cinematography.`;
  }
  return cleaned;
}
