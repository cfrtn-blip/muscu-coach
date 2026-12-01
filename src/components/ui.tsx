import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

export function Screen({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-md px-4 pb-28 pt-[calc(env(safe-area-inset-top)+16px)]">
      {title && <h1 className="mb-4 text-2xl font-semibold tracking-tight">{title}</h1>}
      {children}
    </div>
  );
}

export function Card({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${className}`}
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', ...style }}
    >
      {children}
    </div>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  fullWidth,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[0.97] disabled:opacity-40 px-4 py-3 text-[15px]';
  const variants: Record<string, string> = {
    primary: 'bg-[var(--accent)] text-black',
    secondary: 'bg-[var(--bg-elevated)] text-[var(--text)] border border-[var(--border)]',
    ghost: 'bg-transparent text-[var(--text-dim)]',
    danger: 'bg-[var(--danger)] text-white',
  };
  return (
    <button
      className={`${base} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Pill({
  children,
  color = 'var(--text-dim)',
}: {
  children: ReactNode;
  color?: string;
}) {
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
      style={{ background: `${color}22`, color }}
    >
      {children}
    </span>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-2 mt-6 text-sm font-semibold uppercase tracking-wide text-[var(--text-dim)]">
      {children}
    </h2>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-[var(--text-dim)]" style={{ borderColor: 'var(--border)' }}>
      {text}
    </div>
  );
}
