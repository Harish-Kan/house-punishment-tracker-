import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

// Square, engraved small-caps buttons, like the reference's "See the Wanted List".
const variants: Record<Variant, string> = {
  primary: 'border-indigo-600 bg-indigo-600 text-white shadow-[0_2px_0_rgba(0,0,0,0.25)] hover:bg-indigo-700',
  secondary: 'border-indigo-600 bg-transparent text-indigo-600 hover:bg-indigo-600/10',
  danger: 'border-rose-600 bg-rose-600 text-white hover:bg-rose-700',
  ghost: 'border-transparent bg-transparent text-slate-700 underline-offset-4 hover:text-slate-900 hover:underline',
};
const sizes: Record<Size, string> = {
  sm: 'px-3 py-1 text-[15px]',
  md: 'px-5 py-2 text-base',
  lg: 'px-7 py-3 text-lg',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export function Button({ variant = 'primary', size = 'md', loading, disabled, className = '', children, ...rest }: Props) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 border-2 tracking-[0.1em] transition-colors [font-variant:small-caps] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {loading ? '…' : children}
    </button>
  );
}
