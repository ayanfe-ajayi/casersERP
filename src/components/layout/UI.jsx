import React, { useState } from 'react';
import { STATUS_MAP, theme } from '../../lib/theme.jsx';

export function Badge({ value }) {
  const s = STATUS_MAP[value] || { bg: '#F0ECF5', color: '#7A6885', border: '#C9A8DC' };
  return (
    <span style={{
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      borderRadius: '20px', padding: '3px 10px', fontSize: '11px', fontWeight: '600',
      textTransform: 'capitalize', letterSpacing: '0.02em', whiteSpace: 'nowrap',
      display: 'inline-block',
    }}>
      {value?.replace('_', ' ')}
    </span>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(44,21,53,0.35)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 999, backdropFilter: 'blur(3px)',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: '#fff', border: '1px solid #E2D9EB', borderRadius: '20px',
        width: '100%', maxWidth: '620px', maxHeight: '90vh', overflow: 'auto',
        padding: '32px', boxShadow: '0 20px 60px rgba(92,45,110,0.15)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ color: '#5C2D6E', margin: 0, fontSize: '17px', fontWeight: '700' }}>{title}</h3>
          <button onClick={onClose} style={{
            background: '#F0ECF5', border: 'none', color: '#7A6885', cursor: 'pointer',
            width: '32px', height: '32px', borderRadius: '8px', fontSize: '18px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={{
        display: 'block', color: '#7A6885', fontSize: '11px', fontWeight: '600',
        textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px',
      }}>{label}</label>
      {children}
    </div>
  );
}

export const inputSx = {
  width: '100%', padding: '10px 14px',
  background: '#fff', border: '1.5px solid #E2D9EB',
  borderRadius: '10px', color: '#2D1535',
  fontSize: '13px', outline: 'none',
  boxSizing: 'border-box', fontFamily: "'Poppins', sans-serif",
};

export function Input(props) {
  return <input {...props} style={{ ...inputSx, ...props.style }} />;
}

export function Select({ children, ...props }) {
  return (
    <select
      {...props}
      style={{
        ...inputSx,
        paddingRight: '36px',
        appearance: 'none', WebkitAppearance: 'none',
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%237A6885' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center',
        cursor: 'pointer', ...props.style,
      }}
    >
      {children}
    </select>
  );
}

export function Textarea(props) {
  return <textarea {...props} rows={props.rows || 3} style={{ ...inputSx, resize: 'vertical', ...props.style }} />;
}

export function Btn({ children, variant = 'primary', ...props }) {
  const styles = {
    primary:   { background: '#5C2D6E', color: '#fff', border: 'none', boxShadow: '0 2px 8px rgba(92,45,110,0.3)' },
    secondary: { background: '#F0ECF5', color: '#7A6885', border: '1.5px solid #E2D9EB' },
    danger:    { background: '#FEF0EE', color: '#C0392B', border: '1.5px solid #F5B7B1' },
    outline:   { background: 'transparent', color: '#5C2D6E', border: '1.5px solid #5C2D6E' },
  };
  return (
    <button {...props} style={{
      ...styles[variant || 'primary'], padding: '9px 20px', borderRadius: '10px',
      cursor: props.disabled ? 'not-allowed' : 'pointer', fontSize: '13px', fontWeight: '600',
      fontFamily: "'Poppins', sans-serif", opacity: props.disabled ? 0.6 : 1,
      display: 'inline-flex', alignItems: 'center', gap: '6px', ...props.style,
    }}>
      {children}
    </button>
  );
}

export function Table({ cols, rows, onEdit, onDelete, canEdit }) {
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const filtered = rows.filter(r =>
    Object.values(r).some(v => String(v || '').toLowerCase().includes(search.toLowerCase()))
  );
  const sorted = sortCol ? [...filtered].sort((a, b) => {
    const av = String(a[sortCol] || ''), bv = String(b[sortCol] || '');
    return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
  }) : filtered;

  return (
    <div>
      <div style={{ marginBottom: '14px', position: 'relative', display: 'inline-block' }}>
        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#A896B8', fontSize: '13px', pointerEvents: 'none' }}>⌕</span>
        <input placeholder="Search records…" value={search} onChange={e => setSearch(e.target.value)}
          style={{ ...inputSx, paddingLeft: '34px', width: '260px' }} />
      </div>
      <div style={{ overflowX: 'auto', borderRadius: '14px', border: '1px solid #E2D9EB', boxShadow: '0 1px 6px rgba(92,45,110,0.07)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: "'Poppins', sans-serif" }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #E2D9EB', background: '#F7F5FA' }}>
              {cols.map(c => (
                <th key={c.key} onClick={() => { setSortCol(c.key); setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); }}
                  style={{ padding: '11px 16px', textAlign: 'left', color: '#7A6885', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.07em', cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none' }}>
                  {c.label}{sortCol === c.key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
                </th>
              ))}
              {(onEdit || onDelete) && <th style={{ padding: '11px 16px', color: '#7A6885', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 && (
              <tr><td colSpan={cols.length + 1} style={{ padding: '40px', textAlign: 'center', color: '#A896B8', fontSize: '13px' }}>No records found</td></tr>
            )}
            {sorted.map((row, i) => (
              <tr key={row.id || i} style={{ borderBottom: '1px solid #F0ECF5' }}
                onMouseEnter={e => e.currentTarget.style.background = '#F7F5FA'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                {cols.map(c => (
                  <td key={c.key} style={{ padding: '13px 16px', color: '#2D1535', fontSize: '13px', maxWidth: c.maxWidth || '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: c.wrap ? 'normal' : 'nowrap', verticalAlign: 'middle' }}>
                    {c.badge ? <Badge value={row[c.key]} /> : c.render ? c.render(row) : row[c.key] || '—'}
                  </td>
                ))}
                {(onEdit || onDelete) && (
                  <td style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {canEdit && onEdit && <button onClick={() => onEdit(row)} style={{ background: '#F3EAF7', border: '1px solid #C9A8DC', color: '#5C2D6E', cursor: 'pointer', padding: '4px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: '500', fontFamily: "'Poppins',sans-serif" }}>Edit</button>}
                      {canEdit && onDelete && <button onClick={() => onDelete(row.id)} style={{ background: '#FEF0EE', border: '1px solid #F5B7B1', color: '#C0392B', cursor: 'pointer', padding: '4px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: '500', fontFamily: "'Poppins',sans-serif" }}>Del</button>}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PageShell({ title, action, children }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ color: '#5C2D6E', fontSize: '20px', fontWeight: '700', margin: 0 }}>{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

export function StatCard({ label, value, sub, accent, icon }) {
  return (
    <div style={{
      background: accent ? '#5C2D6E' : '#fff',
      border: `1px solid ${accent ? 'transparent' : '#E2D9EB'}`,
      borderRadius: '16px', padding: '20px 24px',
      boxShadow: accent ? '0 4px 20px rgba(92,45,110,0.25)' : '0 1px 4px rgba(92,45,110,0.06)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ color: accent ? 'rgba(255,255,255,0.7)' : '#7A6885', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>{label}</div>
          <div style={{ color: accent ? '#fff' : '#2D1535', fontSize: '26px', fontWeight: '700', lineHeight: 1 }}>{value}</div>
          {sub && <div style={{ color: accent ? 'rgba(255,255,255,0.6)' : '#A896B8', fontSize: '12px', marginTop: '6px' }}>{sub}</div>}
        </div>
        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: accent ? 'rgba(255,255,255,0.18)' : '#F3EAF7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
          {icon}
        </div>
      </div>
    </div>
  );
}
