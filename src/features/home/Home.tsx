"use client";

import { useRef, useState } from "react";
import { whatsappHref, whatsappLabel, type PublicCompany, type PublicService } from "../company/publicCompany";
import { productGroups } from "./data/content";
import { productQuote, stockLabel, type PublicProduct } from "../catalog/publicProduct";
import Categories from "./components/Categories";
import Services from "./components/Services";
import Featured from "./components/Featured";
import Catalog from "./components/Catalog";
import Supplies from "./components/Supplies";
import Logo from "../../shared/components/Logo";
import Footer from "./components/Footer";
import s from "./home.module.css";

function SearchIcon() {
  return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/></svg>;
}
export default function Home({ products, company, services }: { products: PublicProduct[]; company: PublicCompany; services: PublicService[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<"search" | "menu" | "detail">("search");
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<PublicProduct | null>(null);
  const [filter, setFilter] = useState("Todos");
  const visible = products.filter(e => filter === "Todos" || e.groupSlug === filter || (filter === "Impresoras" && e.categories.some(c => c.slug === "impresoras")));
  const technologies = [...new Map(products.filter(p => p.categories.some(c => c.slug === "impresoras")).map(p => [p.groupSlug, { slug: p.groupSlug, name: p.group, image: products.find(item => item.groupSlug === p.groupSlug && item.image)?.image || null }])).values()].filter(c => c.slug);
  const featured = products.find(p => p.featured);
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const results = products.filter(e => normalize(e.name + " " + e.group + " " + (e.code || "")).includes(normalize(query)));
  function open(panel: "search" | "menu" | "detail") {
    setPanel(panel);
    if (panel === "search") setQuery("");
    if (!dialog.current?.open) dialog.current?.showModal();
    if (panel === "search") requestAnimationFrame(() => dialog.current?.querySelector("input")?.focus());
  }
  function inspect(entry: PublicProduct) {
    setDetail(entry);
    open("detail");
  }
  const navigation = [["Impresoras", "/catalogo?categoria=impresoras"], ["Insumos", "/catalogo?categoria=insumos"], ["Servicios", "/servicios"], ["Nosotros", "#nosotros"], ["Contacto", "/contacto"]];
  return <>
    <a className={s.skip} href="#categorias">Saltar al contenido</a>
    <nav className={s.categoryRail} aria-label="Categorías de productos">
      {productGroups.map(category => (
        <button key={category.title} aria-label={category.title}
          onClick={() => { window.location.href = category.title === "Insumos" ? "/catalogo?categoria=insumos" : category.title === "Impresoras" ? "/catalogo?categoria=impresoras" : "/catalogo?categoria=otros&tecnologia=" + (category.title === "Calandras" ? "calandras" : "corte-laser"); }}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d={category.icon}/>
          </svg>
          <span aria-hidden="true">{category.title}</span>
        </button>
      ))}
    </nav>
    <div className={s.utility}><a href={company.mapsURL}>{company.addressShort}</a> <span aria-hidden="true">·</span> <a href={whatsappHref(company.whatsappNumber)}>WhatsApp {whatsappLabel(company.whatsappNumber)}</a></div>
    <main className={s.main}>
      <section className={s.hero} id="inicio">
        <div aria-hidden="true" className={s.press} style={company.heroImage ? { backgroundImage: `linear-gradient(#0009,#0009), url(${JSON.stringify(company.heroImage.url)})` } : undefined}/>
        <header className={s.header}>
          <button className={s.menu} aria-label="Abrir menú" onClick={() => open("menu")}>☰</button>
          <Logo image={company.logo}/>
          <nav aria-label="Principal">{navigation.map(([label, href]) => <a href={href} key={href}>{label}</a>)}</nav>
          <button aria-label="Buscar en el catálogo" className={s.icon} onClick={() => open("search")}><SearchIcon/></button>
        </header>
        <div className={s.heroCopy}>
          <h1>{company.heroTitle}</h1>
          <p>{company.heroDescription}</p>
          <div className={s.actions}><a className={s.lightButton} href="/catalogo?categoria=impresoras">Explorar impresoras ↗</a><a href="#servicios">Cotizar un servicio ↗</a></div>
        </div>
      </section>
      <div className={s.wrap}>
        <Categories technologies={technologies}/>
        <Services services={services} company={company}/>
        {featured && <Featured featured={featured} inspect={inspect} whatsappNumber={company.whatsappNumber}/>}
        <Catalog filter={filter} setFilter={setFilter} visible={visible} technologies={technologies} inspect={inspect}/>
        <Supplies whatsappNumber={company.whatsappNumber}/>
      </div>
      <section className={s.about} id="nosotros"><div className={s.wrap}>
        <h2>{company.aboutTitle}</h2>
        <p>{company.aboutDescription}</p>
      </div></section>
    </main>
    <Footer company={company}/>
    <nav className={s.mobileBar} aria-label="Accesos rápidos"><a href="#inicio">Inicio</a><button onClick={() => open("search")}>Buscar</button><a href="#categorias">Categorías</a><a href="#catalogo">Catálogo</a></nav>
    <dialog ref={dialog} className={s.dialog} aria-labelledby="panel-heading" onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div><button className={s.close} onClick={() => dialog.current?.close()} aria-label="Cerrar">×</button>
      <h2 id="panel-heading">{panel === "search" ? "Buscar en el catálogo" : panel === "menu" ? "Menú" : detail?.name}</h2>
      {panel === "search" ? <><input aria-label="Buscar modelo o tecnología" placeholder="Buscar modelo o tecnología" value={query} onChange={e => setQuery(e.target.value)}/>{results.length ? results.map(e => <button className={s.row} key={e.name} onClick={() => inspect(e)}>{e.name} ↗</button>) : <p>Sin resultados para esta búsqueda.</p>}</> : panel === "menu" ? navigation.map(([label, href]) => <a className={s.row} key={href} href={href} onClick={() => dialog.current?.close()}>{label}</a>) : detail && <><strong>{detail.spec}</strong><p>{detail.description}</p><p>{stockLabel(detail.stock)}</p><a className={s.darkButton} href={productQuote(detail, company.whatsappNumber)}>Consultar por WhatsApp ↗</a><a className={s.row} href={"/productos/" + detail.slug}>Ver ficha del producto ↗</a></>}</div>
    </dialog>
  </>;
}
