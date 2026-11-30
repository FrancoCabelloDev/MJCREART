"use client";

import { useFavorites } from "./favorites";
import s from "./catalog.module.css";

export default function FavoriteButton({ slug, name }: { slug: string; name: string }) {
  const { favorites, toggle } = useFavorites();
  const selected = favorites.includes(slug);
  return <button className={s.favoriteButton} onClick={() => toggle(slug)} aria-pressed={selected} aria-label={selected ? "Quitar " + name + " de favoritos" : "Añadir " + name + " a favoritos"}>
    <svg width="21" height="21" viewBox="0 0 24 24" fill={selected ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M20.8 4.9a5.4 5.4 0 0 0-7.6 0L12 6.1l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.5a5.4 5.4 0 0 0 0-7.6Z"/></svg>
  </button>;
}
