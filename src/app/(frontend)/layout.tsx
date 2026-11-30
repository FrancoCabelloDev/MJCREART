import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "MJ CREART | Maquinaria para impresión textil en Gamarra",
  description: "Explora maquinaria de sublimación, DTF, UV, calandras y corte láser. Cotiza equipos, insumos y servicios textiles con MJ CREART en Gamarra, Lima.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
