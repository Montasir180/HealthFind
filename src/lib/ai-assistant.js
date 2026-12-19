import { Type } from "@google/genai";

/**
 * Shared constants and pure helpers for the HealthFind AI assistant.
 *
 * Everything here is side-effect free so it can be unit tested without
 * booting Next.js or calling Gemini.
 */

// Model verified to support JSON response mode + response schema
// (checked against the live models.list and generateContent endpoints).
export const ASSISTANT_MODEL = "gemini-3.8-flash";

// Gemini counts thinking tokens towards maxOutputTokens, so the budget has to
// cover reasoning plus the JSON answer. Observed usage stays well below
// 1000 tokens, so 4096 keeps normal replies far away from the truncation
// limit that used to cut JSON mid-string.
export const DEFAULT_MAX_OUTPUT_TOKENS = 4096;
// One retry only, with a larger budget, when the first answer is truncated or
// malformed.
export const RETRY_MAX_OUTPUT_TOKENS = 8192;

export const MAX_REPLY_LENGTH = 2400;
export const MAX_GUIDANCE_LENGTH = 4000;
export const MAX_DEPARTMENTS = 3;
export const MAX_SPECIALISTS = 3;
export const MAX_SPECIALIST_LENGTH = 120;
export const MAX_DISCLAIMER_LENGTH = 600;

export const DEFAULT_SAFETY_DISCLAIMER =
  "This is general health information, not a diagnosis or treatment, and it does not replace professional medical advice. For emergencies, contact local emergency services or go to the nearest emergency department now.";

export const DEPARTMENT_ALIASES = {
  Cardiology: ["cardiology", "cardiologist"],
  Neurology: ["neurology", "neurologist"],
  Dermatology: ["dermatology", "dermatologist"],
  Pediatrics: ["pediatrics", "paediatrics", "pediatrician", "paediatrician"],
  Orthopedics: ["orthopedics", "orthopaedics", "orthopedic surgeon", "orthopaedic surgeon"],
  Gynecology: ["gynecology", "gynaecology", "gynecologist", "gynaecologist"],
  Ophthalmology: ["ophthalmology", "ophthalmologist"],
  "General Medicine": ["general medicine", "general physician", "general practitioner", "family medicine"],
  Psychiatry: ["psychiatry", "psychiatrist"],
  Dentistry: ["dentistry", "dentist"],
};

export const DEPARTMENTS = Object.keys(DEPARTMENT_ALIASES);

// Failure reasons where one more attempt with a bigger token budget can
// plausibly produce a valid answer. Everything else fails fast.
export const RETRYABLE_RESPONSE_REASONS = new Set([
  "truncated",
  "invalid-json",
  "markdown-fenced",
]);

export function normalizeText(value) {
  return String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function departmentFor(value) {
  const normalized = normalizeText(value);
  return Object.entries(DEPARTMENT_ALIASES).find(([, aliases]) =>
    aliases.includes(normalized)
  )?.[0];
}

/**
 * Structured output contract for the assistant.
 *
 * guidance              -> reply shown in the chat
 * departments           -> recommended medical departments (enum-limited)
 * specialists           -> short specialist recommendations
 * safetyDisclaimer      -> safety disclaimer shown with the answer
 * emergencyWarning      -> true when the user may need immediate in-person care
 */
export function buildAssistantResponseSchema() {
  return {
    type: Type.OBJECT,
    properties: {
      guidance: {
        type: Type.STRING,
        description:
          "Concise, empathetic plain-text health guidance for the user. Not a diagnosis, no medication or doses. For an emergency, tell the user to contact local emergency services now.",
      },
      departments: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          format: "enum",
          enum: DEPARTMENTS,
        },
        maxItems: String(MAX_DEPARTMENTS),
        description:
          "Recommended medical departments chosen only from the allowed list. Empty when no department recommendation is appropriate.",
      },
      specialists: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
        },
        maxItems: String(MAX_SPECIALISTS),
        description:
          "Short specialist recommendations such as 'Cardiologist'. Empty when none apply.",
      },
      safetyDisclaimer: {
        type: Type.STRING,
        description:
          "One short sentence reminding the user this is general information and not professional medical advice.",
      },
      emergencyWarning: {
        type: Type.BOOLEAN,
        description:
          "True only when the user may be facing a medical emergency that needs immediate in-person care.",
      },
    },
    required: ["guidance", "departments", "specialists", "safetyDisclaimer", "emergencyWarning"],
    propertyOrdering: [
      "guidance",
      "departments",
      "specialists",
      "safetyDisclaimer",
      "emergencyWarning",
    ],
  };
}

/**
 * Removes API keys and database credentials from text that is about to be
 * written to the server logs.
 */
