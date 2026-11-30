"use client";

import s from "./catalog.module.css";

type Props = {
  category: string;
  technology: string;
  view: string;
  order: string;
  pageSize: string;
  search: string;
};

export default function CatalogSort({ category, technology, view, order, pageSize, search }: Props) {
  return <form action="/catalogo" className={s.sort} onChange={event => event.currentTarget.requestSubmit()}>
    {category && <input type="hidden" name="categoria" value={category}/>}
    {technology && <input type="hidden" name="tecnologia" value={technology}/>}
    {view && <input type="hidden" name="vista" value={view}/>}
    {search && <input type="hidden" name="q" value={search}/>}
    <label htmlFor="orden">Ordenar</label>
    <select id="orden" name="orden" defaultValue={order}>
      <option value="">Destacados</option>
      <option value="nombre">Nombre A–Z</option>
      <option value="nombre-desc">Nombre Z–A</option>
    </select>
    <label className={s.srOnly} htmlFor="cantidad">Productos por página</label>
    <select id="cantidad" name="cantidad" defaultValue={pageSize}>
      {[8, 16, 24, 32].map(size => <option key={size} value={size}>{size} productos</option>)}
    </select>
    <noscript><button type="submit">Aplicar</button></noscript>
  </form>;
}
