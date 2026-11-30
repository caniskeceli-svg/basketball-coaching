import { useState } from 'react';
import { Modal } from './Modal';
import { t } from '../i18n';

/** Geri dönüşü zor işlemler için: kullanıcı belirli bir kelimeyi yazmadan onaylanmaz. */
export function ConfirmTyped({ title, message, word, actionLabel, onConfirm, onClose }: {
  title: string;
  message: string;
  word: string;
  actionLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const [typed, setTyped] = useState('');
  const ok = typed.trim().toLocaleLowerCase('tr') === word.trim().toLocaleLowerCase('tr');
  return (
    <Modal title={title} onClose={onClose}>
      <p>{message}</p>
      <label className="field">
        <span>{t('confirm.typeToConfirm', { word })}</span>
        <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="off" />
      </label>
      <div className="btn-row">
        <button className="btn" onClick={onClose}>{t('common.cancel')}</button>
        <button className="btn btn-danger" disabled={!ok} onClick={() => { onConfirm(); onClose(); }}>{actionLabel}</button>
      </div>
    </Modal>
  );
}
