import React from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { useETLStore } from '../../store/useETLStore';

const ICONS = {
  success: <CheckCircle size={16} color="var(--green)" />,
  error:   <AlertCircle size={16} color="var(--red)" />,
  info:    <Info size={16} color="var(--cyan)" />,
};

export default function ToastContainer() {
  const toasts = useETLStore((s) => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          {ICONS[t.type] ?? ICONS.info}
          <span style={{ flex: 1, fontSize: '0.82rem', color: 'var(--text-primary)' }}>
            {t.message}
          </span>
        </div>
      ))}
    </div>
  );
}
