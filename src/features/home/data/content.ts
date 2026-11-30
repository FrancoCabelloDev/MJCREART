export type Entry = { name: string; line: string; art: string; spec: string; description: string; image?: string };
export const entries: Entry[] = [
  { name: "ERKO EK-1802 TX PLUS", line: "Sublimación", art: "sheet", spec: "1,80 m · Doble cabezal", description: "Impresora de sublimación con doble cabezal, ancho de impresión de 1,80 m, sistema de secado con 14 ventiladores, alta velocidad de impresión en rollo continuo, colores vivos y capacidad para grandes volúmenes de producción textil de poliéster.", image: "/productos/sublimacion-ek-1802.webp" },
  { name: "ERKO EK-6002 TX PLUS", line: "DTF", art: "fold", spec: "60 cm · Rollo continuo", description: "Impresora DTF con cabezal de alta definición, unidad de aplicación de polvo adhesivo y túnel de secado integrados, impresión continua en rollo, ancho de trabajo de 60 cm, alta velocidad y colores vivos para producir transfers de excelente calidad.", image: "/productos/dtf-ek-6002.webp" },
  { name: "ERKO EK-9060", line: "UV", art: "stack", spec: "90 × 60 cm · Cama plana", description: "Impresora UV plana con área de impresión de 90 × 60 cm, cabezal de alta resolución, curado instantáneo por luz UV e impresión directa sobre madera, acrílico, metal, vidrio y cerámica, con succión por vacío para piezas de distintos grosores.", image: "/productos/uv-ek-9060.webp" },
  { name: "ERKO 1902TX", line: "Sublimación", art: "sheet", spec: "1,90 m · Hasta 40 m²/h", description: "Dos cabezales Epson i3200. La velocidad indicada corresponde al modo de cuatro pasadas." },
  { name: "ERKO 1904TX", line: "Sublimación", art: "sheet", spec: "4 cabezales · Hasta 110 m²/h", description: "Impresión textil y publicitaria con cuatro cabezales Epson i3200. Hasta 110 m²/h en tres pasadas." },
  { name: "ERKO 1904TX PRO", line: "Sublimación", art: "sheet", spec: "Hasta 115 m²/h · Tres pasadas", description: "Equipo de cuatro cabezales para gran formato con capacidad para trabajar con hasta 600 m de papel." },
  { name: "ERKO AJ 2008 TX PLUS", line: "Sublimación", art: "sheet", spec: "2 m · Carga jumbo", description: "Configuración industrial con cabezales Epson i3200-A1. Alcanza hasta 380 m²/h en una pasada." },
  { name: "ERKO PRO MAX 620 / 640", line: "DTF", art: "fold", spec: "Epson i3200 A1 · Humectación automática", description: "Familia de equipos DTF con extracción de humo, sistema de tensión y control de presión." },
  { name: "ERKO EK-3019", line: "Calandras", art: "ink", spec: "Transferencia térmica · Rodillos de teflón", description: "Calandra industrial con rodillos de teflón, control digital de temperatura y velocidad, ancho de trabajo amplio para telas grandes, sistema de enrollado automático, presión ajustable y estructura reforzada para un acabado uniforme en cada transferencia.", image: "/productos/calandra-ek-3019.webp" },
  { name: "Láser Pro Fanwen", line: "Corte láser", art: "stack", spec: "Cámara CCD · Banda transportadora", description: "Corte y grabado láser para textiles con cámara de escaneo CCD que sigue el estampado, banda transportadora automática, panel de control digital, alta precisión de corte, repetibilidad y funcionamiento continuo para producción industrial a gran escala.", image: "/productos/laser-pro.webp" },
];
export const featured = entries[1];
export const categories = [
  { title: "Sublimación", art: "sheet" },
  { title: "DTF", art: "fold" },
  { title: "UV", art: "stack" },
  { title: "Calandras", art: "ink" },
  { title: "Corte láser", art: "stack" },
];
export const productGroups = [
  { title: "Impresoras", icon: "M4 6h16v8H4z M7 14v6h10v-6 M7 10h2" },
  { title: "Calandras", icon: "M6 4h12a3 3 0 0 1 0 6H6a3 3 0 0 1 0-6z M6 14h12a3 3 0 0 1 0 6H6a3 3 0 0 1 0-6z" },
  { title: "Corte láser", icon: "M8 3h8l-1 6-3 3-3-3z M12 14v3 M4 21h16 M8 16l-2 2 M16 16l2 2" },
  { title: "Insumos", icon: "M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13z M8 15a4 4 0 0 0 4 4" },
];
export const services = [
  ["Diseño gráfico", "Preparación de diseños para sublimación."],
  ["Sublimación textil", "Telas en rollos o cortes de hasta 1,80 m."],
  ["Estampado DTF", "Estampados a color para prendas de algodón."],
  ["Corte láser", "Corte de piezas textiles siguiendo el diseño."],
];
export function whatsapp(message: string) {
  return "https://wa.me/51930285016?text=" + encodeURIComponent(message);
}
export function quoteModel(model: string) {
  return whatsapp("Hola, MJ CREART. Quisiera cotizar el equipo " + model + ". ¿Me confirman su configuración y disponibilidad?");
}
