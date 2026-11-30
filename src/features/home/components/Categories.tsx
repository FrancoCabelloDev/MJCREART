import Image from "next/image";
import type { PublicImage } from "../../catalog/publicProduct";
import Art from "./Art";
import s from "../home.module.css";

export default function Categories({ technologies }: { technologies: { slug: string; name: string; image: PublicImage | null }[] }) {
  return <section id="categorias" className={s.section}>
    <div className={s.intro}><h2>Explora por tecnología.</h2><p>Elige el proceso que utilizas en tu taller para ver sus equipos y formatos de trabajo.</p></div>
    <div className={s.categories}>{technologies.map(c => <a className={s.category} key={c.slug} href={"/catalogo?categoria=impresoras&tecnologia=" + encodeURIComponent(c.slug)}><strong>{c.name}</strong>{c.image ? <Image src={c.image.url} alt="" width={1600} height={1600} unoptimized className={s.categoryImage}/> : <Art kind="sheet"/>}<span className={s.mini}>Ver selección ↗</span></a>)}</div>
  </section>;
}
