import { ScriptContinuation, ScriptPart } from '@/data/mockVideos';

/**
 * Returns ordinal word for a given 1-based part number.
 * e.g. 1 -> "First", 2 -> "Second", 3 -> "Third", 4 -> "Fourth", etc.
 */
export function getOrdinalWord(partNumber: number): string {
  const ordinals = [
    'First',
    'Second',
    'Third',
    'Fourth',
    'Fifth',
    'Sixth',
    'Seventh',
    'Eighth',
    'Ninth',
    'Tenth',
    'Eleventh',
    'Twelfth',
    'Thirteenth',
    'Fourteenth',
    'Fifteenth',
    'Sixteenth',
    'Seventeenth',
    'Eighteenth',
    'Nineteenth',
    'Twentieth',
  ];
  if (partNumber >= 1 && partNumber <= ordinals.length) {
    return ordinals[partNumber - 1];
  }
  return `Part ${partNumber}`;
}

/**
 * Returns user-facing action button text for continuing to the next video.
 * e.g. 2 -> "Generate Second Video", 3 -> "Generate Third Video"
 */
export function getPartButtonLabel(partNumber: number): string {
  return `Generate ${getOrdinalWord(partNumber)} Video`;
}

/**
 * Intelligently divides a custom script into sequential episodic video parts.
 * Recognizes scene breaks, paragraph boundaries, and sentence narrative arcs.
 */
