import { whatsappHref, type PublicCompany } from "../../company/publicCompany";
import Logo from "../../../shared/components/Logo";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "../../../shared/components/SocialIcons";
import s from "./Footer.module.css";

export default function Footer({ company }: { company: PublicCompany }) {
  return <footer id="contacto" className={s.footer}>
    <div className={s.columns}>
      <div className={s.brand}><Logo footer image={company.logo}/><p>{company.address}</p><p><strong>Teléfono</strong> <a href={"tel:" + company.phoneNumber}>{company.phoneDisplay}</a></p><p><strong>Correo</strong> <a href={"mailto:" + company.salesEmail}>{company.salesEmail}</a></p></div>
      <nav aria-label="Productos"><h2>Productos</h2><a href="/catalogo?categoria=impresoras">Impresoras</a><a href="/catalogo?categoria=insumos">Insumos</a><a href="/catalogo?categoria=otros">Otros equipos</a><a href="/catalogo">Ver catálogo</a></nav>
      <nav aria-label="Conoce MJ CREART"><h2>Conoce MJ CREART</h2><a href="/#nosotros">Nosotros</a><a href="/servicios">Servicios</a><a href="/contacto">Contacto</a><a href={company.mapsURL}>Cómo llegar ↗</a></nav>
      <div className={s.contact}><h2>Conversemos</h2><p>Consulta por maquinaria, insumos y servicios para tu taller.</p><a className={s.contactButton} href={whatsappHref(company.whatsappNumber)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.15-1.35A9.98 9.98 0 1 0 12.04 2Zm0 18.3a8.3 8.3 0 0 1-4.23-1.15l-.3-.18-3.05.8.81-2.98-.2-.3a8.32 8.32 0 1 1 6.97 3.8Zm4.56-6.22c-.25-.12-1.47-.72-1.7-.8-.23-.08-.4-.12-.56.12-.16.25-.64.8-.78.96-.15.16-.29.18-.54.06a6.8 6.8 0 0 1-2-1.24 7.4 7.4 0 0 1-1.38-1.71c-.14-.25-.01-.38.11-.5l.38-.44c.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.77-1.84-.2-.48-.4-.41-.56-.42h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.08 0 1.23.9 2.4 1.03 2.56.12.17 1.76 2.69 4.28 3.77.6.26 1.07.42 1.44.54.6.19 1.16.16 1.6.1.48-.07 1.47-.6 1.67-1.18.2-.58.2-1.08.14-1.18-.06-.1-.23-.17-.48-.29Z"/></svg>Cotizar por WhatsApp</a><p>{company.hours}</p><a href={"mailto:" + company.contactEmail}>{company.contactEmail}</a></div>
    </div>
    <div className={s.bottom}>
      <span>© {new Date().getFullYear()} MJ CREART. Todos los derechos reservados.</span>
      <nav className={s.socials} aria-label="Redes sociales">
        {company.facebook && <a href={company.facebook} aria-label="Facebook de MJ CREART">
          <FacebookIcon/>
        </a>}
        {company.instagram && <a href={company.instagram} aria-label="Instagram de MJ CREART">
          <InstagramIcon/>
        </a>}
        {company.tiktok && <a href={company.tiktok} aria-label="TikTok de MJ CREART">
          <TikTokIcon/>
        </a>}
      </nav>
    </div>
  </footer>;
}
