"use client";

import { useSyncExternalStore } from "react";

const key = "mjcreart-favorites";
const eventName = "mjcreart-favorites-change";
const empty = "[]";

function snapshot() {
  try { return localStorage.getItem(key) || empty; } catch { return empty; }
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(eventName, callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener(eventName, callback); };
}
export function useFavorites() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => empty);
  let favorites: string[] = [];
  try {
    const value = JSON.parse(raw);
    if (Array.isArray(value)) favorites = value.filter(item => typeof item === "string");
  } catch { /* Ignore malformed saved data. */ }
  function toggle(slug: string) {
    const next = favorites.includes(slug) ? favorites.filter(item => item !== slug) : [...favorites, slug];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(eventName));
    } catch {
      window.alert("No se pudo guardar el favorito en este navegador.");
    }
  }
  return { favorites, toggle };
}
