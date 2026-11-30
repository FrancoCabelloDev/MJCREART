export type PublicImage = { url: string; alt: string }
export type PublicProduct = {
  slug: string; name: string; code: string | null; categories: { name: string; slug: string }[];
  group: string; groupSlug: string; description: string; spec: string | null;
  stock: number | null; price: number | null; image: PublicImage | null; gallery: PublicImage[];
  featured: boolean;
}
export const stockLabel = (stock: number | null) => stock === null ? 'Consultar disponibilidad' : stock === 0 ? 'Agotado' : `En stock: ${stock} ${stock === 1 ? 'unidad' : 'unidades'}`
export function productQuote(product: Pick<PublicProduct, 'name' | 'code'>, whatsappNumber: string) {
  const lines = ['Hola, MJ CREART. Quisiera consultar por el siguiente producto:', ...(product.code ? [`Código: ${product.code}`] : []), `Producto: ${product.name}`, '¿Podrían brindarme información y confirmar su disponibilidad?']
  return `https://wa.me/${whatsappNumber}?text=` + encodeURIComponent(lines.join('\n'))
}
