import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronDown, FileSearch, Fingerprint, GitBranch, Layers3, LoaderCircle, Moon, Play, RotateCcw, Scale, ShieldCheck, Sun, WandSparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Results } from '@/components/regconflict/results';
import { agents, corpus, sampleFeature } from '@/lib/regconflict/corpus';
import { analyze, architect, citationVerifier, conflictDetector, featureAnalyst, mapper, policyWriter, retriever, type Analysis } from '@/lib/regconflict/analysis';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'RegConflict Resolver — Regulatory Analysis Workspace' },
    { name: 'description', content: 'Explore jurisdictional regulatory conflicts with seven deterministic analysis steps and a simplified sample corpus. Private, frontend-only legal-tech workspace.' },
    { property: 'og:title', content: 'RegConflict Resolver — Regulatory Analysis Workspace' },
    { property: 'og:description', content: 'Map sample regulatory obligations, distinguish conflicts from tensions, and review architecture, policy, and exact citations.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }), component: Index,
});
const agentIcons = [Fingerprint, FileSearch, Layers3, Scale, GitBranch, BookOpen, ShieldCheck];
function Index() {
  const [text, setText] = useState(sampleFeature);
  const [dark, setDark] = useState(false);
  const [showCorpus, setShowCorpus] = useState(false);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(-1);
  const [analysis, setAnalysis] = useState<Analysis>(() => analyze(sampleFeature));
  const [isExample, setIsExample] = useState(true);
  const [error, setError] = useState('');
  const runId = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); return () => document.documentElement.classList.remove('dark'); }, [dark]);
  useEffect(() => () => { runId.current += 1; }, []);
  async function runAnalysis() {
    if (!text.trim()) { setError('Describe a feature before running an analysis.'); textareaRef.current?.focus(); return; }
    setError(''); setRunning(true); setStep(0);
    const id = ++runId.current; const source = text.trim();
    const feature = featureAnalyst(source); let sections = retriever(feature);
    let findings: Analysis['findings'] = []; let architecture: Analysis['architecture'] = []; let policies: Analysis['policies'] = []; let verification: Analysis['verification'] = [];
    for (let i = 0; i < agents.length; i++) {
      if (runId.current !== id) return;
      setStep(i);
      if (i === 1) sections = retriever(feature);
      if (i === 2) sections = mapper(sections);
      if (i === 3) findings = conflictDetector(feature, sections);
      if (i === 4) architecture = architect(feature, sections);
      if (i === 5) policies = policyWriter(sections);
      if (i === 6) verification = citationVerifier(sections);
      await new Promise(resolve => setTimeout(resolve, 600));
    }
    if (runId.current !== id) return;
    setAnalysis({ feature, sections, findings, architecture, policies, verification }); setIsExample(false); setStep(7); setRunning(false);
  }
  return <div className="app-shell"><header className="app-header"><div className="header-inner"><a href="/" className="brand"><span className="brand-mark"><Scale size={23} strokeWidth={1.6} /></span><span>RegConflict<span className="brand-light"> Resolver</span></span></a><div className="header-actions"><span className="local-status"><span className="status-dot" /> Local workspace</span><span className="header-divider" /><Button variant="ghost" size="icon" title={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</Button></div></div></header><main className="workspace"><div className="workspace-intro"><div><div className="breadcrumb"><span>Workspace</span><ArrowRight size={12} /><span>Feature analysis</span></div><h1>Regulatory conflict resolver<span className="title-period">.</span></h1><p>One product feature. Multiple jurisdictions. A clearer path forward.</p></div><div className="workspace-seal"><ShieldCheck size={19} /><div><strong>Private by design</strong><span>Runs entirely in your browser</span></div></div></div><div className="sample-banner"><span className="sample-label"><BookOpen size={15} /> SAMPLE CORPUS</span><p>Simplified regulatory excerpts — not official statute text or legal advice.</p><Button variant="ghost" size="sm" onClick={() => setShowCorpus(!showCorpus)} aria-expanded={showCorpus}>{showCorpus ? 'Close corpus' : 'View 12 sections'}{showCorpus ? <X size={14} /> : <ChevronDown size={14} />}</Button></div>{showCorpus && <section className="corpus-panel" aria-label="Sample corpus"><div className="section-topline"><h2>Sample regulatory corpus</h2><span className="mono">12 sections / 7 frameworks</span></div><div className="table-scroll"><table><thead><tr><th>Framework</th><th>Section</th><th>Verbatim sample text</th></tr></thead><tbody>{corpus.map(s => <tr key={`${s.framework}-${s.id}`}><td className="mono">{s.framework}</td><td className="mono whitespace-nowrap">{s.id}</td><td>“{s.text}”</td></tr>)}</tbody></table></div></section>}<section className="input-section"><div className="section-topline"><div className="section-label"><span className="section-index">01</span><h2>Define your feature</h2></div><span className="section-meta">Start with the product, not the regulation</span></div><div className="feature-card"><div className="input-main"><div className="input-label-row"><label htmlFor="feature" className="field-label">Describe the proposed product feature</label><span className="mono input-count">{text.length} characters</span></div><textarea ref={textareaRef} id="feature" className="feature-textarea" value={text} disabled={running} onChange={e => { setText(e.target.value); setError(''); }} placeholder="Describe the data, regions, storage location, access, and retention in your feature…" aria-invalid={Boolean(error)} aria-describedby={error ? 'input-error' : undefined} />{error && <p id="input-error" role="alert" className="input-error">{error}</p>}<div className="input-actions"><div className="sample-actions"><Button variant="outline" disabled={running} onClick={() => { setText(sampleFeature); setError(''); }}><WandSparkles /> Use sample feature</Button><Button variant="ghost" size="icon" title="Clear feature" aria-label="Clear feature" disabled={running || !text} onClick={() => { setText(''); setError(''); textareaRef.current?.focus(); }}><RotateCcw size={15} /></Button></div><Button size="lg" disabled={running} onClick={() => void runAnalysis()}>{running ? <LoaderCircle className="spin" /> : <Play size={15} fill="currentColor" />}{running ? 'Analyzing…' : 'Run analysis'}{!running && <ArrowRight size={15} />}</Button></div></div><aside className="input-aside"><div className="aside-icon"><GitBranch size={21} /></div><h3>Cross-jurisdiction analysis</h3><p>From feature requirements to traceable regulatory obligations.</p><div className="framework-chips"><span>GDPR</span><span>DPDP</span><span>HIPAA</span><span>CCPA</span><span>+ 3 sample frameworks</span></div><div className="aside-foot"><span className="status-dot" /> 7 agents · deterministic rules</div></aside></div></section><section className="pipeline-section" aria-label="Analysis pipeline"><div className="section-topline"><div className="section-label"><span className="section-index">02</span><h2>Analysis pipeline</h2></div><span className={`pipeline-status ${running ? 'active' : ''}`} aria-live="polite">{running ? `${step + 1} of 7 · ${agents[step] ?? 'Starting'}` : step === 7 ? '7 of 7 complete' : 'Ready to run'}{running && <LoaderCircle size={13} className="spin" />}{step === 7 && <Check size={13} />}</span></div><ol className="pipeline">{agents.map((agent, i) => { const Icon = agentIcons[i] ?? ShieldCheck; const status = step > i ? 'done' : running && step === i ? 'running' : 'pending'; return <li key={agent} className={`pipeline-step ${status}`}><div className="pipeline-icon">{status === 'done' ? <Check size={19} /> : status === 'running' ? <LoaderCircle size={19} className="spin" /> : <Icon size={19} strokeWidth={1.6} />}</div><strong>{agent}</strong><span>{status === 'done' ? 'Complete' : status === 'running' ? 'Running' : 'Pending'}</span></li>; })}</ol></section>{running ? <section className="analysis-loading" aria-live="polite"><LoaderCircle size={30} className="spin" /><h2>Reviewing your feature</h2><p>{agents[step]} is processing the sample corpus.</p></section> : <Results key={`${analysis.feature.text}-${isExample}`} analysis={analysis} isExample={isExample} />}<footer className="workspace-footer"><div><Scale size={15} /><span>RegConflict Resolver</span><span className="footer-separator">/</span><span>Sample research workspace</span></div><span>Not legal advice. Review with qualified counsel.</span></footer></main></div>;
}
