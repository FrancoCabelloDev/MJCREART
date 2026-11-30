import { getPublicCompany, getPublicServices } from "../../../features/company/getPublicCompany";
import type { Metadata } from "next";
import SiteHeader from "../../../shared/components/SiteHeader";
import Footer from "../../../features/home/components/Footer";
import Services from "../../../features/home/components/Services";
import s from "../../../features/contact/contact.module.css";

export const metadata: Metadata = {
  title: "Servicios textiles | MJ CREART",
  description: "Consulta por diseño gráfico, sublimación textil, estampado DTF y corte láser en MJ CREART.",
};

export const dynamic = "force-dynamic";
export default async function ServicesPage() {
  const [company, services] = await Promise.all([getPublicCompany(), getPublicServices()]);
  return <div className={s.shell}>
    <SiteHeader company={company}/>
    <main className={s.main}>
      <section className={s.hero}><h1>{company.servicesPageTitle}</h1><p>{company.servicesPageIntro}</p></section>
      <div className={s.content}><Services page services={services} company={company}/></div>
    </main>
    <Footer company={company}/>
  </div>;
}
