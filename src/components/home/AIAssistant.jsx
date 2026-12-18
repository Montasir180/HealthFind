"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import {
  Bot,
  Sparkles,
  ArrowUpRight,
  Send,
  HeartPulse,
  Brain,
  Stethoscope,
  ShieldCheck,
  MessageCircle,
  Activity,
  CheckCircle2,
  Plus,
} from "lucide-react";

export default function AIAssistant() {
  return (
    <section className="relative mx-auto max-w-[1440px] overflow-hidden px-5 py-24 md:px-10 lg:px-16">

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
              href="/ai-assistant"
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
                        Assistant Preview
                      </span>
                    </div>
                  </div>

                </div>

                <Sparkles size={22} className="text-blue-100" />

              </div>

              {/* Chat Body */}
              <div className="space-y-6 bg-[#F8FAFC] p-5 sm:p-7">

                {/* AI Welcome */}
                <div className="flex items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#2563EB]">
                    <Bot size={19} />
                  </div>

                  <div className="max-w-[85%] rounded-2xl rounded-tl-none border border-slate-100 bg-white p-4 shadow-sm">
                    <p className="text-xs leading-6 text-slate-600">
                      Hello! I&apos;m your HealthFind AI Assistant.
                      How can I help you today?
                    </p>
                  </div>

                </div>

                {/* User Message */}
                <div className="flex justify-end">

                  <div className="max-w-[85%] rounded-2xl rounded-tr-none bg-[#123EAD] p-4 shadow-sm">
                    <p className="text-xs leading-6 text-white">
                      I&apos;ve been experiencing frequent headaches.
                      Which specialist should I consult?
                    </p>
                  </div>

                </div>

                {/* AI Response */}
                <div className="flex items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#2563EB]">
                    <Bot size={19} />
                  </div>

                  <div className="flex-1 rounded-2xl rounded-tl-none border border-slate-100 bg-white p-4 shadow-sm">

                    <p className="text-xs leading-6 text-slate-600">
                      Frequent headaches can have different causes.
                      A neurologist may be an appropriate specialist
                      to discuss your symptoms with.
                    </p>

                    <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3">

                      <div className="flex items-center gap-2">
                        <Brain
                          size={18}
                          className="text-[#2563EB]"
                        />

                        <span className="text-xs font-bold text-[#123EAD]">
                          Suggested Department
                        </span>
                      </div>

                      <p className="mt-2 text-sm font-bold text-[#102A56]">
                        Neurology
                      </p>

                      <Link
                        href="/doctors?department=Neurology"
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#2563EB] hover:underline"
                      >
                        Explore Specialists
                        <ArrowUpRight size={13} />
                      </Link>

                    </div>

                    <p className="mt-3 text-[10px] leading-5 text-slate-400">
                      This is general information, not a diagnosis.
                      Seek urgent medical care for a sudden, severe
                      headache or other concerning symptoms.
                    </p>

                  </div>

                </div>

                {/* Suggested Questions */}
                <div>
                  <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Suggested Questions
                  </p>

                  <div className="flex flex-wrap gap-2">

                    {[
                      "Find a cardiologist",
                      "Explore specialists",
                      "Book an appointment",
                    ].map((question) => (
                      <Link
                        href="/ai-assistant"
                        key={question}
                        className="rounded-full border border-blue-100 bg-white px-3 py-2 text-[10px] font-medium text-[#2563EB] transition hover:bg-blue-50"
                      >
                        {question}
                      </Link>
                    ))}

                  </div>
                </div>

              </div>

              {/* Chat Input Preview */}
              <div className="border-t border-slate-100 bg-white p-5">

                <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-3">

                  <Plus size={18} className="text-slate-400" />

                  <span className="flex-1 text-xs text-slate-400">
                    Ask your health question...
                  </span>

                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#123EAD] text-white">
                    <Send size={16} />
                  </div>

                </div>

                <p className="mt-3 text-center text-[9px] text-slate-400">
                  AI responses may be inaccurate. Always consult a
                  qualified healthcare professional.
                </p>

              </div>

            </div>

          </motion.div>

        </div>

      </div>

    </section>
  );
}