import Link from "next/link";
import { ArrowRight, BatteryCharging, CheckCircle2, Cpu, ShieldCheck, Sun } from "lucide-react";
import { GridWiseLogo } from "@/components/GridWiseLogo";

const FEATURES = [
  {
    icon: Cpu,
    title: "Natural-Language Operational Directives",
    body: "Translate up to three operator notes into strictly validated constraints across six allowlisted directive types.",
  },
  {
    icon: Sun,
    title: "Deterministic HiGHS Linear Optimization",
    body: "Minimize 24-hour campus electricity cost while balancing solar generation, dynamic tariffs, and battery storage.",
  },
  {
    icon: CheckCircle2,
    title: "Independent Schedule Verification",
    body: "Every dispatch schedule is replayed hour-by-hour to verify energy conservation, battery bounds, and end-of-day neutrality.",
  },
  {
    icon: ShieldCheck,
    title: "Security-First Boundaries",
    body: "Prompt-injection guardrails, strict Pydantic validation, role-based access, and zero direct hardware actuation.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#111B24] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <GridWiseLogo />
          <div className="flex items-center gap-4">
            <Link href="/overview" className="text-sm text-slate-300 hover:text-white">
              Dashboard
            </Link>
            <Link
              href="/optimize"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#149E9A] hover:bg-[#0F8581] text-sm font-medium text-white transition-colors"
            >
              Launch Workspace <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-6 py-20 lg:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#149E9A]/40 bg-[#149E9A]/10 text-[#DCEFE8] text-xs font-medium mb-6">
              <BatteryCharging className="w-3.5 h-3.5 text-[#149E9A]" />
              Campus Energy Decision-Support Platform
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
              Intelligent Energy.{" "}
              <span className="text-[#149E9A]">Optimized Every Hour.</span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              GridWise combines natural-language operational instructions with deterministic HiGHS
              linear programming and independent physical verification to plan 24-hour campus
              electricity dispatch.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/optimize"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#149E9A] hover:bg-[#0F8581] font-medium text-white transition-colors"
              >
                New Optimization <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/overview"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-700 hover:bg-slate-800/60 font-medium text-slate-200 transition-colors"
              >
                Open Overview
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#172126] p-6 sm:p-8 shadow-2xl">
            <p className="text-xs uppercase tracking-wider text-slate-400 mb-4">
              Verified Optimization Pipeline
            </p>
            <ol className="space-y-4 text-sm">
              {[
                "24-Hour Demand, Solar & Tariff Profile",
                "Up to 3 Natural-Language Operator Directives",
                "Guardrailed Structured Directive Compilation",
                "HiGHS Linear Programming Dispatch Solver",
                "Independent 24-Hour Physical Replay & Audit",
              ].map((step, i) => (
                <li
                  key={step}
                  className="flex items-center gap-3 p-3 rounded-lg bg-[#111B24] border border-slate-800"
                >
                  <span className="w-6 h-6 rounded-full bg-[#149E9A]/20 text-[#149E9A] font-display font-semibold text-xs flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span className="text-slate-200">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t border-slate-800/80 bg-[#172126]/50">
          <div className="max-w-7xl mx-auto px-6 py-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-xl border border-slate-800 bg-[#172126] p-5"
              >
                <Icon className="w-5 h-5 text-[#149E9A] mb-3" />
                <h2 className="font-display text-base font-semibold mb-2">{title}</h2>
                <p className="text-sm text-slate-400 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        GridWise — Decision-Support Energy Optimization Platform. Does not directly actuate physical electrical equipment.
      </footer>
    </div>
  );
}
