import { entries } from "../home/data/content";

export type Product = {
  slug: string;
  name: string;
  category: "impresoras" | "insumos" | "otros";
  group: string;
  description: string;
  spec?: string;
  image?: string;
};

export const slugify = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const products: Product[] = [
  ...entries.map((entry): Product => ({
    slug: slugify(entry.name), name: entry.name,
    category: ["Sublimación", "DTF", "UV"].includes(entry.line) ? "impresoras" : "otros",
    group: entry.line, description: entry.description, spec: entry.spec, image: entry.image,
  })),
  { slug: "tinta-dtf", name: "Tinta DTF", category: "insumos", group: "Tintas DTF", description: "Consulta las presentaciones y la compatibilidad de tinta DTF con tu equipo." },
  { slug: "tinta-sublimacion", name: "Tinta para sublimación", category: "insumos", group: "Tintas de sublimación", description: "Consulta las presentaciones y la compatibilidad de tinta para sublimación con tu equipo." },
  { slug: "poliamida", name: "Poliamida", category: "insumos", group: "Poliamida", description: "Consulta las presentaciones disponibles de poliamida para tus trabajos textiles." },
];

export const categoryLabels = { impresoras: "Impresoras", insumos: "Insumos", otros: "Otros equipos" } as const;
