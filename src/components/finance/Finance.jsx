import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { Table, Modal, Field, Input, Select, Textarea, Btn, PageShell } from '../layout/UI.jsx';
import { logActivity } from '../../lib/activity.jsx';

const EMPTY = { type:'receivable', client_vendor:'', description:'', amount:'', due_date:'', status:'pending' };
const fmt = n => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n || 0);

function SummaryCard({ label, value, color }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #E2D9EB', borderRadius: '14px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(92,45,110,0.05)' }}>
      <div style={{ color: '#7A6885', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px' }}>{label}</div>
      <div style={{ color, fontSize: '22px', fontWeight: '700' }}>{value}</div>
    </div>
  );
}

export default function Finance() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const canEdit = ['admin','finance'].includes(profile?.role);

  useEffect(() => {
    load();
    const ch = supabase.channel('finance')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'finance' }, load)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  async function load() {
    const { data } = await supabase.from('finance').select('*').order('created_at', { ascending: false });
    const today = new Date().toISOString().split('T')[0];
    setRows((data || []).map(r => ({ ...r, status: r.status !== 'paid' && r.due_date < today ? 'overdue' : r.status })));
  }

  function openNew() { setForm(EMPTY); setEditing(null); setModal(true); }
  function openEdit(row) { setForm(row); setEditing(row.id); setModal(true); }

  async function save() {
    setSaving(true);
    const payload = { ...form, amount: Number(form.amount), created_by: profile?.id };
    let error, data;
    if (editing) {
      ({ error } = await supabase.from('finance').update(payload).eq('id', editing));
      if (!error) await logActivity(profile?.id, 'UPDATE', 'finance', editing);
    } else {
      ({ error, data } = await supabase.from('finance').insert(payload).select().single());
      if (!error) await logActivity(profile?.id, 'INSERT', 'finance', data?.id);
    }
    if (!error) { setModal(false); load(); }
    else alert(error.message);
    setSaving(false);
  }

  async function del(id) {
    if (!window.confirm('Delete this record?')) return;
    await supabase.from('finance').delete().eq('id', id);
    await logActivity(profile?.id, 'DELETE', 'finance', id);
    load();
  }

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  const receivable = rows.filter(r => r.type === 'receivable' && r.status !== 'paid').reduce((s, r) => s + Number(r.amount), 0);
  const payable = rows.filter(r => r.type === 'payable' && r.status !== 'paid').reduce((s, r) => s + Number(r.amount), 0);
  const overdue = rows.filter(r => r.status === 'overdue').reduce((s, r) => s + Number(r.amount), 0);

  const cols = [
    { key: 'type', label: 'Type', badge: true },
    { key: 'client_vendor', label: 'Client / Vendor' },
    { key: 'description', label: 'Description' },
    { key: 'amount', label: 'Amount', render: r => <span style={{ fontWeight: '600', color: '#5C2D6E' }}>{fmt(r.amount)}</span> },
    { key: 'due_date', label: 'Due Date', render: r => r.due_date ? new Date(r.due_date).toLocaleDateString('en-GB') : '—' },
    { key: 'status', label: 'Status', badge: true },
  ];

  return (
    <PageShell title="Finance & Invoices" action={canEdit && <Btn onClick={openNew}>+ New Entry</Btn>}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <SummaryCard label="Outstanding Receivables" value={fmt(receivable)} color="#1A7F45" />
        <SummaryCard label="Outstanding Payables" value={fmt(payable)} color="#92610A" />
        <SummaryCard label="Overdue Amount" value={fmt(overdue)} color="#C0392B" />
      </div>
      <Table cols={cols} rows={rows} onEdit={openEdit} onDelete={del} canEdit={canEdit} />
      {modal && (
        <Modal title={editing ? 'Edit Entry' : 'New Finance Entry'} onClose={() => setModal(false)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Field label="Type"><Select value={form.type} onChange={f('type')}><option value="receivable">Receivable</option><option value="payable">Payable</option></Select></Field>
            <Field label="Status"><Select value={form.status} onChange={f('status')}><option value="pending">Pending</option><option value="paid">Paid</option><option value="overdue">Overdue</option></Select></Field>
            <Field label="Client / Vendor"><Input value={form.client_vendor} onChange={f('client_vendor')} placeholder="ABC Ltd" /></Field>
            <Field label="Amount (NGN)"><Input type="number" value={form.amount} onChange={f('amount')} placeholder="500000" /></Field>
            <Field label="Due Date"><Input type="date" value={form.due_date} onChange={f('due_date')} /></Field>
          </div>
          <Field label="Description"><Textarea value={form.description} onChange={f('description')} /></Field>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px', paddingTop: '16px', borderTop: '1px solid #F0ECF5' }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</Btn>
          </div>
        </Modal>
      )}
    </PageShell>
  );
}
