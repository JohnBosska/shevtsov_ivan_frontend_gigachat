import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.scss';
import { cn } from '@/shared/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md';
}

export function Button({ variant = 'secondary', size = 'md', className, ...rest }: Props) {
  return (
    <button
      className={cn(styles.btn, styles[variant], styles[size], className)}
      {...rest}
    />
  );
}
