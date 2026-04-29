import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { Table, Modal, Field, Input, Select, Textarea, Btn, PageShell } from '../layout/UI.jsx';
import { logActivity } from '../../lib/activity.jsx';

const EMPTY = { type:'HR', title:'', owner:'', priority:'medium', status:'pending', notes:'' };

function SummaryCard({ label, value, color }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #E2D9EB', borderRadius: '14px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(92,45,110,0.05)' }}>
      <div style={{ color: '#7A6885', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px' }}>{label}</div>
      <div style={{ color, fontSize: '22px', fontWeight: '700' }}>{value}</div>
    </div>
  );
}

export default function HR() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const canEdit = ['admin','hr'].includes(profile?.role);

  useEffect(() => {
    load();
    loadStaff();
    const ch = supabase.channel('hr')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hr_issues' }, load)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  async function load() {
    const { data } = await supabase.from('hr_issues').select('*').order('created_at', { ascending: false });
    setRows(data || []);
  }

  async function loadStaff() {
    const { data } = await supabase.from('profiles').select('id, full_name').order('full_name');
    setStaffList(data || []);
  }

  function openNew() { setForm(EMPTY); setEditing(null); setModal(true); }
  function openEdit(row) { setForm(row); setEditing(row.id); setModal(true); }

  async function save() {
    setSaving(true);
    const payload = { ...form, created_by: profile?.id };
    let error, data;
    if (editing) {
      ({ error } = await supabase.from('hr_issues').update(payload).eq('id', editing));
      if (!error) await logActivity(profile?.id, 'UPDATE', 'hr_issues', editing);
    } else {
      ({ error, data } = await supabase.from('hr_issues').insert(payload).select().single());
      if (!error) await logActivity(profile?.id, 'INSERT', 'hr_issues', data?.id);
    }
    if (!error) { setModal(false); load(); }
    else alert(error.message);
    setSaving(false);
  }

  async function del(id) {
    if (!window.confirm('Delete this issue?')) return;
    await supabase.from('hr_issues').delete().eq('id', id);
    await logActivity(profile?.id, 'DELETE', 'hr_issues', id);
    load();
  }

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  const open = rows.filter(r => r.status !== 'resolved').length;
  const high = rows.filter(r => r.priority === 'high' && r.status !== 'resolved').length;

  const cols = [
    { key: 'type', label: 'Type', render: r => <span style={{ background: '#F3EAF7', color: '#5C2D6E', border: '1px solid #C9A8DC', borderRadius: '20px', padding: '3px 10px', fontSize: '11px', fontWeight: '600' }}>{r.type}</span> },
    { key: 'title', label: 'Title / Issue' },
    { key: 'owner', label: 'Owner' },
    { key: 'priority', label: 'Priority', badge: true },
    { key: 'status', label: 'Status', badge: true },
    { key: 'notes', label: 'Notes' },
  ];

  return (
    <PageShell title="HR & Admin Ops" action={canEdit && <Btn onClick={openNew}>+ New Issue</Btn>}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <SummaryCard label="Open Issues" value={open} color="#92610A" />
        <SummaryCard label="High Priority" value={high} color="#C0392B" />
        <SummaryCard label="Total Logged" value={rows.length} color="#5C2D6E" />
      </div>

      <Table cols={cols} rows={rows} onEdit={openEdit} onDelete={del} canEdit={canEdit} />

      {modal && (
        <Modal title={editing ? 'Edit Issue' : 'New Issue'} onClose={() => setModal(false)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Field label="Type">
              <Select value={form.type} onChange={f('type')}>
                <option value="HR">HR</option>
                <option value="Admin">Admin</option>
                <option value="IT">IT</option>
                <option value="General Ops">General Ops</option>
              </Select>
            </Field>

            {/* Owner from staff list */}
            <Field label="Owner">
              <Select value={form.owner} onChange={f('owner')}>
                <option value="">— Select owner —</option>
                {staffList.map(s => (
                  <option key={s.id} value={s.full_name}>{s.full_name}</option>
                ))}
              </Select>
            </Field>

            <Field label="Priority">
              <Select value={form.priority} onChange={f('priority')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={f('status')}>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </Select>
            </Field>
          </div>
          <Field label="Title / Issue"><Input value={form.title} onChange={f('title')} placeholder="Describe the issue" /></Field>
          <Field label="Notes"><Textarea value={form.notes} onChange={f('notes')} placeholder="Additional notes…" /></Field>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px', paddingTop: '16px', borderTop: '1px solid #F0ECF5' }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</Btn>
          </div>
        </Modal>
      )}
    </PageShell>
  );
}