export function redactSecrets(value) {
  return String(value ?? "")
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[redacted-key]")
    .replace(/([?&](?:key|api[_-]?key)=)[^&\s"'`]+/gi, "$1[redacted-key]")
    .replace(/(mongodb(?:\+srv)?:\/\/)[^@\s"'`]+/gi, "$1[redacted]");
}

/**
 * Redacts secrets and quoted model output. Used for JSON.parse failures,
 * because those messages quote the model output verbatim.
 */
export function redactLogText(value) {
  return redactSecrets(value)
    .replace(/"(?:[^"\\]|\\.)*"/g, '"[redacted]"')
    .replace(/'(?:[^'\\]|\\.)*'/g, "'[redacted]'");
}

/**
 * Turns a Gemini API error into log-safe structured fields. Google's error
 * body describes the request itself (quota, API key, model), never the
 * conversation content, so its human-readable message is kept after secrets
 * are removed.
 */
export function describeGeminiError(error) {
  const raw = String(error?.message ?? error ?? "");
  let body = null;
  try {
    body = JSON.parse(raw);
  } catch {
    body = null;
  }

  const details = Array.isArray(body?.error?.details) ? body.error.details : [];
  return {
    status: body?.error?.status ?? error?.status ?? null,
    code: typeof body?.error?.code === "number" ? body.error.code : null,
    reason: details.find((detail) => detail?.reason)?.reason ?? null,
    message: redactSecrets(body?.error?.message ?? raw).slice(0, 300),
  };
}

/**
 * Extracts the JSON payload from a model response without blindly stripping
 * Markdown fences: a fence block is only unwrapped when it is complete and
 * well formed, and the extracted text still has to parse as strict JSON.
 */
function extractJsonText(rawText) {
  const text = String(rawText ?? "").trim();
  if (!text) {
    return { ok: false, reason: "empty" };
  }

  if (text.startsWith("```")) {
    const fenced = text.match(/^```[A-Za-z0-9_-]*[ \t]*\r?\n([\s\S]*?)\r?\n```$/);
    if (!fenced || !fenced[1].trim()) {
      return { ok: false, reason: "markdown-fenced" };
    }
    return { ok: true, text: fenced[1].trim() };
  }

  return { ok: true, text };
}

function failure(reason, kind, extra = {}) {
  return { ok: false, reason, kind, ...extra };
}

/**
 * Parses and validates the structured assistant response.
 *
 * Never throws and never invents a successful-looking answer: malformed,
 * empty or truncated output comes back as { ok: false, reason, kind }.
 */
export function parseAssistantResponse(rawText, finishReason) {
  const textLength = String(rawText ?? "").length;

  // The model hit the output token cap, so the JSON is cut mid-string.
  if (finishReason === "MAX_TOKENS") {
    return failure("truncated", "invalid", { finishReason, textLength });
  }

  const candidate = extractJsonText(rawText);
  if (!candidate.ok) {
    return failure(candidate.reason, "invalid", { finishReason, textLength });
  }

  let parsed;
  try {
    parsed = JSON.parse(candidate.text);
  } catch (error) {
    return failure("invalid-json", "invalid", {
      finishReason,
      textLength,
      detail: redactLogText(error.message),
    });
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return failure("not-an-object", "invalid", { finishReason, textLength });
  }

  const guidance = typeof parsed.guidance === "string" ? parsed.guidance.trim() : "";
  if (!guidance) {
    return failure("missing-guidance", "incomplete", { finishReason, textLength });
  }

  if (!Array.isArray(parsed.departments)) {
    return failure("missing-departments", "incomplete", { finishReason, textLength });
  }

  const departments = [
    ...new Set(parsed.departments.map(departmentFor).filter(Boolean)),
  ].slice(0, MAX_DEPARTMENTS);

  const specialists = (Array.isArray(parsed.specialists) ? parsed.specialists : [])
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => item.slice(0, MAX_SPECIALIST_LENGTH))
    .slice(0, MAX_SPECIALISTS);

  const modelDisclaimer =
    typeof parsed.safetyDisclaimer === "string" && parsed.safetyDisclaimer.trim()
      ? parsed.safetyDisclaimer.trim().slice(0, MAX_DISCLAIMER_LENGTH)
      : "";

  return {
    ok: true,
    finishReason,
    textLength,
    payload: {
      guidance: guidance.slice(0, MAX_GUIDANCE_LENGTH),
      departments,
      specialists,
      safetyDisclaimer: modelDisclaimer || DEFAULT_SAFETY_DISCLAIMER,
      emergencyWarning: parsed.emergencyWarning === true,
    },
  };
}
