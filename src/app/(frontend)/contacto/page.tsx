import { getPublicCompany } from "../../../features/company/getPublicCompany";
import type { Metadata } from "next";
import SiteHeader from "../../../shared/components/SiteHeader";
import Footer from "../../../features/home/components/Footer";
import ContactForm from "../../../features/contact/ContactForm";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "../../../shared/components/SocialIcons";
import s from "../../../features/contact/contact.module.css";

export const metadata: Metadata = { title: "Contacto | MJ CREART", description: "Contáctanos para consultar por impresoras, insumos y servicios textiles en Gamarra." };

function Pin() {
  return <svg className={s.pin} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>;
}

export const dynamic = "force-dynamic";
export default async function ContactPage() {
  const company = await getPublicCompany();
  return <div className={s.shell}>
    <SiteHeader company={company}/>
    <main className={s.main}>
      <section className={s.hero}><h1>{company.contactTitle}</h1><p>{company.contactIntro}</p></section>
      <div className={s.content}>
        <div className={s.columns}>
          <section className={s.stores} aria-labelledby="tiendas"><h2 id="tiendas">Nuestra tienda</h2><p>{company.storeIntro}</p>
            <div className={s.locations}>
              <div className={s.location}><Pin/><div><small>{company.locationCity}</small><h3>{company.locationName}</h3><p>{company.address}</p><div className={s.contactInfo}><a href={"tel:" + company.phoneNumber}>{company.phoneDisplay}</a><a href={"mailto:" + company.contactEmail}>{company.contactEmail}</a><a href={company.mapsURL}>Cómo llegar ↗</a></div></div></div>
            </div>
            <span className={s.socialLabel}>Síguenos</span><nav className={s.socialLinks} aria-label="Redes sociales">{company.facebook && <a href={company.facebook} aria-label="Facebook de MJ CREART"><FacebookIcon/></a>}{company.instagram && <a href={company.instagram} aria-label="Instagram de MJ CREART"><InstagramIcon/></a>}{company.tiktok && <a href={company.tiktok} aria-label="TikTok de MJ CREART"><TikTokIcon/></a>}</nav>
          </section>
          <section aria-label="Enviar una consulta"><ContactForm/></section>
        </div>
        <section className={s.benefits} aria-label="Atención y servicios">
          <div><h3>Atención personalizada</h3><p>Asesoría para elegir equipos e insumos.</p></div>
          <div><h3>Maquinaria textil</h3><p>Equipos de sublimación, DTF y UV.</p></div>
          <div><h3>Servicios textiles</h3><p>Sublimación, estampado DTF y corte láser.</p></div>
          <div><h3>Visítanos en Gamarra</h3><p>{company.hours}</p></div>
        </section>
      </div>
    </main>
    <Footer company={company}/>
  </div>;
}
