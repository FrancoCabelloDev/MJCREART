import Image from "next/image";
import { stockLabel, type PublicProduct } from "../../catalog/publicProduct";
import Art from "./Art";
import s from "../home.module.css";

type Technology = { slug: string; name: string };
export default function Catalog({ filter, setFilter, visible, technologies, inspect }: { filter: string; setFilter: (value: string) => void; visible: PublicProduct[]; technologies: Technology[]; inspect: (entry: PublicProduct) => void }) {
  return <section id="catalogo" className={s.section}>
    <div className={s.catalogHead}><h2>Maquinaria para tu taller.</h2><div className={s.filters}>{[{slug: "Todos", name: "Todos"}, {slug: "Impresoras", name: "Impresoras"}, ...technologies].map(f => <button aria-pressed={filter === f.slug} key={f.slug} onClick={() => setFilter(f.slug)}>{f.name}</button>)}</div></div>
    {visible.length ? <div className={s.products} key={filter}>{visible.map(e => <button key={e.slug} onClick={() => inspect(e)}><span className={s.productArt}>{e.image ? <Image src={e.image.url} alt="" width={1600} height={1600} unoptimized className={s.productImage}/> : <Art kind="sheet"/>}</span><small>{e.group}</small><strong>{e.name} ↗</strong><small>{e.spec}</small><small>{stockLabel(e.stock)}</small></button>)}</div> : <p>No hay productos disponibles en esta selección.</p>}
  </section>;
}
