"use client";

import { useEffect, type ReactNode } from "react";

export function Modal({
  title,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  onClose: () => void;
  onSubmit: (data: FormData) => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      id="fmodal"
      className="fmodal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="fmodal-box" role="dialog" aria-modal="true" aria-labelledby="fmodal-title">
        <header>
          <h2 id="fmodal-title">{title}</h2>
          <button type="button" aria-label="Fermer" onClick={onClose}>
            ×
          </button>
        </header>
        <form
          id="fmodal-form"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(new FormData(e.currentTarget));
          }}
        >
          {children}
          <footer>
            <button type="button" onClick={onClose}>
              Annuler
            </button>
            <button className="bp" type="submit">
              Enregistrer
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export function ModalField({
  label,
  name,
  type = "text",
  defaultValue = "",
  required = false,
  min,
  max,
  step,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number;
  required?: boolean;
  min?: string | number;
  max?: string | number;
  step?: string | number;
}) {
  return (
    <label className="fmodal-field">
      {label}
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        min={min}
        max={max}
        step={step}
      />
    </label>
  );
}
