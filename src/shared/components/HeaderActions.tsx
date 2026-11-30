"use client";

import { useEffect, useRef, useState } from "react";
import { useFavorites } from "../../features/catalog/favorites";
import s from "./SiteHeader.module.css";

export default function HeaderActions() {
  const dialog = useRef<HTMLDialogElement>(null);
  const favoritesDialog = useRef<HTMLDialogElement>(null);
  const { favorites, toggle } = useFavorites();
  const [savedProducts, setSavedProducts] = useState<{ slug: string; name: string; image?: { url?: string | null } | null }[]>([]);
  const [favoriteStatus, setFavoriteStatus] = useState<"ready" | "loading" | "error">("ready");
  const favoriteKey = JSON.stringify(favorites);
  useEffect(() => {
    const controller = new AbortController();
    const slugs: string[] = JSON.parse(favoriteKey);
    if (!slugs.length) { setSavedProducts([]); setFavoriteStatus("ready"); return () => controller.abort(); }
    setFavoriteStatus("loading");
    Promise.all(slugs.map(async slug => {
      const query = new URLSearchParams({ "where[slug][equals]": slug, depth: "1", limit: "1" });
      const response = await fetch(`/api/products?${query}`, { signal: controller.signal });
      if (!response.ok) throw new Error('No se pudieron cargar los favoritos.');
      const result = await response.json();
      return result.docs?.[0] || null;
    })).then(items => { if (!controller.signal.aborted) { setSavedProducts(items.filter(Boolean)); setFavoriteStatus("ready"); } }).catch(() => { if (!controller.signal.aborted) { setSavedProducts([]); setFavoriteStatus("error"); } });
    return () => controller.abort();
  }, [favoriteKey]);
  return <div className={s.actions}>
    <button className={s.icon} aria-label="Buscar productos" onClick={() => dialog.current?.showModal()}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
    </button>
    <button className={s.icon} aria-label={`Abrir favoritos, ${savedProducts.length} productos`} onClick={() => favoritesDialog.current?.showModal()}>
      <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M20.8 4.9a5.4 5.4 0 0 0-7.6 0L12 6.1l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.5a5.4 5.4 0 0 0 0-7.6Z"/></svg>
      <span className={s.count} aria-hidden="true">{savedProducts.length}</span>
    </button>
    <dialog ref={favoritesDialog} className={s.favoritesDialog} aria-labelledby="favorites-title" onClick={event => { if (event.target === favoritesDialog.current) favoritesDialog.current.close(); }}>
      <div className={s.favoritesHeader}>
        <h2 id="favorites-title">Mis favoritos</h2>
        <button className={s.close} aria-label="Cerrar favoritos" onClick={() => favoritesDialog.current?.close()}>×</button>
      </div>
      <div className={s.favoritesContent}>
        {favoriteStatus === "loading" ? <p>Cargando favoritos…</p> : favoriteStatus === "error" ? <p>No se pudieron cargar los favoritos. Inténtalo de nuevo al recargar la página.</p> : savedProducts.length ? savedProducts.map(product => <div className={s.favoriteRow} key={product.slug}>
          <div className={s.favoritePlaceholder} aria-hidden="true">{product.image?.url ? <img src={product.image.url} alt="" className={s.favoriteImage}/> : "MJ"}</div>
          <a className={s.favoriteName} href={"/productos/" + product.slug}>{product.name}</a>
          <a className={s.productLink} href={"/productos/" + product.slug}>Ver producto</a>
          <button className={s.removeFavorite} aria-label={"Quitar " + product.name + " de favoritos"} onClick={() => toggle(product.slug)}>×</button>
        </div>) : <div className={s.favoritesEmpty}><p>Aún no tienes productos favoritos.</p><a href="/catalogo">Explorar catálogo ↗</a></div>}
      </div>
    </dialog>
    <dialog ref={dialog} className={s.searchDialog} aria-labelledby="search-title" onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <button className={s.close} aria-label="Cerrar búsqueda" onClick={() => dialog.current?.close()}>×</button>
      <h2 id="search-title">Buscar productos</h2>
      <form action="/catalogo" className={s.searchForm}>
        <label htmlFor="header-search">Nombre o tecnología</label>
        <input id="header-search" name="q" placeholder="Ej. impresora DTF" required autoFocus/>
        <button type="submit">Buscar</button>
      </form>
    </dialog>
  </div>;
}
