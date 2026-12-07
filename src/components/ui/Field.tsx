import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

// Cream fill with an inked underline, like the reference's form fields.
const base =
  'w-full border-0 border-b-2 border-slate-600 bg-white/75 px-3 py-2 text-base placeholder:italic placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none';
const labelCls = 'mb-1 block text-sm tracking-[0.14em] text-slate-700 [font-variant:small-caps]';

export function Input({ label, className = '', ...rest }: InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className={labelCls}>{label}</span>}
      <input {...rest} className={`${base} ${className}`} />
    </label>
  );
}

export function TextArea({ label, className = '', ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className={labelCls}>{label}</span>}
      <textarea {...rest} className={`${base} ${className}`} />
    </label>
  );
}
