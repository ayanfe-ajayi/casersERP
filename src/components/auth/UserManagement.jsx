import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.jsx';
import { Table, Modal, Field, Input, Select, Btn, PageShell } from '../layout/UI.jsx';

const ROLES = ['admin','finance','hr','bizdev','pm','staff'];
const ROLE_LABELS = { admin:'Admin', finance:'Finance', hr:'HR/Admin', bizdev:'Biz Dev', pm:'Project Manager', staff:'Staff' };

export default function UserManagement() {
  const [rows, setRows] = useState([]);
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setRows(data || []);
  }

  function openEdit(row) { setSelected({ ...row }); setModal(true); }

  async function save() {
    setSaving(true);
    const { error } = await supabase.from('profiles').update({ role: selected.role, department: selected.department }).eq('id', selected.id);
    if (!error) { setModal(false); load(); }
    else alert(error.message);
    setSaving(false);
  }

  const cols = [
    { key: 'full_name', label: 'Name' },
    { key: 'role', label: 'Role', render: r => (
      <span style={{ background: '#F3EAF7', color: '#5C2D6E', border: '1px solid #C9A8DC', borderRadius: '20px', padding: '3px 10px', fontSize: '11px', fontWeight: '600' }}>
        {ROLE_LABELS[r.role] || r.role || 'Staff'}
      </span>
    )},
    { key: 'department', label: 'Department' },
    { key: 'created_at', label: 'Joined', render: r => r.created_at ? new Date(r.created_at).toLocaleDateString('en-GB') : '—' },
  ];

  return (
    <PageShell title="User Management">
      <div style={{ background: '#FEF9EC', border: '1px solid #F9DFA0', borderRadius: '12px', padding: '14px 18px', marginBottom: '24px', color: '#92610A', fontSize: '13px' }}>
        ⚡ Admin only — assign roles and departments. Changes take effect on the user's next login.
      </div>
      <Table cols={cols} rows={rows} onEdit={openEdit} canEdit={true} />
      {modal && selected && (
        <Modal title="Edit User" onClose={() => setModal(false)}>
          <div style={{ marginBottom: '20px', padding: '14px', background: '#F7F5FA', borderRadius: '10px', border: '1px solid #E2D9EB' }}>
            <div style={{ color: '#2D1535', fontWeight: '600', fontSize: '15px' }}>{selected.full_name}</div>
            <div style={{ color: '#A896B8', fontSize: '12px', marginTop: '2px', fontFamily: 'monospace' }}>{selected.id}</div>
          </div>
          <Field label="Role">
            <Select value={selected.role || 'staff'} onChange={e => setSelected(p => ({ ...p, role: e.target.value }))}>
              {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
            </Select>
          </Field>
          <Field label="Department">
            <Input value={selected.department || ''} onChange={e => setSelected(p => ({ ...p, department: e.target.value }))} placeholder="e.g. Creative, Finance, Operations" />
          </Field>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px', paddingTop: '16px', borderTop: '1px solid #F0ECF5' }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Update User'}</Btn>
          </div>
        </Modal>
      )}
    </PageShell>
  );
}
