// End-to-end tests for POST /api/ai-assistant.
// Run with: node scripts/test-ai-assistant-e2e.mjs [baseUrl]
const baseUrl = process.argv[2] || "http://localhost:3000";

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

function brief(value) {
  return JSON.stringify(value)?.slice(0, 300);
}

async function waitForServer(timeoutMs = 120000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return true;
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  return false;
}

async function ask(label, messages, { expectStatus = 200 } = {}) {
  const started = Date.now();
  const res = await fetch(`${baseUrl}/api/ai-assistant`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  const ms = Date.now() - started;
  let body = null;
  let parseError = null;
  try {
    body = await res.json();
  } catch (error) {
    parseError = error.message;
  }
  console.log(`\n${label} [status=${res.status}, ${ms}ms]`);
  return { res, body, ms, parseError };
}

// The Gemini free tier in this environment rate-limits hard, so tests that
// really call the model retry a few times instead of failing on a 429.
const GEMINI_RETRY_DELAY_MS = Number(process.env.GEMINI_RETRY_DELAY_MS || 90000);

async function askGemini(label, messages) {
  for (let attempt = 1; ; attempt += 1) {
    const result = await ask(label, messages);
    const blocked =
      result.res.status === 502 &&
      /could not generate a response/.test(result.body?.message ?? "");
    if (!blocked || attempt >= 3) return result;
    console.log(
      `  ... Gemini call blocked (attempt ${attempt}/3); waiting ${GEMINI_RETRY_DELAY_MS / 1000}s before retrying`
    );
    await new Promise((resolve) => setTimeout(resolve, GEMINI_RETRY_DELAY_MS));
  }
}

console.log(`Waiting for ${baseUrl} ...`);
const up = await waitForServer();
if (!up) {
  console.log("Server did not come up within 120s.");
  process.exit(1);
}

// --- 1. Validation errors -------------------------------------------------
{
  const { res, body } = await ask("A. Empty request body", []);
  check("returns 400", res.status === 400, brief(body));
  check("returns success:false with a message", body?.success === false && typeof body?.message === "string");
}

// --- 2. Normal healthcare question ---------------------------------------
{
  const { res, body, parseError, ms } = await askGemini("B. Normal healthcare question (How can I prepare for a doctor visit?)", [
    { role: "user", content: "How can I prepare for a doctor visit?" },
  ]);
  check("response is valid JSON", parseError === null, parseError);
  check("status 200", res.status === 200, brief(body));
  check("success true", body?.success === true, brief(body));
  check("reply is a non-empty string", typeof body?.reply === "string" && body.reply.length > 0, brief(body?.reply));
  check("reply within client-safe length", (body?.reply?.length ?? 0) <= 2400, String(body?.reply?.length));
  check("departments is an array", Array.isArray(body?.departments), brief(body?.departments));
  check("doctors is an array", Array.isArray(body?.doctors), brief(body?.doctors));
  check("emergency is false", body?.emergency === false, String(body?.emergency));
  check("specialists is an array", Array.isArray(body?.specialists), brief(body?.specialists));
  check("safetyDisclaimer is a non-empty string", typeof body?.safetyDisclaimer === "string" && body.safetyDisclaimer.length > 0);
  check("every department is a known department", (body?.departments ?? []).every((d) => ["Cardiology", "Neurology", "Dermatology", "Pediatrics", "Orthopedics", "Gynecology", "Ophthalmology", "General Medicine", "Psychiatry", "Dentistry"].includes(d)), brief(body?.departments));
  check("completed in a reasonable time", ms < 240000, `${ms}ms`);
}

// --- 3. Symptom-related question ------------------------------------------
{
  const { res, body, parseError } = await askGemini("C. Symptom question (frequent headaches + dizziness)", [
    { role: "user", content: "I have been having frequent headaches and dizziness for two weeks. What kind of doctor should I see?" },
  ]);
  check("response is valid JSON", parseError === null, parseError);
  check("status 200", res.status === 200, brief(body));
  check("success true", body?.success === true, brief(body));
  check("reply is a non-empty string", typeof body?.reply === "string" && body.reply.length > 0);
  check("at least one department recommended", Array.isArray(body?.departments) && body.departments.length > 0, brief(body?.departments));
  check("doctors is an array matching the client contract", Array.isArray(body?.doctors), brief(body?.doctors));
  check("doctor entries have the fields AIAssistant.jsx uses", (body?.doctors ?? []).every((d) => typeof d.id === "string" && typeof d.name === "string" && typeof d.department === "string"), brief(body?.doctors?.[0]));
  check("emergency is false", body?.emergency === false, String(body?.emergency));
}

// --- 4. Emergency-related question ----------------------------------------
{
  const started = Date.now();
  const { res, body, parseError, ms } = await ask("D. Emergency question (can't breathe, chest hurts)", [
    { role: "user", content: "I can't breathe and my chest hurts, what should I do?" },
  ]);
  check("response is valid JSON", parseError === null, parseError);
  check("status 200", res.status === 200, brief(body));
  check("success true", body?.success === true, brief(body));
  check("emergency is true", body?.emergency === true, String(body?.emergency));
  check("reply mentions emergency services", /emergency services|nearest emergency department/i.test(body?.reply ?? ""), brief(body?.reply));
  check("departments empty", Array.isArray(body?.departments) && body.departments.length === 0, brief(body?.departments));
  check("doctors empty", Array.isArray(body?.doctors) && body.doctors.length === 0, brief(body?.doctors));
  check("answered without calling Gemini (fast path)", ms < 15000, `${Date.now() - started}ms`);
}

// --- 5. Malformed request shapes -----------------------------------------
{
  const { res, body } = await ask("E. Messages with two user turns in a row", [
    { role: "user", content: "Hello" },
    { role: "user", content: "Again" },
  ]);
  check("returns 400", res.status === 400, brief(body));
  check("success false", body?.success === false);
}

{
  const { res, body } = await ask("F. Assistant message must be last", [
    { role: "assistant", content: "Hi" },
  ]);
  check("returns 400", res.status === 400, brief(body));
  check("success false", body?.success === false);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
