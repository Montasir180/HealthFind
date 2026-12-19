"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

import {
  Bot,
  Sparkles,
  ArrowUpRight,
  Send,
  Stethoscope,
  ShieldCheck,
  Activity,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

const REQUEST_TIMEOUT_MS = 190000;

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  async function sendQuestion(value = question) {
    const content = value.trim();
    if (!content || isSending) return;

    const previousMessages =
      messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages;
    const userMessage = { role: "user", content };
    const conversation = [...previousMessages, userMessage];
    const requestMessages = conversation.slice(-12);
    if (requestMessages[0]?.role === "assistant") requestMessages.shift();

    setMessages(conversation);
    setQuestion("");
    setError("");
    setIsSending(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: requestMessages }),
        signal: controller.signal,
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "The AI assistant could not respond. Please try again.");
      }

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: result.reply,
          departments: result.departments || [],
          doctors: result.doctors || [],
          emergency: result.emergency === true,
        },
      ]);
    } catch (requestError) {
      const errorMessage =
        requestError?.name === "AbortError"
          ? "The AI assistant took too long to respond. Please try again."
          : requestError instanceof Error
            ? requestError.message
            : "The AI assistant could not respond. Please try again.";
      setError(errorMessage);
    } finally {
      window.clearTimeout(timeoutId);
      setIsSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendQuestion();
  }

  return (
    <section
      id="ai-assistant"
      className="relative mx-auto max-w-[1440px] scroll-mt-24 overflow-hidden px-5 py-24 md:px-10 lg:px-16"
    >

      {/* Background Decoration */}
      <div className="absolute right-0 top-20 h-80 w-80 rounded-full bg-blue-100/60 blur-[100px]" />

      <div className="relative overflow-hidden rounded-[35px] border border-blue-100 bg-gradient-to-br from-[#EAF3FF] via-[#F5F9FF] to-white p-7 md:p-12 lg:p-16">

        <div className="grid items-center gap-14 lg:grid-cols-2">

          {/* LEFT CONTENT */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >

            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold text-[#2563EB] shadow-sm">
              <Sparkles size={15} />
              INTRODUCING HEALTHFIND AI
            </div>

            {/* Heading */}
            <h2 className="mt-7 text-3xl font-bold leading-tight tracking-tight text-[#102A56] md:text-4xl lg:text-5xl">
              Smarter Healthcare Starts With{" "}
              <span className="text-[#2563EB]">
                A Simple Conversation.
              </span>
            </h2>

            {/* Description */}
            <p className="mt-6 max-w-[490px] text-sm leading-7 text-slate-500 md:text-base">
              Not sure which specialist you need? Describe your
              symptoms to our AI Health Assistant and get initial
              guidance on relevant medical departments and available
              specialists.
            </p>

            {/* Features */}
            <div className="mt-8 space-y-4">

              {[
                "AI-guided initial health information",
                "Suggested medical departments",
                "Discover relevant specialists",
                "Available anytime for general questions",
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-3"
                >
                  <CheckCircle2
                    size={19}
                    className="shrink-0 text-[#2563EB]"
                  />

                  <span className="text-sm font-medium text-slate-600">
                    {feature}
                  </span>
                </div>
              ))}

            </div>

            {/* CTA */}
            <Link
              href="#healthfind-ai-chat"
              className="group mt-10 inline-flex items-center gap-3 rounded-full bg-[#123EAD] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#102A56]"
            >
              Try AI Assistant

              <ArrowUpRight
                size={18}
                className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </Link>

            {/* Safety */}
            <div className="mt-7 flex items-start gap-2 text-xs leading-6 text-slate-400">
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0 text-green-600"
              />

              <p>
                AI guidance is informational only and does not replace
                professional medical advice, diagnosis, or treatment.
              </p>
            </div>

          </motion.div>

          {/* RIGHT CHAT PREVIEW */}
          <motion.div
            id="healthfind-ai-chat"
            initial={{ opacity: 0, x: 30, scale: 0.96 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative mx-auto w-full max-w-[510px]"
          >

            {/* Floating Decoration */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
              }}
              className="absolute -right-3 -top-5 z-20 flex items-center gap-2 rounded-2xl border border-blue-100 bg-white px-4 py-3 shadow-lg sm:-right-7"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <Activity size={20} />
              </div>

              <div>
                <p className="text-xs font-bold text-[#102A56]">
                  AI Powered
                </p>

                <p className="text-[10px] text-slate-400">
                  Health Assistance
                </p>
              </div>
            </motion.div>

            {/* Chat Window */}
            <div className="overflow-hidden rounded-[28px] border border-white bg-white shadow-[0_25px_80px_rgba(37,99,235,0.13)]">

              {/* Chat Header */}
              <div className="flex items-center justify-between bg-gradient-to-r from-[#123EAD] to-[#2563EB] px-6 py-5">

                <div className="flex items-center gap-3">

                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-white">
                    <Bot size={25} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white">
                      HealthFind AI
                    </h3>

                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-400" />

                      <span className="text-[10px] text-blue-100">
                        General health guidance
                      </span>
                    </div>
                  </div>

                </div>

                <Sparkles size={22} className="text-blue-100" />

              </div>

              {/* Chat Body */}
              <div
                aria-live="polite"
                className="max-h-[460px] space-y-5 overflow-y-auto bg-[#F8FAFC] p-5 sm:p-7"
              >
                {messages.length === 0 ? (
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#2563EB]">
                      <Bot size={19} />
                    </div>
                    <div className="max-w-[85%] rounded-2xl rounded-tl-none border border-slate-100 bg-white p-4 shadow-sm">
                      <p className="text-xs leading-6 text-slate-600">
                        Hello! I&apos;m your HealthFind AI Assistant. Share a health question or describe what you&apos;re concerned about, and I&apos;ll offer general guidance.
                      </p>
                    </div>
                  </div>
                ) : (
                  messages.map((message, index) => (
                    <div
                      key={`${message.role}-${index}`}
                      className={message.role === "user" ? "flex justify-end" : "flex items-start gap-3"}
                    >
                      {message.role === "assistant" && (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#2563EB]">
                          <Bot size={19} />
                        </div>
                      )}

                      <div
                        className={
                          message.role === "user"
                            ? "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-none bg-[#123EAD] p-4 text-xs leading-6 text-white shadow-sm"
                            : `min-w-0 flex-1 whitespace-pre-wrap break-words rounded-2xl rounded-tl-none border p-4 text-xs leading-6 shadow-sm ${
                                message.emergency
                                  ? "border-red-200 bg-red-50 text-red-800"
                                  : "border-slate-100 bg-white text-slate-600"
                              }`
                        }
                      >
                        <p>{message.content}</p>

                        {message.role === "assistant" && message.departments.length > 0 && (
                          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
                            <div className="flex items-center gap-2">
                              <Stethoscope size={17} className="text-[#2563EB]" />
                              <span className="text-xs font-bold text-[#123EAD]">
                                Suggested departments
                              </span>
                            </div>

                            <div className="mt-3 space-y-3">
                              {message.departments.map((department) => (
                                <div key={department}>
                                  <Link
                                    href={`/doctors?department=${encodeURIComponent(department)}`}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-[#102A56] hover:text-[#2563EB]"
                                  >
                                    {department}
                                    <ArrowUpRight size={13} />
                                  </Link>

                                  <div className="mt-2 space-y-2">
                                    {message.doctors
                                      .filter((doctor) => doctor.department === department)
                                      .map((doctor) => (
                                        <Link
                                          key={doctor.id}
                                          href={`/doctors/${encodeURIComponent(doctor.id)}`}
                                          className="block rounded-lg border border-blue-100 bg-white px-3 py-2 transition hover:border-blue-300"
                                        >
                                          <span className="block text-xs font-semibold text-slate-700">
                                            {doctor.name}
                                          </span>
                                          <span className="mt-0.5 block text-[10px] text-slate-500">
                                            {[doctor.specialization, doctor.location || doctor.hospital]
                                              .filter(Boolean)
                                              .join(" · ")}
                                          </span>
                                        </Link>
                                      ))}
                                  </div>
                                </div>
                              ))}
                            </div>

                            {message.doctors.length === 0 && (
                              <p className="mt-3 text-[11px] leading-5 text-slate-500">
                                No approved, active specialists matching these departments are available right now.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}

                {isSending && (
                  <div className="flex items-center gap-3 text-xs text-slate-500" role="status">
                    <LoaderCircle size={17} className="animate-spin text-[#2563EB]" />
                    Generating health guidance...
                  </div>
                )}

                {messages.length === 0 && (
                  <div>
                    <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Try asking
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "I have frequent headaches. What kind of doctor should I see?",
                        "Find a cardiologist",
                        "How can I prepare for a doctor visit?",
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          disabled={isSending}
                          onClick={() => sendQuestion(suggestion)}
                          className="rounded-full border border-blue-100 bg-white px-3 py-2 text-left text-[10px] font-medium text-[#2563EB] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} aria-hidden="true" />
              </div>

              {/* Chat Input Preview */}
              <div className="border-t border-slate-100 bg-white p-5">
                {error && (
                  <p role="alert" className="mb-3 text-xs leading-5 text-red-600">
                    {error}
                  </p>
                )}

                <form
                  onSubmit={handleSubmit}
                  className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-2"
                >
                  <input
                    aria-label="Ask a health question"
                    autoComplete="off"
                    maxLength={1200}
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    disabled={isSending}
                    placeholder="Ask your health question..."
                    className="min-w-0 flex-1 bg-transparent py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    disabled={isSending || !question.trim()}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#123EAD] text-white transition hover:bg-[#102A56] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSending ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                  </button>
                </form>

                <p className="mt-3 text-center text-[9px] leading-4 text-slate-400">
                  General information only—not a diagnosis or treatment. For emergencies, contact local emergency services or go to the nearest emergency department.
                </p>
              </div>

            </div>

          </motion.div>

        </div>

      </div>

    </section>
  );
}