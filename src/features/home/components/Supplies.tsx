import { whatsappHref } from "../../company/publicCompany";
import Art from "./Art";
import s from "../home.module.css";

export default function Supplies({ whatsappNumber }: { whatsappNumber: string }) {
  return <section className={s.banners} id="insumos" aria-label="Insumos y respaldo técnico">
          <a href="/catalogo?categoria=insumos"><Art kind="stack"/><strong>Insumos para tu equipo.</strong><span>Ver insumos ↗</span></a>
          <a href={whatsappHref(whatsappNumber, "Hola, necesito asesoría técnica para mi taller.")}><Art kind="ink"/><strong>Asesoría técnica.</strong><span>Hablar con un asesor ↗</span></a>
        </section>;
}
