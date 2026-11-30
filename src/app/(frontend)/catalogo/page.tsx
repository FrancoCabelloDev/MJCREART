import Link from "next/link";
import Image from "next/image";
import SiteHeader from "../../../shared/components/SiteHeader";
import Footer from "../../../features/home/components/Footer";
import { getPublicCompany } from "../../../features/company/getPublicCompany";
import { getPublicCatalog } from "../../../features/catalog/getPublicCatalog";
import { stockLabel } from "../../../features/catalog/publicProduct";
import CatalogSort from "../../../features/catalog/CatalogSort";
import FavoriteButton from "../../../features/catalog/FavoriteButton";
import s from "../../../features/catalog/catalog.module.css";

export const dynamic = "force-dynamic";

type Query = { [key: string]: string | string[] | undefined };
const one = (value: string | string[] | undefined) => typeof value === "string" ? value : "";
const url = (values: Record<string, string>) => {
  const query = new URLSearchParams(Object.entries(values).filter(([, value]) => value));
  return "/catalogo" + (query.size ? "?" + query.toString() : "");
};

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Query> }) {
  const [{ products, categories }, query, company] = await Promise.all([getPublicCatalog(), searchParams, getPublicCompany()]);
  const categoryLabels = Object.fromEntries(categories.map(item => [item.slug, item.name]));
  const search = one(query.q).trim().slice(0, 100);
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const rawCategory = one(query.categoria);
  const category = Object.hasOwn(categoryLabels, rawCategory) ? rawCategory : "";
  const matchesCategory = (product: typeof products[number]) => !category || product.categories.some(item => item.slug === category);
  const rawTechnology = one(query.tecnologia);
  const groups = [...new Map(products.filter(matchesCategory).map(product => [product.groupSlug, { slug: product.groupSlug, name: product.group }])).values()].filter(group => group.slug);
  const technology = groups.some(group => group.slug === rawTechnology) ? rawTechnology : "";
  const rawOrder = one(query.orden);
  const order = ["nombre", "nombre-desc"].includes(rawOrder) ? rawOrder : "";
  const rawSize = one(query.cantidad);
  const pageSize = ["8", "16", "24", "32"].includes(rawSize) ? rawSize : "8";
  const view = one(query.vista) === "lista" ? "lista" : "";
  let results = products.filter(product => matchesCategory(product) && (!technology || product.groupSlug === technology) && (!search || normalize(product.name + " " + product.group + " " + product.description + " " + (product.code || "")).includes(normalize(search))));
  if (order) results = [...results].sort((a, b) => order === "nombre-desc" ? b.name.localeCompare(a.name, "es") : a.name.localeCompare(b.name, "es"));
  const requestedPage = Number(one(query.pagina));
  const size = Number(pageSize);
  const pages = Math.max(1, Math.ceil(results.length / size));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, pages) : 1;
  const shown = results.slice((page - 1) * size, page * size);
  const current = { categoria: category, tecnologia: technology, orden: order, vista: view, cantidad: pageSize, q: search };

  return <div className={s.shell}>
    <SiteHeader company={company}/>
    <main className={s.container}>
      <nav className={s.breadcrumb} aria-label="Ruta de navegación"><Link href="/">Inicio</Link> <span>›</span> Catálogo{category && <> <span>›</span> {categoryLabels[category]}</>}</nav>
      <h1 className={s.title}>Catálogo</h1>
      <div className={s.layout}>
        <aside className={s.sidebar}>
          <details className={s.filterPanel} open>
            <summary>Filtros <span>＋</span></summary>
            <form action="/catalogo">
              <fieldset><legend>Categorías de productos</legend>
                <label><input type="radio" name="categoria" value="" defaultChecked={!category}/> Todos los productos</label>
                {Object.entries(categoryLabels).map(([value, label]) => <label key={value}><input type="radio" name="categoria" value={value} defaultChecked={category === value}/> {label}</label>)}
              </fieldset>
              {category && <fieldset><legend>{category === "impresoras" ? "Tecnología" : "Tipo de producto"}</legend>
                <label><input type="radio" name="tecnologia" value="" defaultChecked={!technology}/> Todos</label>
                {groups.map(group => <label key={group.slug}><input type="radio" name="tecnologia" value={group.slug} defaultChecked={technology === group.slug}/> {group.name}</label>)}
              </fieldset>}
              {order && <input type="hidden" name="orden" value={order}/>}
              {view && <input type="hidden" name="vista" value={view}/>}
              <input type="hidden" name="cantidad" value={pageSize}/>
              {search && <input type="hidden" name="q" value={search}/>}
              <button className={s.apply} type="submit">Aplicar filtros</button>
            </form>
          </details>
        </aside>
        <section className={s.results} aria-label="Resultados del catálogo">
          <div className={s.activeFilters}>
            {(category || technology || search) && <Link href={url({ orden: order, vista: view, cantidad: pageSize })}>× Limpiar filtros</Link>}
            {category && <Link href={url({ orden: order, vista: view, cantidad: pageSize, q: search })}>× {categoryLabels[category]}</Link>}
            {technology && <Link href={url({ ...current, tecnologia: "" })}>× {groups.find(group => group.slug === technology)?.name}</Link>}
            {search && <Link href={url({ ...current, q: "" })}>× Búsqueda: {search}</Link>}
          </div>
          <div className={s.toolbar}>
            <p aria-live="polite">{results.length === 1 ? "1 producto" : results.length + " productos"}</p>
            <div className={s.toolbarActions}>
              <Link href={url({ ...current, vista: "" })} aria-label="Ver en cuadrícula" aria-current={!view ? "true" : undefined} className={s.viewButton}>▦</Link>
              <Link href={url({ ...current, vista: "lista" })} aria-label="Ver en lista" aria-current={view ? "true" : undefined} className={s.viewButton}>☷</Link>
              <CatalogSort category={category} technology={technology} view={view} order={order} pageSize={pageSize} search={search}/>
            </div>
          </div>
          {shown.length ? <div className={view ? s.list : s.grid}>{shown.map(product => <article className={s.cardWrap} key={product.slug}><FavoriteButton slug={product.slug} name={product.name}/><Link className={s.card} href={"/productos/" + product.slug}>
            <div className={s.visual}>{product.image ? <Image src={product.image.url} alt="" width={1600} height={1600} unoptimized className={s.productImage} /> : <span aria-hidden="true">{product.categories.some(item => item.slug === "insumos") ? "Insumos" : "MJ CREART"}</span>}</div>
            <div className={s.cardCopy}><small>{product.group}</small><h2>{product.name}</h2><p>{product.spec}</p><p className={s.stock}>{stockLabel(product.stock)}</p><span>Ver producto ↗</span></div>
          </Link></article>)}</div> : <div className={s.empty}><h2>No encontramos productos</h2><p>Prueba con otra categoría o limpia los filtros.</p><Link href="/catalogo">Ver todos los productos</Link></div>}
          {pages > 1 && <nav className={s.pagination} aria-label="Páginas del catálogo">{Array.from({ length: pages }, (_, index) => <Link href={url({ ...current, pagina: String(index + 1) })} aria-current={page === index + 1 ? "page" : undefined} key={index}>{index + 1}</Link>)}</nav>}
        </section>
      </div>
    </main>
    <Footer company={company}/>
  </div>;
}
