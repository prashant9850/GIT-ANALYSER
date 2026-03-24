"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Star, GitFork, Eye, Code, Calendar, Scale, AlertCircle,
  Zap, ArrowLeft, ExternalLink, ChevronRight, Lightbulb,
  Layers, Package, CheckCircle, TrendingUp, Github, Clock
} from "lucide-react";
import { AnalysisResult } from "@/types";
import { FileExplorer } from "@/components/FileExplorer";
import { ScoreRing } from "@/components/ScoreRing";
import { LanguageBar } from "@/components/LanguageBar";
import { formatNumber, formatBytes, timeAgo } from "@/lib/utils";

const COMPLEXITY_CONFIG = {
  Beginner: { color: "#4ade80", bg: "bg-green-500/10 text-green-400 border-green-500/20" },
  Intermediate: { color: "#fbbf24", bg: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  Advanced: { color: "#f87171", bg: "bg-red-500/10 text-red-400 border-red-500/20" },
};

const PRIORITY_CONFIG = {
  High: "bg-red-500/10 text-red-400 border-red-500/20",
  Medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Low: "bg-green-500/10 text-green-400 border-green-500/20",
};

type Tab = "overview" | "analysis" | "files" | "readme";

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("analysis_result");
    if (!stored) { router.push("/"); return; }
    try {
      setData(JSON.parse(stored));
      setMounted(true);
    } catch {
      router.push("/");
    }
  }, [router]);

  if (!data || !mounted) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-t-accent border-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { repo, analysis, fileStructure, readme } = data;
  const cx = COMPLEXITY_CONFIG[analysis.complexity.level];

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <Layers size={14} /> },
    { id: "analysis", label: "AI Analysis", icon: <Zap size={14} /> },
    { id: "files", label: "File Explorer", icon: <Code size={14} /> },
    { id: "readme", label: "README", icon: <Package size={14} /> },
  ];

  return (
    <div className="min-h-screen bg-bg">
      <div className="bg-grid fixed inset-0 opacity-50 pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-accent/4 blur-[100px] rounded-full pointer-events-none" />

      {/* Top bar */}
      <header className="sticky top-0 z-30 glass border-b border-border px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-1.5 text-xs text-muted hover:text-white transition-colors"
            >
              <ArrowLeft size={14} />
              Back
            </button>
            <span className="text-border">|</span>
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded bg-accent/10 border border-accent/20 flex items-center justify-center">
                <Zap size={12} className="text-accent" />
              </div>
              <span className="font-display font-600 text-white text-sm">GitLens AI</span>
            </div>
          </div>
          <a
            href={repo.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-muted hover:text-white transition-colors"
          >
            <Github size={14} />
            <span className="hidden sm:block">{repo.fullName}</span>
            <ExternalLink size={11} />
          </a>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Repo header */}
        <div className="animate-fade-up mb-8">
          <div className="glass rounded-2xl p-6 border border-border">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <img
                  src={repo.owner.avatarUrl}
                  alt={repo.owner.login}
                  className="w-12 h-12 rounded-xl border border-border"
                />
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h1 className="font-display font-700 text-white text-xl">{repo.name}</h1>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${cx.bg}`}>
                      {analysis.complexity.level}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-muted border border-border">
                      {analysis.projectType}
                    </span>
                  </div>
                  <p className="text-muted text-sm mb-3">{repo.description || "No description provided"}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-muted">
                    <span className="flex items-center gap-1"><Star size={12} className="text-amber" />{formatNumber(repo.stars)} stars</span>
                    <span className="flex items-center gap-1"><GitFork size={12} />{formatNumber(repo.forks)} forks</span>
                    <span className="flex items-center gap-1"><Eye size={12} />{formatNumber(repo.watchers)}</span>
                    <span className="flex items-center gap-1"><AlertCircle size={12} />{repo.openIssues} issues</span>
                    <span className="flex items-center gap-1"><Scale size={12} />{repo.license || "No license"}</span>
                    <span className="flex items-center gap-1"><Clock size={12} />Updated {timeAgo(repo.updatedAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-4 shrink-0">
                <ScoreRing score={analysis.codeQuality.score} label="Quality" />
                <ScoreRing score={analysis.complexity.score} label="Complexity" color="#38bdf8" />
              </div>
            </div>
            {/* Languages */}
            {Object.keys(repo.languages).length > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <LanguageBar languages={repo.languages} />
              </div>
            )}
            {/* Topics */}
            {repo.topics.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {repo.topics.map((t) => (
                  <span key={t} className="text-xs px-2.5 py-0.5 rounded-full bg-electric/10 text-electric border border-electric/20 font-mono">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="animate-fade-up delay-100 flex gap-1 mb-6 glass rounded-xl p-1 border border-border w-fit">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-display font-500 transition-all ${
                tab === t.id
                  ? "bg-accent text-bg"
                  : "text-muted hover:text-white"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="animate-fade-up delay-200">
          {tab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Summary */}
              <div className="lg:col-span-2 glass rounded-2xl p-6 border border-border">
                <h2 className="font-display font-600 text-white mb-4 flex items-center gap-2">
                  <Zap size={16} className="text-accent" /> Project Summary
                </h2>
                <p className="text-sm text-muted leading-relaxed whitespace-pre-line">{analysis.summary}</p>
              </div>

              {/* Tech stack */}
              <div className="glass rounded-2xl p-6 border border-border">
                <h2 className="font-display font-600 text-white mb-4 flex items-center gap-2">
                  <Package size={16} className="text-electric" /> Tech Stack
                </h2>
                <div className="flex flex-wrap gap-2">
                  {analysis.techStack.map((tech) => (
                    <span key={tech} className="text-xs px-2.5 py-1 rounded-lg glass-light border border-border text-white/70 font-mono">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Main features */}
              <div className="glass rounded-2xl p-6 border border-border">
                <h2 className="font-display font-600 text-white mb-4 flex items-center gap-2">
                  <CheckCircle size={16} className="text-accent" /> Main Features
                </h2>
                <ul className="space-y-2">
                  {analysis.mainFeatures.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted">
                      <ChevronRight size={14} className="text-accent shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Architecture */}
              <div className="lg:col-span-2 glass rounded-2xl p-6 border border-border">
                <h2 className="font-display font-600 text-white mb-4 flex items-center gap-2">
                  <Layers size={16} className="text-amber" /> Architecture
                </h2>
                <div className="mb-3">
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-amber/10 text-amber border border-amber/20 font-mono">
                    {analysis.architecture.pattern}
                  </span>
                </div>
                <p className="text-sm text-muted leading-relaxed mb-4">{analysis.architecture.description}</p>
                <div className="flex flex-wrap gap-2">
                  {analysis.architecture.components.map((c) => (
                    <span key={c} className="text-xs px-2.5 py-1 rounded-lg glass-light border border-border text-muted">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "analysis" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Complexity */}
              <div className="glass rounded-2xl p-6 border border-border">
                <h2 className="font-display font-600 text-white mb-4 flex items-center gap-2">
                  <TrendingUp size={16} className="text-electric" /> Complexity Analysis
                </h2>
                <div className="flex items-center gap-4 mb-4">
                  <div className={`text-sm px-3 py-1.5 rounded-lg border ${cx.bg} font-display font-600`}>
                    {analysis.complexity.level}
                  </div>
                  <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${(analysis.complexity.score / 10) * 100}%`,
                        backgroundColor: cx.color,
                      }}
                    />
                  </div>
                  <span className="text-sm font-mono text-white">{analysis.complexity.score}/10</span>
                </div>
                <p className="text-sm text-muted leading-relaxed">{analysis.complexity.reasoning}</p>
              </div>

              {/* Code quality */}
              <div className="glass rounded-2xl p-6 border border-border">
                <h2 className="font-display font-600 text-white mb-4 flex items-center gap-2">
                  <CheckCircle size={16} className="text-accent" /> Code Quality
                </h2>
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-1000"
                        style={{ width: `${(analysis.codeQuality.score / 10) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-mono text-white">{analysis.codeQuality.score}/10</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-accent mb-1.5 font-display font-500">Highlights</p>
                    {analysis.codeQuality.highlights.map((h) => (
                      <div key={h} className="flex items-start gap-1.5 text-xs text-muted mb-1">
                        <CheckCircle size={11} className="text-accent mt-0.5 shrink-0" /> {h}
                      </div>
                    ))}
                  </div>
                  <div>
                    <p className="text-xs text-red-400 mb-1.5 font-display font-500">Concerns</p>
                    {analysis.codeQuality.concerns.map((c) => (
                      <div key={c} className="flex items-start gap-1.5 text-xs text-muted mb-1">
                        <AlertCircle size={11} className="text-red-400 mt-0.5 shrink-0" /> {c}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Improvements */}
              <div className="lg:col-span-2 glass rounded-2xl p-6 border border-border">
                <h2 className="font-display font-600 text-white mb-5 flex items-center gap-2">
                  <Lightbulb size={16} className="text-amber" /> Suggested Improvements
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {analysis.suggestedImprovements.map((imp, i) => (
                    <div key={i} className="glass-light rounded-xl p-4 border border-border hover:border-white/10 transition-all">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-display font-500 text-white text-sm">{imp.title}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full border shrink-0 ${PRIORITY_CONFIG[imp.priority]}`}>
                          {imp.priority}
                        </span>
                      </div>
                      <p className="text-xs text-muted leading-relaxed">{imp.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "files" && (
            <div className="glass rounded-2xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <h2 className="font-display font-600 text-white flex items-center gap-2">
                  <Code size={16} className="text-electric" /> File Structure
                </h2>
                <div className="flex items-center gap-3 text-xs text-muted">
                  <span className="flex items-center gap-1"><Code size={11} /> {repo.name}</span>
                  <span>{formatBytes(repo.size)}</span>
                </div>
              </div>
              <div className="p-4 max-h-[600px] overflow-y-auto">
                <FileExplorer nodes={fileStructure} />
              </div>
            </div>
          )}

          {tab === "readme" && (
            <div className="glass rounded-2xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="font-display font-600 text-white flex items-center gap-2">
                  <Package size={16} className="text-accent" /> README.md
                </h2>
              </div>
              <div className="p-6 prose-dark max-h-[700px] overflow-y-auto">
                {readme ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{readme}</ReactMarkdown>
                ) : (
                  <p className="text-muted text-sm">No README found in this repository.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-10 text-center text-xs text-muted/40">
          Analyzed {new Date(data.analyzedAt).toLocaleString()} · Powered by Gemini AI
        </div>
      </main>
    </div>
  );
}
