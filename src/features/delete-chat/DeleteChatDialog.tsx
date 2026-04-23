import { Modal } from '@/shared/ui/Modal';
import { Button } from '@/shared/ui/Button';

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteChatDialog({ open, title, onClose, onConfirm }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Удалить чат?"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Отмена</Button>
          <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>Удалить</Button>
        </>
      }
    >
      Чат «{title}» будет удалён без возможности восстановления.
    </Modal>
  );
}
