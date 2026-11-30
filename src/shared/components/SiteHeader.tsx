import { whatsappHref, whatsappLabel, type PublicCompany } from "../../features/company/publicCompany";
import Logo from "./Logo";
import HeaderActions from "./HeaderActions";
import s from "./SiteHeader.module.css";

export default function SiteHeader({ company }: { company: PublicCompany }) {
  return <>
    <div className={s.utility}><a href={company.mapsURL}>{company.addressShort}</a> <span aria-hidden="true">·</span> <a href={whatsappHref(company.whatsappNumber)}>WhatsApp {whatsappLabel(company.whatsappNumber)}</a></div>
    <header className={s.header}>
      <Logo image={company.logo}/>
      <nav aria-label="Navegación principal">
        <a href="/catalogo?categoria=impresoras">Impresoras</a>
        <a href="/catalogo?categoria=insumos">Insumos</a>
        <a href="/servicios">Servicios</a>
        <a href="/#nosotros">Nosotros</a>
        <a href="/contacto">Contacto</a>
      </nav>
      <HeaderActions />
    </header>
  </>;
}
