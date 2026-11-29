import {
  generateGeminiContentWithFallback,
  isGeminiConfigured,
  mapGeminiHttpError,
} from './geminiClient.ts';
import { checkFreeTierPolicyQuota } from './aiPolicyManager.ts';

export interface ExpandBankRequestBody {
  board?: string;
  classLevel?: string;
  medium?: string;
  subject?: string;
  difficulty?: string;
  count?: number;
  existingSignatures?: string[];
}

export interface GeneratedCandidateActivity {
  title: string;
  chapterOrTopic: string;
  activityType:
    | 'math_calc'
    | 'missing_number'
    | 'number_sort'
    | 'word_builder'
    | 'sentence_arrange'
    | 'grammar_apply'
    | 'classify_buckets'
    | 'odd_one_out'
    | 'pattern_visual';
  difficulty: 'Easy' | 'Medium' | 'Challenging';
  prompt: string;
  interactivePayload: Record<string, unknown>;
  correctAnswer: unknown;
  explanation: string;
  verificationStatus: 'PENDING';
  source: 'AI_GENERATED';
}

const ALLOWED_TYPES = new Set([
  'math_calc',
  'missing_number',
  'number_sort',
  'word_builder',
  'sentence_arrange',
  'grammar_apply',
  'classify_buckets',
  'odd_one_out',
  'pattern_visual',
]);

function validateCandidateShape(raw: unknown): raw is GeneratedCandidateActivity {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;
  const title = String(r.title || '').trim();
  const prompt = String(r.prompt || '').trim();
  const explanation = String(r.explanation || '').trim();
  const activityType = String(r.activityType || '').trim();
  const difficulty = String(r.difficulty || '').trim();
  const payload = r.interactivePayload as Record<string, unknown> | undefined;
  if (!title || !prompt || !explanation) return false;
  if (!ALLOWED_TYPES.has(activityType)) return false;
  if (!['Easy', 'Medium', 'Challenging'].includes(difficulty)) return false;
  if (!payload || typeof payload !== 'object' || payload.kind !== activityType) return false;
  if (r.correctAnswer === undefined || r.correctAnswer === null || r.correctAnswer === '') {
    return false;
  }
  return true;
}

export async function handleExpandDailyActivityBank(
  body: ExpandBankRequestBody,
  clientKey: string
): Promise<{ statusCode: number; payload: Record<string, unknown> }> {
  const board = String(body.board || 'Maharashtra').trim();
  const classLevel = String(body.classLevel || 'Class 5').trim();
  const medium = String(body.medium || 'English').trim();
  const subject = String(body.subject || 'Mathematics').trim();
  const difficulty = ['Easy', 'Medium', 'Challenging'].includes(String(body.difficulty))
    ? String(body.difficulty)
    : 'Medium';
  const count = Math.min(Math.max(Number(body.count) || 3, 1), 5);

  if (!isGeminiConfigured()) {
    return {
      statusCode: 503,
      payload: {
        success: false,
        errorCode: 'GEMINI_NOT_CONFIGURED',
        message: 'GEMINI_API_KEY is not configured on the server.',
      },
    };
  }

  const systemPrompt = [
    'You are an expert Indian school curriculum designer for Maharashtra SSC, CBSE NCERT, and ICSE CISCE boards.',
    `Generate ${count} genuinely interactive, age-appropriate classroom activities for ${board} Board, ${classLevel}, ${medium} Medium, Subject: ${subject}, Difficulty: ${difficulty}.`,
    'Output ONLY strict JSON matching { "activities": [ ... ] } with NO markdown wrapping.',
    'Each activity object MUST have:',
    '- "title": short 3-6 word title',
    '- "chapterOrTopic": curriculum topic name',
    `- "difficulty": "${difficulty}"`,
    '- "activityType": one of ["math_calc", "missing_number", "number_sort", "word_builder", "sentence_arrange", "grammar_apply", "classify_buckets", "odd_one_out", "pattern_visual"]',
    '- "prompt": clear student instruction',
    '- "interactivePayload": object with "kind" equal to activityType plus valid fields (for math_calc/missing_number: expression & numericPlaceholder; for number_sort/sentence_arrange: tiles array; for word_builder: tiles & clue; for grammar_apply: sentenceTemplate & choices [{id,label}]; for odd_one_out/pattern_visual: choices [{id,label}]; for classify_buckets: buckets [{id,label}] & bucketItems [{id,label,correctBucketId}])',
    '- "correctAnswer": exact matching answer (number for math_calc/missing_number, string[] for sort/arrange, word string for word_builder, choice id or label for grammar_apply/odd_one_out/pattern_visual, map object for classify_buckets)',
    '- "explanation": clear step-by-step pedagogical explanation.',
    'Keep every item concise, factually verified, and syllabus accurate.',
  ].join('\n');

  const quota = checkFreeTierPolicyQuota({
    category: 'core_ai',
    userKey: clientKey,
    clientIp: clientKey,
    inputCharCount: systemPrompt.length,
    requestedMaxOutputTokens: 2500,
  });
  if (!quota.allowed) {
    return {
      statusCode: quota.statusCode || 429,
      payload: {
        success: false,
        errorCode: quota.errorCode || 'FREE_TIER_QUOTA_EXCEEDED',
        message: quota.message || 'Free-tier quota limit reached.',
      },
    };
  }

  try {
    const result = await generateGeminiContentWithFallback(
      {
        contents: [
          {
            role: 'user',
            parts: [{ text: systemPrompt }],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          maxOutputTokens: Math.min(quota.cappedMaxOutputTokens, 2500),
        },
      },
      {
        requireValidJson: true,
        maxOutputTokensCap: quota.cappedMaxOutputTokens,
        telemetry: {
          category: 'core_ai',
          userKey: clientKey,
        },
        validateJson: (parsed) => Array.isArray(parsed.activities),
      }
    );

    const rawList = Array.isArray(result.parsedJson?.activities)
      ? (result.parsedJson.activities as unknown[])
      : [];

    const existingSigSet = new Set(
      Array.isArray(body.existingSignatures) ? body.existingSignatures.map(String) : []
    );

    const validCandidates: GeneratedCandidateActivity[] = [];
    for (const entry of rawList) {
      if (!validateCandidateShape(entry)) continue;
      const normPrompt = String(entry.prompt)
        .toLowerCase()
        .replace(/[^a-z0-9\u0900-\u097f ]+/g, '')
        .trim();
      if (existingSigSet.has(normPrompt)) continue;
      existingSigSet.add(normPrompt);
      validCandidates.push({
        ...entry,
        verificationStatus: 'PENDING',
        source: 'AI_GENERATED',
      });
    }

    return {
      statusCode: 200,
      payload: {
        success: true,
        modelUsed: result.modelUsed,
        candidates: validCandidates,
      },
    };
  } catch (err) {
    const mapped = mapGeminiHttpError(err);
    return {
      statusCode: mapped.statusCode,
      payload: {
        success: false,
        errorCode: mapped.errorCode,
        message: mapped.message,
      },
    };
  }
}
