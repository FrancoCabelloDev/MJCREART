import Image from "next/image";
import { productQuote, type PublicProduct } from "../../catalog/publicProduct";
import Art from "./Art";
import s from "../home.module.css";

export default function Featured({ featured, inspect, whatsappNumber }: { featured: PublicProduct; inspect: (entry: PublicProduct) => void; whatsappNumber: string }) {
  return <section className={s.feature}>
    <Art kind="fold"/><div><h2>Equipo<br/>destacado.</h2><a className={s.lightButton} href={productQuote(featured, whatsappNumber)}>Consultar este equipo ↗</a></div>
    <button className={s.featureCard} onClick={() => inspect(featured)}>{featured.image ? <Image src={featured.image.url} alt="" width={1600} height={1600} unoptimized className={s.featureImage}/> : <Art kind="fold"/>}<small>{featured.group}</small><strong>{featured.name} ↗</strong></button>
  </section>;
}
