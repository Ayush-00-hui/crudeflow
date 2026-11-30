// ============================================================
// IntelFeed — Real-time geopolitical intelligence alert stream
// ============================================================

import { useState, useEffect } from 'react';
import { Radio, ChevronDown, ChevronUp, FileText, Sparkles, RefreshCw } from 'lucide-react';

import type { Alert, RiskBrief } from '../../types';
import { StatusBadge } from '../ui/StatusBadge';
import { ConfidenceBar } from '../ui/ConfidenceBar';
import { LivePulse } from '../ui/LivePulse';
import { formatRelativeTime } from '../../utils/formatters';
import { MOCK_RISK_BRIEFS } from '../../data/mockAlerts';
import { MOCK_CHOKEPOINTS } from '../../data/mockChokepoints';
import { mlClient } from '../../services/mlClient';
import { useAppStore } from '../../stores/useAppStore';

interface IntelFeedProps {
  alerts: Alert[];
}



function AlertItem({ alert }: { alert: Alert }) {
  const [expanded, setExpanded] = useState(false);
  const flyTo = useAppStore((s) => s.flyTo);

  const handleFocusChokepoint = (e: React.MouseEvent, cpId: string) => {
    e.stopPropagation();
    const cp = MOCK_CHOKEPOINTS.find((c) => c.id === cpId);
    if (cp) flyTo(cp.lat, cp.lon, 1.65);
  };


  return (
    <div
      className={`
        border rounded-lg overflow-hidden transition-all duration-200 cursor-pointer
        ${alert.severity === 'critical'
          ? 'border-red-500/25 bg-red-500/5 hover:bg-red-500/8'
          : alert.severity === 'warning'
          ? 'border-amber-500/20 bg-amber-500/4 hover:bg-amber-500/8'
          : 'border-white/5 bg-white/2 hover:bg-white/5'
        }
      `}
      onClick={() => setExpanded(e => !e)}
    >
      <div className="p-2.5">
        <div className="flex items-start gap-2">
          <div className="shrink-0 mt-0.5">
            <StatusBadge severity={alert.severity} pulse={alert.severity === 'critical'} />

          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">
                {alert.category}
              </span>
              <span className="text-[8px] font-mono text-zinc-600">{formatRelativeTime(alert.timestamp)}</span>
            </div>
            <p className="text-[10px] font-mono font-semibold text-zinc-300 mt-0.5 leading-snug">
              {alert.title}
            </p>
          </div>
          <div className="shrink-0 text-zinc-600">
            {expanded ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="px-2.5 pb-2.5 border-t border-white/5 mt-0 pt-2.5 space-y-2">
          <p className="text-[10px] text-zinc-400 leading-relaxed">{alert.body}</p>
          <ConfidenceBar confidence={alert.confidence} label="AI Confidence" />
          {alert.affectedChokepoints.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[8px] font-mono text-zinc-600">Chokepoints:</span>
              {alert.affectedChokepoints.map(c => (
                <button
                  key={c}
                  onClick={(e) => handleFocusChokepoint(e, c)}
                  title="Focus chokepoint on 3D globe"
                  className="px-1.5 py-0.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded text-[8px] font-mono text-cyan-400 transition-colors"
                >
                  {c.toUpperCase()} ⌖
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RiskBriefItem({ brief }: { brief: RiskBrief }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="border border-cyan-500/20 bg-cyan-500/4 rounded-lg overflow-hidden cursor-pointer hover:bg-cyan-500/8 transition-colors"
      onClick={() => setExpanded(e => !e)}
    >
      <div className="p-2.5">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[8px] font-mono text-cyan-600 uppercase tracking-widest">AI RISK BRIEF</span>
          <span className="text-[8px] font-mono text-zinc-600">{formatRelativeTime(brief.timestamp)}</span>
        </div>
        <div className="flex items-start gap-1.5">
          <FileText size={9} className="text-cyan-500 mt-0.5 shrink-0" />
          <p className="text-[10px] font-mono font-semibold text-cyan-300 leading-snug">{brief.title}</p>
          {expanded ? <ChevronUp size={9} className="text-zinc-600 shrink-0 mt-0.5" /> : <ChevronDown size={9} className="text-zinc-600 shrink-0 mt-0.5" />}
        </div>
      </div>

      {expanded && (
        <div className="px-2.5 pb-2.5 border-t border-white/5 pt-2.5 space-y-2.5">
          <p className="text-[10px] text-zinc-400 leading-relaxed">{brief.executiveSummary}</p>
          <div>
            <div className="text-[8px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Key Risks</div>
            <ul className="space-y-1">
              {brief.keyRisks.map((r, i) => (
                <li key={i} className="text-[9px] text-zinc-400 flex items-start gap-1.5">
                  <span className="text-red-500 mt-0.5">▸</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-amber-400">{brief.priceImpactEstimate}</span>
            <span className="text-[9px] font-mono text-zinc-500">{brief.timeframe}</span>
          </div>
          <ConfidenceBar confidence={brief.confidence} label="Analysis Confidence" />
        </div>
      )}
    </div>
  );
}

export function IntelFeed({ alerts }: IntelFeedProps) {
  const [tab, setTab] = useState<'alerts' | 'briefs'>('alerts');
  const [briefs, setBriefs] = useState<RiskBrief[]>(MOCK_RISK_BRIEFS);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    mlClient
      .getAIBriefs()
      .then((data) => {
        if (data && data.length > 0) {
          setBriefs(data);
        }
      })
      .catch(() => {
        // Retain fallback mock briefs
      });
  }, []);

  const handleSynthesizeBrief = async () => {
    setIsGenerating(true);
    try {
      const newBrief = await mlClient.generateBrief();
      setBriefs((prev) => [newBrief, ...prev.filter((b) => b.id !== newBrief.id)]);
      setTab('briefs');
    } catch (e) {
      console.warn('Brief generation failed:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          <Radio size={12} className="text-cyan-500" />
          <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest">
            Intel Feed
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSynthesizeBrief}
            disabled={isGenerating}
            title="Synthesize AI Geopolitical Risk Brief via Phase 3 ML Engine"
            className="flex items-center gap-1 text-[8px] font-mono text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 px-2 py-0.5 rounded transition-colors disabled:opacity-50"
          >
            {isGenerating ? (
              <RefreshCw size={9} className="animate-spin text-cyan-400" />
            ) : (
              <Sparkles size={9} className="text-cyan-400" />
            )}
            <span>AI BRIEF</span>
          </button>
          <LivePulse color="cyan" label="STREAMING" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 shrink-0">
        {(['alerts', 'briefs'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-[9px] font-mono font-bold uppercase tracking-widest transition-colors ${
              tab === t
                ? 'text-cyan-400 border-b border-cyan-500'
                : 'text-zinc-600 hover:text-zinc-400'
            }`}
          >
            {t === 'alerts' ? `Alerts (${alerts.length})` : `Risk Briefs (${briefs.length})`}
          </button>
        ))}
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        {tab === 'alerts' &&
          alerts.map(a => <AlertItem key={a.id} alert={a} />)
        }
        {tab === 'briefs' &&
          briefs.map(b => <RiskBriefItem key={b.id} brief={b} />)
        }
      </div>
    </div>
  );
}
