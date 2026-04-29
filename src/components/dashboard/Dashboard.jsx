import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.jsx';
import { StatCard } from '../layout/UI.jsx';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

function ActivityFeed({ logs }) {
  const actionColor = { INSERT: { bg: '#EDFBF1', color: '#1A7F45', icon: '+' }, UPDATE: { bg: '#EBF3FD', color: '#1A5FAB', icon: '✎' }, DELETE: { bg: '#FEF0EE', color: '#C0392B', icon: '×' } };
  return (
    <div style={{ background: '#fff', border: '1px solid #E2D9EB', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 4px rgba(92,45,110,0.05)' }}>
      <div style={{ color: '#5C2D6E', fontWeight: '700', marginBottom: '16px', fontSize: '14px' }}>Recent Activity</div>
      {logs.length === 0 && <div style={{ color: '#A896B8', fontSize: '13px' }}>No activity yet</div>}
      {logs.map((l, i) => {
        const ac = actionColor[l.action] || actionColor.UPDATE;
        return (
          <div key={l.id || i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', paddingBottom: '12px', marginBottom: '12px', borderBottom: '1px solid #F0ECF5' }}>
            <div style={{ width: '28px', height: '28px', background: ac.bg, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: ac.color, fontSize: '13px', fontWeight: '700' }}>
              {ac.icon}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: '#2D1535', fontSize: '13px' }}>{l.action} on <span style={{ color: '#9B2FA0', fontWeight: '600' }}>{l.entity}</span></div>
              <div style={{ color: '#A896B8', fontSize: '11px', marginTop: '2px' }}>{new Date(l.timestamp).toLocaleString()}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: '#fff', border: '1px solid #E2D9EB', borderRadius: '10px', padding: '10px 14px', boxShadow: '0 4px 16px rgba(92,45,110,0.1)', fontSize: '12px' }}>
        <div style={{ color: '#7A6885', marginBottom: '2px' }}>{label}</div>
        <div style={{ color: '#5C2D6E', fontWeight: '700' }}>{payload[0].value} projects</div>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [stats, setStats] = useState({ projects: 0, atRisk: 0, overdueCount: 0, overdueTotal: 0, pipeline: 0 });
  const [logs, setLogs] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fmt = n => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n);

  useEffect(() => {
    async function load() {
      const [projRes, finRes, pipeRes, logRes] = await Promise.all([
        supabase.from('client_projects').select('id, status, health, created_at'),
        supabase.from('finance').select('id, type, amount, status, due_date'),
        supabase.from('pipeline').select('id, expected_value, probability'),
        supabase.from('activity_logs').select('*').order('timestamp', { ascending: false }).limit(10),
      ]);
      const projects = projRes.data || [];
      const finances = finRes.data || [];
      const pipes = pipeRes.data || [];
      const today = new Date().toISOString().split('T')[0];
      const overdue = finances.filter(f => f.type === 'receivable' && f.status !== 'paid' && f.due_date < today);
      setStats({
        projects: projects.filter(p => p.status !== 'completed').length,
        atRisk: projects.filter(p => p.health === 'at_risk').length,
        overdueCount: overdue.length,
        overdueTotal: overdue.reduce((s, f) => s + Number(f.amount), 0),
        pipeline: pipes.reduce((s, p) => s + Number(p.expected_value) * (Number(p.probability) / 100), 0),
      });
      setLogs(logRes.data || []);
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const now = new Date();
      setChartData(Array.from({ length: 6 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        return { month: months[d.getMonth()], count: projects.filter(p => p.created_at?.startsWith(key)).length };
      }));
      setLoading(false);
    }
    load();
    const sub = supabase.channel('dashboard-logs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activity_logs' }, payload => {
        setLogs(prev => [payload.new, ...prev].slice(0, 10));
      }).subscribe();
    return () => supabase.removeChannel(sub);
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
      <div style={{ color: '#A896B8', fontSize: '14px' }}>Loading dashboard…</div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ color: '#5C2D6E', fontSize: '22px', fontWeight: '700', margin: '0 0 4px' }}>Agency Overview</h2>
        <p style={{ color: '#A896B8', fontSize: '13px', margin: 0 }}>{new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatCard label="Active Projects"    value={stats.projects}          icon="◈" accent />
        <StatCard label="Projects At Risk"   value={stats.atRisk}            sub="Needs attention" icon="⚠" />
        <StatCard label="Overdue Invoices"   value={stats.overdueCount}      sub={fmt(stats.overdueTotal)} icon="◎" />
        <StatCard label="Weighted Pipeline"  value={fmt(stats.pipeline)}     sub="Probability-adjusted" icon="◑" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '16px' }}>
        <div style={{ background: '#fff', border: '1px solid #E2D9EB', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 4px rgba(92,45,110,0.05)' }}>
          <div style={{ color: '#5C2D6E', fontWeight: '700', marginBottom: '16px', fontSize: '14px' }}>Project Activity (6 months)</div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="purple" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9B2FA0" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#9B2FA0" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: '#A896B8', fontSize: 11, fontFamily: 'Poppins' }} axisLine={false} tickLine={false} />
              <YAxis hide allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" stroke="#9B2FA0" strokeWidth={2} fill="url(#purple)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <ActivityFeed logs={logs} />
      </div>
    </div>
  );
}
