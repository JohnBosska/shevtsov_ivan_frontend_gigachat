import { useEffect, useState } from 'react';
import { Modal } from '@/shared/ui/Modal';
import { Button } from '@/shared/ui/Button';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import { selectSettings } from '@/entities/chat/model/selectors';
import { chatsActions } from '@/entities/chat/model/slice';
import { fetchModels } from '@/shared/api/gigachat';
import { DEFAULT_SETTINGS } from '@/shared/config/constants';
import styles from './SettingsPanel.module.scss';

interface Props { open: boolean; onClose: () => void }

export function SettingsPanel({ open, onClose }: Props) {
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectSettings);
  const [draft, setDraft] = useState(settings);
  const [models, setModels] = useState<string[]>([]);

  useEffect(() => setDraft(settings), [settings, open]);

  useEffect(() => {
    if (!open) return;
    fetchModels()
      .then((list) => setModels(list.map((m) => m.id)))
      .catch(() => setModels([]));
  }, [open]);

  const apply = () => {
    dispatch(chatsActions.updateSettings(draft));
    onClose();
  };

  const reset = () => setDraft(DEFAULT_SETTINGS);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Параметры генерации"
      footer={
        <>
          <Button variant="ghost" onClick={reset}>По умолчанию</Button>
          <Button variant="ghost" onClick={onClose}>Отмена</Button>
          <Button variant="primary" onClick={apply}>Сохранить</Button>
        </>
      }
    >
      <div className={styles.grid}>
        <label className={styles.field}>
          <span>Модель</span>
          <select value={draft.model} onChange={(e) => setDraft({ ...draft, model: e.target.value })}>
            {[draft.model, ...models.filter((m) => m !== draft.model)].map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span>temperature: {draft.temperature.toFixed(2)}</span>
          <input
            type="range" min={0} max={2} step={0.05}
            value={draft.temperature}
            onChange={(e) => setDraft({ ...draft, temperature: Number(e.target.value) })}
          />
        </label>

        <label className={styles.field}>
          <span>top_p: {draft.top_p.toFixed(2)}</span>
          <input
            type="range" min={0} max={1} step={0.05}
            value={draft.top_p}
            onChange={(e) => setDraft({ ...draft, top_p: Number(e.target.value) })}
          />
        </label>

        <label className={styles.field}>
          <span>max_tokens: {draft.max_tokens}</span>
          <input
            type="range" min={128} max={8192} step={64}
            value={draft.max_tokens}
            onChange={(e) => setDraft({ ...draft, max_tokens: Number(e.target.value) })}
          />
        </label>

        <label className={styles.field}>
          <span>repetition_penalty: {draft.repetition_penalty.toFixed(2)}</span>
          <input
            type="range" min={0.5} max={2} step={0.05}
            value={draft.repetition_penalty}
            onChange={(e) => setDraft({ ...draft, repetition_penalty: Number(e.target.value) })}
          />
        </label>

        <label className={styles.field}>
          <span>System prompt</span>
          <textarea
            rows={4}
            value={draft.system_prompt}
            onChange={(e) => setDraft({ ...draft, system_prompt: e.target.value })}
          />
        </label>
      </div>
    </Modal>
  );
}
