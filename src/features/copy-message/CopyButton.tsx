import { useState } from 'react';
import { Button } from '@/shared/ui/Button';

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <Button variant="ghost" size="sm" onClick={onCopy} aria-label="Скопировать">
      {copied ? '✓ Скопировано' : '⧉ Копировать'}
    </Button>
  );
}
