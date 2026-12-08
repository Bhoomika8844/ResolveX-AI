
import {
  ArrowRight,
  ArrowUpRight,
  Headset,
  BrainCircuit,
  MessageSquareText,
  ShieldCheck,
  Workflow,
  Sparkles,
  CheckCircle2,
  Menu,
  X,
  Bot,
  Network,
  Zap,
} from "lucide-react";
import { useState } from "react";

const services = [
  {
    number: "01",
    icon: BrainCircuit,
    title: "Intelligent Ticket Classification",
    description:
      "Automatically understand customer requests, identify intent and prioritize important conversations.",
  },
  {
    number: "02",
    icon: Network,
    title: "Knowledge Intelligence",
    description:
      "Retrieve relevant information from company knowledge bases to deliver accurate, grounded answers.",
  },
  {
    number: "03",
    icon: MessageSquareText,
    title: "Automated Response Generation",
    description:
      "Generate contextual customer responses with AI while maintaining consistency and quality.",
  },
  {
    number: "04",
    icon: ShieldCheck,
    title: "Human-in-the-Loop Escalation",
    description:
      "Recognize complex situations and route sensitive conversations to the right human expert.",
  },
];

const workflow = [
  ["01", "Understand", "AI analyses incoming customer conversations and identifies their intent."],
  ["02", "Investigate", "Knowledge retrieval agents find relevant policies and supporting information."],
  ["03", "Resolve", "Response agents prepare relevant answers based on verified information."],
  ["04", "Evaluate", "Quality agents review responses and escalate cases when human attention is needed."],
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const goTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-white text-[#123C38]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-5 lg:px-16">
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#073D38] text-xl text-[#B9F0D7]">
              ✳
            </div>
            <span className="text-2xl font-bold tracking-tight text-[#073D38]">
              ResolveX<span className="text-[#168B80]">.</span>
            </span>
          </a>

          <nav className="hidden items-center gap-9 text-sm font-medium text-gray-600 lg:flex">
            <button onClick={() => goTo("home")} className="hover:text-[#168B80]">Home</button>
            <button onClick={() => goTo("about")} className="hover:text-[#168B80]">About</button>
            <button onClick={() => goTo("platform")} className="hover:text-[#168B80]">Platform</button>
            <button onClick={() => goTo("solutions")} className="hover:text-[#168B80]">Solutions</button>
            <button onClick={() => goTo("workflow")} className="hover:text-[#168B80]">How it works</button>
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <a href="/login" className="text-sm font-semibold text-[#123C38] hover:text-[#168B80]">
              Sign in
            </a>
            <a href="/login" className="rounded-full bg-[#087C72] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#065E56]">
              Get started <ArrowUpRight className="ml-2 inline" size={16} />
            </a>
          </div>

          <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden">
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <div className="flex flex-col gap-5 border-t border-gray-100 bg-white px-6 py-6 lg:hidden">
            {["home", "about", "platform", "solutions", "workflow"].map((item) => (
              <button key={item} onClick={() => goTo(item)} className="text-left capitalize">
                {item === "workflow" ? "How it works" : item}
              </button>
            ))}
            <a href="/login" className="font-semibold text-[#087C72]">Sign in / Get started</a>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section id="home" className="mx-auto max-w-[1440px] px-5 pt-5 lg:px-8">
          <div className="relative overflow-hidden rounded-[28px] bg-[#073D38]">
            <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-[#168B80]/20 blur-3xl" />
            <div className="relative grid min-h-[590px] items-center lg:grid-cols-2">
              <div className="px-8 py-16 sm:px-14 lg:py-24 lg:pl-24">
                <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#7BC6B3]/40 px-4 py-2 text-xs font-semibold tracking-[0.16em] text-[#B9F0D7]">
                  <Sparkles size={15} /> THE FUTURE OF CUSTOMER SUPPORT
                </div>

                <h1 className="max-w-[650px] text-5xl font-bold leading-[1.12] tracking-tight text-white sm:text-6xl xl:text-7xl">
                  Every conversation deserves a{" "}
                  <span className="text-[#9BE4C5]">smarter resolution.</span>
                </h1>

                <p className="mt-7 max-w-lg text-base leading-8 text-[#C0D9D3] sm:text-lg">
                  Transform customer support with intelligent AI agents that
                  understand requests, find answers and help resolve issues.
                </p>

                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <a href="/login" className="rounded-full bg-[#B9EBD3] px-7 py-4 font-semibold text-[#073D38] transition hover:bg-white">
                    Explore the platform <ArrowRight className="ml-2 inline" size={18} />
                  </a>
                  <button onClick={() => goTo("workflow")} className="flex items-center gap-2 px-4 py-3 font-medium text-white hover:text-[#B9EBD3]">
                    Discover how it works <ArrowUpRight size={18} />
                  </button>
                </div>

                <div className="mt-12 flex flex-wrap gap-7 text-sm text-[#C0D9D3]">
                  <span className="flex items-center gap-2"><CheckCircle2 size={17} /> Intelligent workflows</span>
                  <span className="flex items-center gap-2"><CheckCircle2 size={17} /> Human oversight</span>
                </div>
              </div>

              <div className="relative flex min-h-[420px] items-center justify-center p-6 lg:min-h-full lg:p-10">
                <img
                  src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1100&q=85"
                  alt="Professional team collaborating in a modern workplace"
                  className="h-[420px] w-full rounded-[24px] object-cover lg:h-[510px]"
                />
                <div className="absolute bottom-12 left-2 rounded-2xl border border-white/30 bg-white/95 p-5 shadow-2xl sm:left-0 lg:bottom-20">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#E1F3E9] p-3 text-[#087C72]"><Bot size={25} /></div>
                    <div>
                      <p className="text-sm font-bold text-[#123C38]">AI agent network</p>
                      <p className="text-xs text-gray-500">Intelligence working together</p>
                    </div>
                    <span className="ml-2 h-2.5 w-2.5 rounded-full bg-green-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Introduction */}
        <section id="about" className="mx-auto grid max-w-[1250px] gap-12 px-7 py-24 lg:grid-cols-2 lg:items-center lg:py-32">
          <div>
            <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#087C72]">ABOUT RESOLVEX AI</p>
            <h2 className="text-4xl font-bold leading-tight text-[#073D38] sm:text-5xl">
              Beyond automation. Towards intelligent resolution.
            </h2>
          </div>
          <div>
            <p className="text-lg leading-9 text-gray-600">
              Customer support should be more than answering questions.
              ResolveX AI brings specialized AI agents together to understand
              customer needs, retrieve useful knowledge and coordinate
              resolutions while keeping people in control.
            </p>
            <button onClick={() => goTo("platform")} className="mt-7 font-bold text-[#087C72] hover:text-[#073D38]">
              Discover our platform <ArrowRight className="ml-2 inline" size={18} />
            </button>
          </div>
        </section>

        {/* Services */}
        <section id="platform" className="bg-[#E7F3E8] px-6 py-24 lg:px-16 lg:py-28">
          <div className="mx-auto max-w-[1300px]">
            <div className="mx-auto mb-16 max-w-3xl text-center">
              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#087C72]">OUR INTELLIGENT PLATFORM</p>
              <h2 className="text-4xl font-bold leading-tight text-[#073D38] sm:text-5xl">
                A smarter way to manage every customer interaction.
              </h2>
              <p className="mt-5 leading-8 text-gray-600">
                Specialized capabilities work together to make customer support
                more responsive, consistent and intelligent.
              </p>
            </div>

            <div id="solutions" className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <article key={service.number} className="group relative rounded-[22px] border border-[#B9D9CC] bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
                    <div className="mb-12 flex items-center justify-between">
                      <div className="rounded-2xl bg-[#E5F3E9] p-4 text-[#087C72]">
                        <Icon size={29} />
                      </div>
                      <span className="text-sm font-semibold text-[#78A99A]">{service.number}</span>
                    </div>
                    <h3 className="text-xl font-bold leading-snug text-[#073D38]">{service.title}</h3>
                    <p className="mt-4 text-sm leading-7 text-gray-500">{service.description}</p>
                    <div className="mt-7 flex items-center gap-2 text-sm font-bold text-[#087C72]">
                      Learn more <ArrowUpRight size={17} className="transition group-hover:translate-x-1" />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mx-5 my-6 overflow-hidden rounded-[28px] bg-[#073D38] px-8 py-20 text-white lg:mx-8 lg:px-20">
          <div className="mx-auto max-w-[1250px]">
            <div className="mb-12 max-w-2xl">
              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#9BE4C5]">THE RESOLVEX APPROACH</p>
              <h2 className="text-4xl font-bold leading-tight sm:text-5xl">Designed for support teams that think ahead.</h2>
            </div>
            <div className="grid gap-10 border-t border-white/20 pt-10 sm:grid-cols-3">
              {[
                ["01", "Specialized AI agents", "Each agent focuses on a specific responsibility."],
                ["02", "Connected intelligence", "Agents coordinate through structured workflows."],
                ["03", "Human oversight", "Important decisions can remain under human control."],
              ].map(([number, title, description]) => (
                <div key={number}>
                  <p className="mb-5 text-3xl font-bold text-[#9BE4C5]">{number}</p>
                  <h3 className="text-xl font-bold">{title}</h3>
                  <p className="mt-3 leading-7 text-[#C0D9D3]">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section id="workflow" className="bg-[#E7F3E8] px-6 py-24 lg:px-16 lg:py-28">
          <div className="mx-auto max-w-[1250px]">
            <div className="mx-auto mb-16 max-w-3xl text-center">
              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#087C72]">HOW IT WORKS</p>
              <h2 className="text-4xl font-bold leading-tight text-[#073D38] sm:text-5xl">
                From customer request to intelligent resolution.
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {workflow.map(([number, title, description]) => (
                <div key={number} className="rounded-2xl bg-white p-7">
                  <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-full bg-[#073D38] font-bold text-[#B9EBD3]">
                    {number}
                  </div>
                  <h3 className="text-2xl font-bold text-[#073D38]">{title}</h3>
                  <p className="mt-4 leading-7 text-gray-500">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-6 py-24 lg:px-16">
          <div className="mx-auto flex max-w-[1250px] flex-col items-start justify-between gap-8 rounded-[28px] bg-[#DDF0E2] p-9 sm:p-14 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="mb-4 text-sm font-bold tracking-[0.2em] text-[#087C72]">READY TO MOVE FORWARD?</p>
              <h2 className="text-4xl font-bold leading-tight text-[#073D38]">
                Give every customer conversation a smarter direction.
              </h2>
              <p className="mt-4 leading-7 text-gray-600">Explore how intelligent agent workflows can transform your support operations.</p>
            </div>
            <a href="/login" className="shrink-0 rounded-full bg-[#087C72] px-8 py-4 font-semibold text-white transition hover:bg-[#065E56]">
              Enter ResolveX <ArrowRight className="ml-2 inline" size={18} />
            </a>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#052F2C] px-7 py-12 text-white lg:px-16">
        <div className="mx-auto flex max-w-[1300px] flex-col justify-between gap-8 md:flex-row">
          <div>
            <div className="flex items-center gap-3 text-2xl font-bold">
              <span className="text-[#9BE4C5]">✳</span> ResolveX.
            </div>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#B5CDC6]">
              Intelligent customer support, powered by collaborative AI agents.
            </p>
          </div>
          <div className="flex flex-wrap gap-8 text-sm text-[#D1E2DC]">
            <button onClick={() => goTo("about")}>About</button>
            <button onClick={() => goTo("platform")}>Platform</button>
            <button onClick={() => goTo("workflow")}>How it works</button>
            <a href="/login">Sign in</a>
          </div>
        </div>
        <div className="mx-auto mt-12 max-w-[1300px] border-t border-white/15 pt-6 text-xs text-[#9CBAB0]">
          © 2026 ResolveX AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
