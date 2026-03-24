"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Github, Zap, Search, Shield, BarChart2, ArrowRight, Star, GitFork } from "lucide-react";

const EXAMPLE_REPOS = [
  "https://github.com/vercel/next.js",
  "https://github.com/facebook/react",
  "https://github.com/microsoft/vscode",
];

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) { setError("Please enter a GitHub URL"); return; }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      // Store result and navigate
      sessionStorage.setItem("analysis_result", JSON.stringify(data));
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen bg-bg overflow-hidden">
      {/* Background effects */}
      <div className="bg-grid absolute inset-0 opacity-100" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-accent/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-electric/5 blur-[100px] rounded-full pointer-events-none" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Zap size={16} className="text-accent" />
          </div>
          <span className="font-display font-700 text-white text-lg tracking-tight">GitLens AI</span>
        </div>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-muted hover:text-white transition-colors"
        >
          <Github size={16} />
          <span className="hidden sm:block">GitHub</span>
        </a>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-16 pb-24">
        {/* Badge */}
        <div className="opacity-0 animate-fade-up mb-8 inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-accent/20 text-xs text-accent font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          Powered by Google Gemini AI
        </div>

        {/* Heading */}
        <h1 className="opacity-0 animate-fade-up delay-100 font-display font-800 text-5xl sm:text-6xl lg:text-7xl text-white leading-[1.05] tracking-tight max-w-4xl mb-6">
          Understand any{" "}
          <span className="text-gradient">GitHub repo</span>
          <br />in seconds
        </h1>

        <p className="opacity-0 animate-fade-up delay-200 text-lg text-muted max-w-xl mb-12 leading-relaxed">
          Paste any repository URL and get an instant AI-powered breakdown — architecture, tech stack, complexity, and actionable improvements.
        </p>

        {/* Input form */}
        <form
          onSubmit={handleAnalyze}
          className="opacity-0 animate-fade-up delay-300 w-full max-w-2xl"
        >
          <div className="relative">
            <div className="glass rounded-2xl p-1.5 border border-border hover:border-accent/30 focus-within:border-accent/50 transition-all duration-300 glow-green">
              <div className="flex items-center gap-3">
                <div className="pl-4 text-muted">
                  <Github size={20} />
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => { setUrl(e.target.value); setError(""); }}
                  placeholder="https://github.com/owner/repository"
                  className="flex-1 bg-transparent text-white placeholder:text-muted/60 outline-none py-3 text-sm font-mono"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-5 py-3 bg-accent text-bg font-display font-600 text-sm rounded-xl hover:bg-accent/90 active:scale-95 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-bg/30 border-t-bg rounded-full animate-spin" />
                      Analyzing…
                    </>
                  ) : (
                    <>
                      <Search size={15} />
                      Analyze
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <p className="mt-3 text-red-400 text-sm text-left px-2">{error}</p>
          )}
        </form>

        {/* Example repos */}
        <div className="opacity-0 animate-fade-up delay-400 mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-muted/60">Try:</span>
          {EXAMPLE_REPOS.map((repo) => {
            const name = repo.replace("https://github.com/", "");
            return (
              <button
                key={repo}
                onClick={() => setUrl(repo)}
                className="text-xs px-3 py-1 rounded-full border border-border text-muted hover:text-white hover:border-accent/30 transition-all font-mono"
              >
                {name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
        <div className="opacity-0 animate-fade-up delay-500 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: <BarChart2 size={20} className="text-accent" />,
              title: "Deep Analysis",
              desc: "Architecture patterns, tech stack detection, and complexity scoring",
            },
            {
              icon: <Shield size={20} className="text-electric" />,
              title: "Code Quality",
              desc: "Identify strengths, concerns, and areas for improvement",
            },
            {
              icon: <ArrowRight size={20} className="text-amber" />,
              title: "Actionable Insights",
              desc: "Prioritized suggestions to improve your codebase",
            },
          ].map((f) => (
            <div key={f.title} className="glass rounded-xl p-5 border border-border hover:border-white/10 transition-all group">
              <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <h3 className="font-display font-600 text-white mb-1.5 text-sm">{f.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Loading overlay */}
      {loading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg/90 backdrop-blur-sm">
          <div className="glass rounded-2xl p-8 border border-border text-center max-w-sm w-full mx-6">
            <div className="flex justify-center mb-6">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-2 border-accent/20 animate-ping" />
                <div className="absolute inset-0 rounded-full border-2 border-t-accent border-transparent animate-spin" />
                <div className="absolute inset-2 rounded-full border border-t-electric border-transparent animate-spin" style={{ animationDuration: "1.5s", animationDirection: "reverse" }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Zap size={20} className="text-accent" />
                </div>
              </div>
            </div>
            <h3 className="font-display font-600 text-white mb-2">Analyzing Repository</h3>
            <p className="text-sm text-muted mb-4">Fetching code, reading structure, generating insights…</p>
            <div className="space-y-2">
              {["Fetching repository data", "Reading file structure", "Analyzing with Gemini AI", "Generating insights"].map((step, i) => (
                <div key={step} className="flex items-center gap-2 text-xs text-muted">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent/40 animate-pulse" style={{ animationDelay: `${i * 300}ms` }} />
                  {step}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
