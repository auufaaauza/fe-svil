"use client";

import { useState, type InputHTMLAttributes } from "react";

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: string;
  fieldClassName?: string;
  labelClassName?: string;
  hint?: string;
};

export function PasswordField({ id, label, fieldClassName = "", labelClassName = "", hint, ...inputProps }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return <div className={`password-field ${fieldClassName}`.trim()}>
    <label htmlFor={id} className={labelClassName || undefined}>{label}</label>
    <div className="password-field-control">
      <input {...inputProps} id={id} type={visible ? "text" : "password"}/>
      <button type="button" className="password-visibility" aria-pressed={visible} aria-label={visible ? "Sembunyikan kata sandi" : "Lihat kata sandi"} disabled={inputProps.disabled} onClick={() => setVisible(value => !value)}>{visible ? "Sembunyikan sandi" : "Lihat sandi"}</button>
    </div>
    {hint && <small>{hint}</small>}
  </div>;
}
