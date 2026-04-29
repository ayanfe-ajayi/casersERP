import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { Table, Modal, Field, Input, Select, Btn, PageShell } from '../layout/UI.jsx';
import { logActivity } from '../../lib/activity.jsx';

const EMPTY = { client:'', campaign_name:'', expected_value:'', probability:'50', stage:'lead' };
const fmt = n => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n || 0);

function SummaryCard({ label, value, color }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #E2D9EB', borderRadius: '14px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(92,45,110,0.05)' }}>
      <div style={{ color: '#7A6885', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px' }}>{label}</div>
      <div style={{ color, fontSize: '22px', fontWeight: '700' }}>{value}</div>
    </div>
  );
}

const STAGES = ['lead','pitching','negotiation','won','lost'];

export default function Pipeline() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const canEdit = ['admin','bizdev'].includes(profile?.role);

  useEffect(() => {
    load();
    const ch = supabase.channel('pipeline')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pipeline' }, load)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  async function load() {
    const { data } = await supabase.from('pipeline').select('*').order('created_at', { ascending: false });
    setRows(data || []);
  }

  function openNew() { setForm(EMPTY); setEditing(null); setModal(true); }
  function openEdit(row) { setForm(row); setEditing(row.id); setModal(true); }

  async function save() {
    setSaving(true);
    const payload = { ...form, expected_value: Number(form.expected_value), probability: Number(form.probability), created_by: profile?.id };
    let error, data;
    if (editing) {
      ({ error } = await supabase.from('pipeline').update(payload).eq('id', editing));
      if (!error) await logActivity(profile?.id, 'UPDATE', 'pipeline', editing);
    } else {
      ({ error, data } = await supabase.from('pipeline').insert(payload).select().single());
      if (!error) await logActivity(profile?.id, 'INSERT', 'pipeline', data?.id);
    }
    if (!error) { setModal(false); load(); }
    else alert(error.message);
    setSaving(false);
  }

  async function del(id) {
    if (!window.confirm('Delete this lead?')) return;
    await supabase.from('pipeline').delete().eq('id', id);
    await logActivity(profile?.id, 'DELETE', 'pipeline', id);
    load();
  }

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  const totalWeighted = rows.reduce((s, r) => s + Number(r.expected_value) * (Number(r.probability) / 100), 0);
  const totalFull = rows.reduce((s, r) => s + Number(r.expected_value), 0);
  const won = rows.filter(r => r.stage === 'won').reduce((s, r) => s + Number(r.expected_value), 0);

  const cols = [
    { key: 'client', label: 'Client' },
    { key: 'campaign_name', label: 'Campaign' },
    { key: 'expected_value', label: 'Value', render: r => <span style={{ fontWeight: '600', color: '#5C2D6E' }}>{fmt(r.expected_value)}</span> },
    { key: 'probability', label: 'Prob.', render: r => <span style={{ fontWeight: '600' }}>{r.probability}%</span> },
    { key: 'stage', label: 'Stage', badge: true },
    { key: 'weighted', label: 'Weighted', render: r => fmt(Number(r.expected_value) * Number(r.probability) / 100) },
  ];

  return (
    <PageShell title="Biz Dev Pipeline" action={canEdit && <Btn onClick={openNew}>+ New Lead</Btn>}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <SummaryCard label="Weighted Pipeline" value={fmt(totalWeighted)} color="#5C2D6E" />
        <SummaryCard label="Total Potential" value={fmt(totalFull)} color="#1A5FAB" />
        <SummaryCard label="Closed / Won" value={fmt(won)} color="#1A7F45" />
      </div>

      {/* Stage funnel */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', overflowX: 'auto' }}>
        {STAGES.map(s => {
          const count = rows.filter(r => r.stage === s).length;
          return (
            <div key={s} style={{ flex: 1, minWidth: '80px', background: '#fff', border: '1px solid #E2D9EB', borderRadius: '12px', padding: '14px', textAlign: 'center', boxShadow: '0 1px 4px rgba(92,45,110,0.05)' }}>
              <div style={{ color: '#5C2D6E', fontSize: '22px', fontWeight: '700' }}>{count}</div>
              <div style={{ color: '#A896B8', fontSize: '11px', textTransform: 'capitalize', marginTop: '4px', fontWeight: '500' }}>{s}</div>
            </div>
          );
        })}
      </div>

      <Table cols={cols} rows={rows} onEdit={openEdit} onDelete={del} canEdit={canEdit} />

      {modal && (
        <Modal title={editing ? 'Edit Lead' : 'New Lead'} onClose={() => setModal(false)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Field label="Client"><Input value={form.client} onChange={f('client')} placeholder="Acme Corp" /></Field>
            <Field label="Campaign Name"><Input value={form.campaign_name} onChange={f('campaign_name')} placeholder="Q3 Launch" /></Field>
            <Field label="Expected Value (NGN)"><Input type="number" value={form.expected_value} onChange={f('expected_value')} placeholder="2000000" /></Field>
            <Field label="Probability (%)">
              <Select value={form.probability} onChange={f('probability')}>
                <option value="10">10% — Early lead</option>
                <option value="50">50% — In discussions</option>
                <option value="80">80% — Near close</option>
                <option value="100">100% — Confirmed</option>
              </Select>
            </Field>
            <Field label="Stage">
              <Select value={form.stage} onChange={f('stage')}>
                <option value="lead">Lead</option>
                <option value="pitching">Pitching</option>
                <option value="negotiation">Negotiation</option>
                <option value="won">Won</option>
                <option value="lost">Lost</option>
              </Select>
            </Field>
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px', paddingTop: '16px', borderTop: '1px solid #F0ECF5' }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</Btn>
          </div>
        </Modal>
      )}
    </PageShell>
  );
}
