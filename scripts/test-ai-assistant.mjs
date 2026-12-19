// Unit tests for src/lib/ai-assistant.js (structured response contract).
// Run with: node scripts/test-ai-assistant.mjs
import {
  DEFAULT_SAFETY_DISCLAIMER,
  DEPARTMENTS,
  RETRYABLE_RESPONSE_REASONS,
  buildAssistantResponseSchema,
  departmentFor,
  describeGeminiError,
  parseAssistantResponse,
  redactLogText,
  redactSecrets,
} from "../src/lib/ai-assistant.js";

let passed = 0;
let failed = 0;

function check(label, condition, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${label}`);
  } else {
    failed += 1;
    console.log(`  FAIL  ${label}${detail ? ` -> ${detail}` : ""}`);
  }
}

// ---------------------------------------------------------------------------
console.log("\n1. Valid JSON from the live Gemini API (symptom question)");
const liveSymptom =
  '{"guidance":"Experiencing frequent headaches and dizziness for two weeks can stem from various causes, including inner ear issues, tension, migraines, blood pressure fluctuations, or other underlying conditions. A primary care physician or general practitioner is typically the best starting point for a comprehensive evaluation, and they can refer you to a specialist like a neurologist if indicated. If you develop sudden severe symptoms, weakness, numbness, difficulty speaking, vision changes, or confusion, please seek emergency medical attention immediately. You can browse HealthFind\'s doctor directory to locate qualified practitioners in your area.","departments":["General Medicine","Neurology"],"specialists":["General Practitioner","Neurologist"],"safetyDisclaimer":"This information is for educational purposes and is not a substitute for professional medical advice, diagnosis, or treatment.","emergencyWarning":false}';
const live = parseAssistantResponse(liveSymptom, "STOP");
check("parses successfully", live.ok === true, JSON.stringify(live));
check("guidance is a non-empty string", typeof live.payload?.guidance === "string" && live.payload.guidance.length > 0);
check("departments validated to known departments", JSON.stringify(live.payload?.departments) === JSON.stringify(["General Medicine", "Neurology"]));
check("specialists preserved", JSON.stringify(live.payload?.specialists) === JSON.stringify(["General Practitioner", "Neurologist"]));
check("emergency flag is false", live.payload?.emergencyWarning === false);
check("safety disclaimer kept", live.payload?.safetyDisclaimer?.startsWith("This information is for educational"));

// ---------------------------------------------------------------------------
console.log("\n2. The exact failure from the bug report (truncated JSON, MAX_TOKENS)");
const truncated =
  '{"guidance":"To prepare for your appointment, write down a detailed list of your symptoms, including when they started and what makes them better or worse. Bring an up-to-date list of all current medications, vitamins, and supplements, as well as relevant medical records or family health history. Prepare a prioritized list of questions to ask your doctor, and bring your identification and insurance information. You can explore HealthFind\'s doctor directory to locate suitable primary care providers.","departments":["General Medicine"],"specialists":["Primary Care Physician","General Practitioner"],"safetyDisclaimer":"This information is for educational';
const truncatedResult = parseAssistantResponse(truncated, "MAX_TOKENS");
check("rejected as truncated", truncatedResult.ok === false && truncatedResult.reason === "truncated", JSON.stringify(truncatedResult));
check("classified as invalid (not incomplete)", truncatedResult.kind === "invalid");
check("classified retryable", RETRYABLE_RESPONSE_REASONS.has(truncatedResult.reason));
check("reports text length", truncatedResult.textLength === truncated.length);

// Same truncated text but no finish reason (pre-fix code path).
const truncatedNoReason = parseAssistantResponse(truncated, undefined);
check("truncated text without finish reason still rejected", truncatedNoReason.ok === false && truncatedNoReason.reason === "invalid-json");
check("parse detail carries no model output", !truncatedNoReason.detail?.includes("prepare for your appointment"), truncatedNoReason.detail);
check("parse detail keeps the position", /position \d+/.test(truncatedNoReason.detail || ""), truncatedNoReason.detail);

// ---------------------------------------------------------------------------
console.log("\n3. Empty / missing responses");
check("empty string rejected", parseAssistantResponse("", "STOP").reason === "empty");
check("whitespace rejected", parseAssistantResponse("   \n ", "STOP").reason === "empty");
check("undefined text rejected", parseAssistantResponse(undefined, undefined).reason === "empty");
check("empty is not retryable", !RETRYABLE_RESPONSE_REASONS.has("empty"));

// ---------------------------------------------------------------------------
console.log("\n4. Markdown fences are never parsed blindly");
const fencedOk = '```json\n{"guidance":"General guidance.","departments":[],"specialists":[],"safetyDisclaimer":"General information only.","emergencyWarning":false}\n```';
const fencedResult = parseAssistantResponse(fencedOk, "STOP");
check("complete fence block unwrapped and validated", fencedResult.ok === true, JSON.stringify(fencedResult));
check("unclosed fence rejected", parseAssistantResponse('```json\n{"guidance":"cut off', "STOP").reason === "markdown-fenced");
check("fence with trailing junk rejected", parseAssistantResponse('```json\n{"guidance":"x"}\n```\nextra', "STOP").reason === "markdown-fenced");
check("fence without JSON inside rejected as invalid-json", parseAssistantResponse("```\nsome prose\n```", "STOP").reason === "invalid-json");
check("markdown-fenced is retryable", RETRYABLE_RESPONSE_REASONS.has("markdown-fenced"));

// ---------------------------------------------------------------------------
console.log("\n5. Malformed and incomplete payloads");
check("non-object JSON rejected", parseAssistantResponse('"just a string"', "STOP").reason === "not-an-object");
check("array JSON rejected", parseAssistantResponse('[1,2,3]', "STOP").reason === "not-an-object");
check("missing guidance rejected", parseAssistantResponse('{"departments":[],"specialists":[],"safetyDisclaimer":"x","emergencyWarning":false}', "STOP").reason === "missing-guidance");
check("blank guidance rejected", parseAssistantResponse('{"guidance":"   ","departments":[],"specialists":[],"safetyDisclaimer":"x","emergencyWarning":false}', "STOP").reason === "missing-guidance");
check("missing departments rejected", parseAssistantResponse('{"guidance":"Hello there.","specialists":[],"safetyDisclaimer":"x","emergencyWarning":false}', "STOP").reason === "missing-departments");
check("missing departments is 'incomplete' kind", parseAssistantResponse('{"guidance":"Hello there.","specialists":[],"safetyDisclaimer":"x","emergencyWarning":false}', "STOP").kind === "incomplete");
check("broken JSON rejected", parseAssistantResponse('{"guidance": "unterminated', "STOP").reason === "invalid-json");
check("invalid-json is retryable", RETRYABLE_RESPONSE_REASONS.has("invalid-json"));

// ---------------------------------------------------------------------------
console.log("\n6. Defensive field handling");
const longSpecialist = "Neurologist with a very long name that should be capped ".repeat(20);
const oddPayload = JSON.stringify({
  guidance: "  Trimmed guidance.  ",
  departments: ["cardiology", "NotADepartment", "Neurology", "Cardiology"],
  specialists: ["Cardiologist", 42, "  ", longSpecialist],
  emergencyWarning: "yes",
});
const odd = parseAssistantResponse(oddPayload, "STOP");
check("accepts payload", odd.ok === true, JSON.stringify(odd));
check("guidance trimmed", odd.payload?.guidance === "Trimmed guidance.");
check("unknown + duplicate departments dropped, casing normalized", JSON.stringify(odd.payload?.departments) === JSON.stringify(["Cardiology", "Neurology"]));
check("non-string and blank specialists dropped", JSON.stringify(odd.payload?.specialists?.[0]) === JSON.stringify("Cardiologist") && (odd.payload?.specialists?.length ?? 0) === 2);
check("specialist entries capped in length", (odd.payload?.specialists?.[1]?.length ?? 0) <= 120);
check("non-boolean emergency flag is not treated as emergency", odd.payload?.emergencyWarning === false);
check("missing disclaimer falls back to the server disclaimer", parseAssistantResponse('{"guidance":"Hi.","departments":[]}', "STOP").payload?.safetyDisclaimer === DEFAULT_SAFETY_DISCLAIMER);

const emergency = parseAssistantResponse(
  '{"guidance":"Call emergency services now.","departments":[],"specialists":[],"safetyDisclaimer":"General information only.","emergencyWarning":true}',
  "STOP"
);
check("emergencyWarning true is surfaced", emergency.payload?.emergencyWarning === true);

// ---------------------------------------------------------------------------
console.log("\n7. Schema and department helpers");
const schema = buildAssistantResponseSchema();
const expectedProps = ["guidance", "departments", "specialists", "safetyDisclaimer", "emergencyWarning"];
check("schema declares all response fields", expectedProps.every((key) => key in schema.properties));
check("schema requires all response fields", JSON.stringify(schema.required) === JSON.stringify(expectedProps));
check("schema restricts departments to the allowed list", JSON.stringify(schema.properties.departments.items.enum) === JSON.stringify(DEPARTMENTS));
check("department enum is not empty", DEPARTMENTS.length === 10 && DEPARTMENTS.includes("Cardiology"));
check("departmentFor resolves aliases", departmentFor("cardiologist") === "Cardiology" && departmentFor("General Practitioner") === "General Medicine");
check("departmentFor rejects unknown values", departmentFor("rocket surgery") === undefined);

// ---------------------------------------------------------------------------
console.log("\n8. Log redaction");
const redacted = redactLogText('API key AIzaSyFakeKeyForTesting123456 failed with {"message":"patient says chest pain"}');
check("API keys removed", !redacted.includes("AIzaSyFakeKeyForTesting123456"));
check("quoted model output removed", !redacted.includes("patient says chest pain"));
const mongoRedacted = redactLogText("connect mongodb://admin:supersecret@host:27017/db timed out");
check("mongo credentials removed", !mongoRedacted.includes("supersecret"));
const positionOnly = redactLogText("Unterminated string in JSON at position 295");
check("position-only parse errors kept readable", positionOnly === "Unterminated string in JSON at position 295");
check("redactSecrets keeps normal text readable", redactSecrets("connect timed out after 30000ms") === "connect timed out after 30000ms");

// ---------------------------------------------------------------------------
console.log("\n9. Gemini error logging (useful but secret-free)");
const quotaError = {
  status: 429,
  message: JSON.stringify({
    error: {
      code: 429,
      message: "Quota exceeded for quota metric 'Generate Content API requests'",
      status: "RESOURCE_EXHAUSTED",
      details: [{ reason: "RATE_LIMIT_EXHAUSTED", domain: "generativelanguage.googleapis.com" }],
    },
  }),
};
const described = describeGeminiError(quotaError);
check("extracts the Google status", described.status === "RESOURCE_EXHAUSTED", JSON.stringify(described));
check("extracts the HTTP code", described.code === 429);
check("extracts the machine reason", described.reason === "RATE_LIMIT_EXHAUSTED");
check("keeps the human-readable message", described.message.includes("Quota exceeded"));
check("raw non-JSON messages still readable", describeGeminiError({ status: 400, message: "API key not valid. Please pass a valid API key." }).message.includes("API key not valid"));
const withKey = describeGeminiError({ message: "POST https://example.test/v1?key=AIzaSySecretKeyForTesting123456 failed" });
check("API keys stripped from raw messages", !withKey.message.includes("AIzaSySecretKeyForTesting123456"));
check("missing error details handled", describeGeminiError(undefined).status === null);

// ---------------------------------------------------------------------------
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
