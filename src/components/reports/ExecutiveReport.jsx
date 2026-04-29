import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.jsx';
import { PageShell, Btn } from '../layout/UI.jsx';

const fmt = n => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n || 0);

function Section({ num, title, items, color, colorBg }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
        <div style={{ width: '28px', height: '28px', background: colorBg, border: `1px solid ${color}40`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color, fontWeight: '700', fontSize: '12px', flexShrink: 0 }}>{num}</div>
        <h3 style={{ color: '#2D1535', margin: 0, fontSize: '15px', fontWeight: '700' }}>{title}</h3>
      </div>
      {items.length === 0 ? (
        <div style={{ color: '#A896B8', fontSize: '13px', paddingLeft: '40px' }}>No items to report.</div>
      ) : (
        <div style={{ paddingLeft: '40px' }}>
          {items.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '8px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: color, marginTop: '7px', flexShrink: 0 }} />
              <div style={{ color: '#4A3559', fontSize: '14px', lineHeight: '1.6' }}>{item}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExecutiveReport() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const today = new Date().toISOString().split('T')[0];
    const [projRes, finRes, pipeRes, hrRes] = await Promise.all([
      supabase.from('client_projects').select('*'),
      supabase.from('finance').select('*'),
      supabase.from('pipeline').select('*'),
      supabase.from('hr_issues').select('*'),
    ]);

    const projects = projRes.data || [], finances = finRes.data || [], pipes = pipeRes.data || [], issues = hrRes.data || [];

    // Escalations
    const atRisk = projects.filter(p => p.health === 'at_risk');
    const deptMap = atRisk.reduce((m, p) => { m[p.department || 'Unassigned'] = (m[p.department || 'Unassigned'] || 0) + 1; return m; }, {});
    const escalations = Object.entries(deptMap).map(([dept, cnt]) => `${cnt} project${cnt > 1 ? 's' : ''} at risk in ${dept} department`);
    const overdueProj = projects.filter(p => p.deadline && p.deadline < today && p.status !== 'completed');
    if (overdueProj.length) escalations.push(`${overdueProj.length} project${overdueProj.length > 1 ? 's' : ''} past deadline and not completed`);
    if (!escalations.length) escalations.push('No critical escalations — all projects on track');

    // Finance
    const overdueRec = finances.filter(f => f.type === 'receivable' && f.status !== 'paid' && f.due_date < today);
    const overdueTotal = overdueRec.reduce((s, f) => s + Number(f.amount), 0);
    const clientSet = [...new Set(overdueRec.map(f => f.client_vendor))];
    const finHealth = [];
    if (overdueRec.length) finHealth.push(`${fmt(overdueTotal)} overdue from ${clientSet.length} client${clientSet.length > 1 ? 's' : ''}: ${clientSet.slice(0, 3).join(', ')}${clientSet.length > 3 ? ` +${clientSet.length - 3} more` : ''}`);
    const pendingPayable = finances.filter(f => f.type === 'payable' && f.status === 'pending').reduce((s, f) => s + Number(f.amount), 0);
    if (pendingPayable) finHealth.push(`${fmt(pendingPayable)} in pending payables`);
    if (!finHealth.length) finHealth.push('No outstanding financial issues');

    // Pipeline
    const weighted = pipes.reduce((s, p) => s + Number(p.expected_value) * (Number(p.probability) / 100), 0);
    const wonDeals = pipes.filter(p => p.stage === 'won');
    const activeDeals = pipes.filter(p => !['won','lost'].includes(p.stage));
    const pipeHighlights = [`Total weighted pipeline value: ${fmt(weighted)}`, `${activeDeals.length} active deal${activeDeals.length !== 1 ? 's' : ''} in progress`];
    if (wonDeals.length) pipeHighlights.push(`${wonDeals.length} deal${wonDeals.length > 1 ? 's' : ''} closed worth ${fmt(wonDeals.reduce((s, p) => s + Number(p.expected_value), 0))}`);
    const highProb = pipes.filter(p => Number(p.probability) >= 80 && p.stage !== 'won');
    if (highProb.length) pipeHighlights.push(`${highProb.length} high-probability deal${highProb.length > 1 ? 's' : ''} (≥80%) requiring follow-up`);

    // HR
    const openHR = issues.filter(i => i.status !== 'resolved');
    const highHR = openHR.filter(i => i.priority === 'high');
    const hrNotes = [];
    if (highHR.length) hrNotes.push(`${highHR.length} high-priority HR/Admin issue${highHR.length > 1 ? 's' : ''} unresolved`);
    if (openHR.length) hrNotes.push(`${openHR.length} open issue${openHR.length > 1 ? 's' : ''} total across HR, Admin, IT & Ops`);
    if (!openHR.length) hrNotes.push('All HR and admin issues resolved');

    setData({ escalations, finHealth, pipeHighlights, hrNotes, generatedAt: new Date() });
    setLoading(false);
  }

  return (
    <PageShell title="Executive Report" action={
      <Btn variant="outline" onClick={load}>↻ Refresh</Btn>
    }>
      {loading ? (
        <div style={{ color: '#A896B8', fontSize: '14px', padding: '40px 0' }}>Generating report…</div>
      ) : (
        <div style={{ background: '#fff', border: '1px solid #E2D9EB', borderRadius: '20px', padding: '36px', boxShadow: '0 1px 8px rgba(92,45,110,0.08)' }}>
          {/* Header */}
          <div style={{ marginBottom: '32px', paddingBottom: '24px', borderBottom: '2px solid #F0ECF5', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '4px' }}>
                <span style={{ fontWeight: '800', fontSize: '22px', color: '#5C2D6E' }}>casers</span>
                <span style={{ fontWeight: '800', fontSize: '22px', color: '#9B2FA0' }}>group</span>
              </div>
              <div style={{ color: '#2D1535', fontWeight: '700', fontSize: '16px' }}>WEEKLY AGENCY BLUF</div>
              <div style={{ color: '#A896B8', fontSize: '12px', marginTop: '2px' }}>Bottom Line Up Front</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#A896B8', fontSize: '12px' }}>Generated</div>
              <div style={{ color: '#7A6885', fontSize: '12px', fontWeight: '500' }}>
                {data.generatedAt.toLocaleString('en-GB', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>

          <Section num="01" title="Critical Escalations" items={data.escalations} color="#C0392B" colorBg="#FEF0EE" />
          <Section num="02" title="Financial Health" items={data.finHealth} color="#92610A" colorBg="#FEF9EC" />
          <Section num="03" title="Pipeline Highlights" items={data.pipeHighlights} color="#1A7F45" colorBg="#EDFBF1" />
          <Section num="04" title="HR & Admin Notes" items={data.hrNotes} color="#5C2D6E" colorBg="#F3EAF7" />

          <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #F0ECF5', color: '#A896B8', fontSize: '11px', fontStyle: 'italic' }}>
            This report is auto-generated from live Casers Group workspace data. For queries, contact the relevant department head.
          </div>
        </div>
      )}
    </PageShell>
  );
}