export function segmentCustomScript(
  rawScript: string,
  durationSeconds: number = 10
): ScriptContinuation {
  const trimmed = (rawScript || '').trim();
  const scriptId = `script_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  if (!trimmed) {
    return {
      scriptId,
      originalFullScript: '',
      totalParts: 1,
      currentPartIndex: 0,
      currentPartNumber: 1,
      isCompleted: true,
      parts: [
        {
          partIndex: 0,
          partNumber: 1,
          label: 'First Video',
          buttonLabel: 'Generate First Video',
          title: 'Opening Scene',
          scriptSnippet: '',
          isCompleted: false,
        },
      ],
    };
  }

  // 1. Check for explicit scene markers (e.g. Scene 1, Scene 2, Part 1, INT., EXT., [Scene 1])
  const sceneMarkerRegex = /(?:^|\n+)(?=(?:(?:Scene|SCENE|Part|PART|Act|ACT)\s*(?:\d+|[IVXLCDM]+)|(?:INT\.|EXT\.)|\[(?:Scene|Part)\s*\d+\]))/i;
  const rawSceneChunks = trimmed.split(sceneMarkerRegex).map((s) => s.trim()).filter(Boolean);

  let rawSegments: { title: string; text: string }[] = [];

  if (rawSceneChunks.length >= 2) {
    rawSegments = rawSceneChunks.map((chunk, idx) => {
      // Extract scene header if present
      const firstLine = chunk.split('\n')[0].replace(/[:.-]+$/, '').trim();
      const text = chunk.replace(firstLine, '').trim() || chunk;
      return {
        title: firstLine.length < 32 ? firstLine : `Scene ${idx + 1}`,
        text: chunk,
      };
    });
  } else {
    // 2. Check for paragraph breaks (\n\n+)
    const paragraphs = trimmed
      .split(/\n\s*\n+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    if (paragraphs.length >= 2) {
      // Group paragraphs if some are very short (e.g. < 10 words)
      const merged: string[] = [];
      let buffer = '';

      for (const p of paragraphs) {
        const wordCount = p.split(/\s+/).length;
        if (buffer && buffer.split(/\s+/).length < 20) {
          buffer += '\n\n' + p;
        } else {
          if (buffer) merged.push(buffer);
          buffer = p;
        }
      }
      if (buffer) merged.push(buffer);

      if (merged.length >= 2) {
        rawSegments = merged.map((text, idx) => ({
          title: `Scene ${idx + 1}`,
          text,
        }));
      }
    }
  }

  // 3. If still single block, break long continuous scripts by sentences (~30-45 words per video part)
  if (rawSegments.length < 2) {
    const totalWords = trimmed.split(/\s+/).filter(Boolean).length;

    // Continuous prose only splits when it exceeds the duration-aware word threshold.
    if (totalWords > Math.max(24, Math.round(durationSeconds * 3))) {
      const sentences = trimmed.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [trimmed];
      if (sentences.length >= 2) {
        const targetWordsPerPart = Math.max(28, Math.min(48, Math.ceil(totalWords / Math.min(4, Math.ceil(totalWords / 32)))));
        const partsList: string[] = [];
        let currentChunk = '';

        for (const sent of sentences) {
          const sentWords = sent.trim().split(/\s+/).filter(Boolean).length;
          const currentWords = currentChunk.split(/\s+/).filter(Boolean).length;

          if (currentWords > 0 && currentWords + sentWords > targetWordsPerPart) {
            partsList.push(currentChunk.trim());
            currentChunk = sent;
          } else {
            currentChunk += (currentChunk ? ' ' : '') + sent.trim();
          }
        }
        if (currentChunk.trim()) {
          partsList.push(currentChunk.trim());
        }

        if (partsList.length >= 2) {
          rawSegments = partsList.map((text, idx) => ({
            title: `Part ${idx + 1}`,
            text,
          }));
        }
      }
    }
  }

  // Fallback: If still single block, it is 1 complete part
  if (rawSegments.length === 0) {
    rawSegments = [{ title: 'Part 1', text: trimmed }];
  }

  const parts: ScriptPart[] = rawSegments.map((seg, idx) => {
    const partNumber = idx + 1;
    const label = `${getOrdinalWord(partNumber)} Video`;
    const buttonLabel = getPartButtonLabel(partNumber);
    return {
      partIndex: idx,
      partNumber,
      label,
      buttonLabel,
      title: seg.title || `Part ${partNumber}`,
      scriptSnippet: seg.text,
      isCompleted: false,
    };
  });

  const totalParts = parts.length;
  const hasMultipleParts = totalParts > 1;

  return {
    scriptId,
    originalFullScript: trimmed,
    totalParts,
    currentPartIndex: 0,
    currentPartNumber: 1,
    isCompleted: false,
    nextPartNumber: hasMultipleParts ? 2 : undefined,
    nextPartLabel: hasMultipleParts ? getPartButtonLabel(2) : undefined,
    nextPartSnippet: hasMultipleParts ? parts[1].scriptSnippet : undefined,
    remainingScriptText: hasMultipleParts
      ? parts.slice(1).map((p) => p.scriptSnippet).join('\n\n')
      : '',
    parts,
  };
}

/**
 * Updates a ScriptContinuation after a video finishes generating,
 * marking the current part completed and pointing to the next part in sequence.
 */
export function advanceScriptContinuation(
  continuation: ScriptContinuation,
  completedVideoId: string
): ScriptContinuation {
  const currentIdx = continuation.currentPartIndex;
  const updatedParts = continuation.parts.map((p, idx) => {
    if (idx === currentIdx) {
      return {
        ...p,
        isCompleted: true,
        videoId: completedVideoId,
      };
    }
    return p;
  });

  const nextIdx = currentIdx + 1;
  const isAllCompleted = nextIdx >= continuation.totalParts;

  return {
    ...continuation,
    currentPartIndex: currentIdx,
    currentPartNumber: currentIdx + 1,
    isCompleted: isAllCompleted,
    nextPartNumber: isAllCompleted ? undefined : nextIdx + 1,
    nextPartLabel: isAllCompleted ? undefined : getPartButtonLabel(nextIdx + 1),
    nextPartSnippet: isAllCompleted ? undefined : updatedParts[nextIdx]?.scriptSnippet,
    remainingScriptText: isAllCompleted
      ? ''
      : updatedParts.slice(nextIdx).map((p) => p.scriptSnippet).join('\n\n'),
    parts: updatedParts,
  };
}

/**
 * Prepares the continuation object to generate the next part in sequence.
 */
export function prepareNextPartDraft(continuation: ScriptContinuation): {
  nextPart: ScriptPart;
  updatedContinuation: ScriptContinuation;
} | null {
  const nextIdx = continuation.currentPartIndex + 1;
  if (nextIdx >= continuation.totalParts) {
    return null;
  }

  const nextPart = continuation.parts[nextIdx];
  const nextPartNumber = nextIdx + 1;

  const updatedContinuation: ScriptContinuation = {
    ...continuation,
    currentPartIndex: nextIdx,
    currentPartNumber: nextPartNumber,
    nextPartNumber: nextIdx + 1 < continuation.totalParts ? nextIdx + 2 : undefined,
    nextPartLabel: nextIdx + 1 < continuation.totalParts ? getPartButtonLabel(nextIdx + 2) : undefined,
    nextPartSnippet: nextIdx + 1 < continuation.totalParts ? continuation.parts[nextIdx + 1]?.scriptSnippet : undefined,
  };

  return { nextPart, updatedContinuation };
}

