import Image from "next/image";
import type { PublicCompany, PublicService } from "../../company/publicCompany";
import { whatsappHref } from "../../company/publicCompany";
import s from "./Services.module.css";

export default function Services({ page = false, services, company }: { page?: boolean; services: PublicService[]; company: PublicCompany }) {
  return <section className={s.section} id="servicios">
    <div className={s.heading}><h2>{company.servicesTitle}</h2><div className={s.intro}><p>{company.servicesIntro}</p><a className={s.button} href={page ? "/contacto" : "/servicios"}>{page ? "Consultar servicios ↗" : "Ver todos los servicios ↗"}</a></div></div>
    {services.length > 0 ? <div className={s.cards}>{services.map(service => <article className={s.card} key={service.slug}>
      {service.image ? <Image src={service.image.url} alt={service.image.alt} width={1000} height={950} sizes="(max-width: 760px) 75vw, 25vw" className={s.image} unoptimized/> : <div className={s.image} aria-hidden="true"/>}
      <div className={s.cardContent}><h3>{service.name}</h3><p>{service.description}</p><a href={whatsappHref(company.whatsappNumber, service.whatsappMessage?.trim() || "Hola, MJ CREART. Quiero cotizar el servicio de " + service.name + ".")}>Cotizar servicio <span aria-hidden="true">↗</span></a></div>
    </article>)}</div> : <p>Pronto compartiremos nuestros servicios disponibles.</p>}
  </section>;
}
