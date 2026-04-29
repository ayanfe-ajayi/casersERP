import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { Badge, Modal, Field, Input, Select, Textarea, Btn, PageShell } from '../layout/UI.jsx';
import { logActivity } from '../../lib/activity.jsx';

const inputSx = {
  width: '100%', padding: '10px 14px',
  background: '#fff', border: '1.5px solid #E2D9EB',
  borderRadius: '10px', color: '#2D1535',
  fontSize: '13px', outline: 'none',
  boxSizing: 'border-box', fontFamily: "'Poppins', sans-serif",
};

const EMPTY = { client_name:'', project_name:'', owner:'', department:'', deadline:'', status:'planning', health:'on_track', deliverables:'', status_comment:'', next_action:'', risk_blocker:'' };

// Known departments — updated dynamically from existing projects too
const DEFAULT_DEPARTMENTS = ['Creative', 'Finance', 'Operations', 'Marketing', 'Technology', 'Business Development', 'HR', 'Management'];

export default function Projects() {
  const { profile } = useAuth();
  const [rows, setRows] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [departments, setDepartments] = useState(DEFAULT_DEPARTMENTS);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const canEdit = ['admin','pm','bizdev'].includes(profile?.role);

  useEffect(() => {
    load();
    loadStaff();
    const ch = supabase.channel('projects')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_projects' }, load)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  async function load() {
    const { data } = await supabase.from('client_projects').select('*').order('created_at', { ascending: false });
    const proj = data || [];
    setRows(proj);
    // Merge unique departments from existing projects
    const projDepts = [...new Set(proj.map(p => p.department).filter(Boolean))];
    setDepartments(prev => [...new Set([...DEFAULT_DEPARTMENTS, ...prev, ...projDepts])]);
  }

  async function loadStaff() {
    const { data } = await supabase.from('profiles').select('id, full_name, department').order('full_name');
    setStaffList(data || []);
    // Also merge departments from staff profiles
    const staffDepts = [...new Set((data || []).map(s => s.department).filter(Boolean))];
    setDepartments(prev => [...new Set([...prev, ...staffDepts])]);
  }

  function openNew() { setForm(EMPTY); setEditing(null); setModal(true); }
  function openEdit(row) { setForm(row); setEditing(row.id); setModal(true); }

  async function save() {
    setSaving(true);
    const payload = { ...form, created_by: profile?.id };
    let error, data;
    if (editing) {
      ({ error } = await supabase.from('client_projects').update(payload).eq('id', editing));
      if (!error) await logActivity(profile?.id, 'UPDATE', 'client_projects', editing);
    } else {
      ({ error, data } = await supabase.from('client_projects').insert(payload).select().single());
      if (!error) await logActivity(profile?.id, 'INSERT', 'client_projects', data?.id);
    }
    if (!error) { setModal(false); load(); }
    else alert(error.message);
    setSaving(false);
  }

  async function del(id) {
    if (!window.confirm('Delete this project?')) return;
    await supabase.from('client_projects').delete().eq('id', id);
    await logActivity(profile?.id, 'DELETE', 'client_projects', id);
    load();
  }

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  // Filter + sort
  const filtered = rows.filter(r =>
    Object.values(r).some(v => String(v || '').toLowerCase().includes(search.toLowerCase()))
  );
  const sorted = sortCol ? [...filtered].sort((a, b) => {
    const av = String(a[sortCol] || ''), bv = String(b[sortCol] || '');
    return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
  }) : filtered;

  const Th = ({ col, label }) => (
    <th onClick={() => { setSortCol(col); setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); }}
      style={{ padding: '11px 16px', textAlign: 'left', color: '#7A6885', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.07em', cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none', background: '#F7F5FA' }}>
      {label}{sortCol === col ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
    </th>
  );

  return (
    <PageShell title="Client Projects" action={canEdit && <Btn onClick={openNew}>+ New Project</Btn>}>
      {/* Search */}
      <div style={{ marginBottom: '14px', position: 'relative', display: 'inline-block' }}>
        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#A896B8', fontSize: '13px', pointerEvents: 'none' }}>⌕</span>
        <input placeholder="Search projects…" value={search} onChange={e => setSearch(e.target.value)}
          style={{ ...inputSx, paddingLeft: '34px', width: '260px' }} />
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto', borderRadius: '14px', border: '1px solid #E2D9EB', boxShadow: '0 1px 6px rgba(92,45,110,0.07)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: "'Poppins', sans-serif" }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #E2D9EB' }}>
              <Th col="client_name" label="Project" />
              <Th col="status" label="Status" />
              <Th col="health" label="Health" />
              <Th col="owner" label="Owner" />
              <Th col="department" label="Department" />
              <Th col="next_action" label="Next Action" />
              <Th col="risk_blocker" label="Risk / Blocker" />
              {canEdit && <th style={{ padding: '11px 16px', color: '#7A6885', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.07em', background: '#F7F5FA' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 && (
              <tr><td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: '#A896B8', fontSize: '13px' }}>No projects found</td></tr>
            )}
            {sorted.map((row, i) => (
              <tr key={row.id || i} style={{ borderBottom: '1px solid #F0ECF5' }}
                onMouseEnter={e => e.currentTarget.style.background = '#F7F5FA'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>

                {/* Stacked: Client Name + Project Name + Due Date */}
                <td style={{ padding: '12px 16px', verticalAlign: 'middle', minWidth: '200px' }}>
                  <div style={{ fontWeight: '700', color: '#2D1535', fontSize: '13px', lineHeight: 1.3 }}>
                    {row.client_name || '—'}
                  </div>
                  <div style={{ color: '#7A6885', fontSize: '12px', marginTop: '2px', lineHeight: 1.3 }}>
                    {row.project_name || '—'}
                  </div>
                  {row.deadline && (
                    <div style={{
                      color: row.deadline < new Date().toISOString().split('T')[0] && row.status !== 'completed' ? '#C0392B' : '#A896B8',
                      fontSize: '11px', marginTop: '3px', fontWeight: row.deadline < new Date().toISOString().split('T')[0] && row.status !== 'completed' ? '600' : '400',
                    }}>
                      {new Date(row.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  )}
                </td>

                <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}><Badge value={row.status} /></td>
                <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}><Badge value={row.health} /></td>
                <td style={{ padding: '12px 16px', color: '#2D1535', fontSize: '13px', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>{row.owner || '—'}</td>
                <td style={{ padding: '12px 16px', color: '#7A6885', fontSize: '13px', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>{row.department || '—'}</td>
                <td style={{ padding: '12px 16px', color: '#2D1535', fontSize: '13px', verticalAlign: 'middle', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.next_action || '—'}</td>
                <td style={{ padding: '12px 16px', color: '#2D1535', fontSize: '13px', verticalAlign: 'middle', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.risk_blocker || '—'}</td>

                {canEdit && (
                  <td style={{ padding: '12px 16px', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => openEdit(row)} style={{ background: '#F3EAF7', border: '1px solid #C9A8DC', color: '#5C2D6E', cursor: 'pointer', padding: '4px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: '500', fontFamily: "'Poppins',sans-serif" }}>Edit</button>
                      <button onClick={() => del(row.id)} style={{ background: '#FEF0EE', border: '1px solid #F5B7B1', color: '#C0392B', cursor: 'pointer', padding: '4px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: '500', fontFamily: "'Poppins',sans-serif" }}>Del</button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <Modal title={editing ? 'Edit Project' : 'New Project'} onClose={() => setModal(false)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Field label="Client Name"><Input value={form.client_name} onChange={f('client_name')} placeholder="Acme Corp" /></Field>
            <Field label="Project Name"><Input value={form.project_name} onChange={f('project_name')} placeholder="Brand Refresh" /></Field>

            {/* Owner — dropdown from staff profiles */}
            <Field label="Owner">
              <Select value={form.owner} onChange={f('owner')}>
                <option value="">— Select staff member —</option>
                {staffList.map(s => (
                  <option key={s.id} value={s.full_name}>{s.full_name}</option>
                ))}
              </Select>
            </Field>

            {/* Department — dropdown */}
            <Field label="Department">
              <Select value={form.department} onChange={f('department')}>
                <option value="">— Select department —</option>
                {departments.sort().map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </Select>
            </Field>

            <Field label="Deadline"><Input type="date" value={form.deadline} onChange={f('deadline')} /></Field>

            <Field label="Status">
              <Select value={form.status} onChange={f('status')}>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="review">Review</option>
                <option value="completed">Completed</option>
              </Select>
            </Field>

            <Field label="Health">
              <Select value={form.health} onChange={f('health')}>
                <option value="on_track">On Track</option>
                <option value="at_risk">At Risk</option>
              </Select>
            </Field>
          </div>

          <Field label="Deliverables"><Textarea value={form.deliverables} onChange={f('deliverables')} placeholder="List key deliverables…" /></Field>
          <Field label="Status Comment"><Textarea value={form.status_comment} onChange={f('status_comment')} placeholder="Current status notes…" /></Field>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Field label="Next Action"><Input value={form.next_action} onChange={f('next_action')} placeholder="e.g. Client review call" /></Field>
            <Field label="Risk / Blocker"><Input value={form.risk_blocker} onChange={f('risk_blocker')} placeholder="e.g. Awaiting assets" /></Field>
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px', paddingTop: '16px', borderTop: '1px solid #F0ECF5' }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : editing ? 'Update Project' : 'Create Project'}</Btn>
          </div>
        </Modal>
      )}
    </PageShell>
  );
}
