"use client";

import { useState, type FormEvent } from "react";
import s from "./contact.module.css";

export default function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [notice, setNotice] = useState("");
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setState("sending");
    setNotice("");
    try {
      const response = await fetch("/api/contacto", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: values.get("nombre"), email: values.get("correo"), subject: values.get("asunto"), message: values.get("mensaje"), website: values.get("website") }),
      });
      const result = await response.json();
      if (!response.ok) { setState("error"); setNotice(result.message || "No pudimos guardar tu consulta. Inténtalo de nuevo."); return; }
      form.reset();
      setState("success");
      setNotice(result.message);
    } catch {
      setState("error");
      setNotice("No pudimos guardar tu consulta. Comprueba tu conexión e inténtalo de nuevo.");
    }
  }

  return <form className={s.form} onSubmit={handleSubmit}>
    <p>Cuéntanos qué necesitas y un asesor te ayudará con tu consulta.</p>
    <div className={s.formGrid}>
      <label><span>Nombre <span aria-hidden="true">*</span></span><input name="nombre" autoComplete="name" required maxLength={100}/></label>
      <label><span>Correo electrónico <span aria-hidden="true">*</span></span><input name="correo" type="email" autoComplete="email" required maxLength={254}/></label>
    </div>
    <label><span>Asunto <span aria-hidden="true">*</span></span><input name="asunto" required maxLength={150}/></label>
    <label><span>Tu mensaje <span aria-hidden="true">*</span></span><textarea name="mensaje" rows={5} required maxLength={1500}/></label>
    <div className={s.honeypot} aria-hidden="true"><label>Deja este campo vacío<input name="website" type="text" tabIndex={-1} autoComplete="off"/></label></div>
    <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Enviando…" : "Enviar mensaje"}</button>
    <p className={`${s.formNotice} ${state === "error" ? s.formError : ""}`} role={state === "error" ? "alert" : "status"} aria-live="polite">{notice}</p>
  </form>;
}
