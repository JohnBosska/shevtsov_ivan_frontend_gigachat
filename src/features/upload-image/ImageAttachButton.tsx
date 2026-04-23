import { useRef, useState } from 'react';
import { uploadFile } from '@/shared/api/gigachat';
import type { Attachment } from '@/entities/message/model/types';
import styles from './ImageAttachButton.module.scss';

interface Props {
  onUploaded: (a: Attachment) => void;
}

function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(file);
  });
}

export function ImageAttachButton({ onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErr(null);
    setLoading(true);
    try {
      const preview = await readAsDataURL(file);
      const uploaded = await uploadFile(file);
      onUploaded({ id: uploaded.id, name: file.name, mime: file.type, preview });
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Не удалось загрузить');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={styles.btn}
        onClick={() => inputRef.current?.click()}
        disabled={loading}
        title="Прикрепить изображение"
        aria-label="Прикрепить изображение"
      >
        {loading ? '…' : '📎'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={onChange}
      />
      {err && <span className={styles.err}>{err}</span>}
    </>
  );
}
