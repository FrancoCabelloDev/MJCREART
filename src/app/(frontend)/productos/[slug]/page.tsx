import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "../../../../shared/components/SiteHeader";
import Footer from "../../../../features/home/components/Footer";
import { getPublicCompany } from "../../../../features/company/getPublicCompany";
import { getPublicCatalog } from "../../../../features/catalog/getPublicCatalog";
import { productQuote, stockLabel } from "../../../../features/catalog/publicProduct";
import ProductGallery from "../../../../features/catalog/ProductGallery";
import FavoriteButton from "../../../../features/catalog/FavoriteButton";
import s from "../../../../features/catalog/catalog.module.css";

export const dynamic = "force-dynamic";
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [{ products }, company] = await Promise.all([getPublicCatalog(), getPublicCompany()]);
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  const category = product.categories[0];
  const images = [...(product.image ? [product.image] : []), ...product.gallery];
  return <div className={s.shell}>
    <SiteHeader company={company}/>
    <main className={s.container}>
      <nav className={s.breadcrumb} aria-label="Ruta de navegación"><Link href="/">Inicio</Link> <span>›</span> <Link href={category ? "/catalogo?categoria=" + category.slug : "/catalogo"}>{category?.name || "Catálogo"}</Link> <span>›</span> {product.name}</nav>
      <div className={s.detail}>
        <ProductGallery images={images}/>
        <div className={s.detailCopy}><p>{product.group}</p><h1>{product.name}</h1>{product.code && <p className={s.code}>Código: {product.code}</p>}{product.spec && <strong>{product.spec}</strong>}<p>{product.description}</p><p className={s.stock}>{stockLabel(product.stock)}</p>{product.price !== null && <p className={s.price}>{new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(product.price)}</p>}<div className={s.detailActions}><a className={s.quote} href={productQuote(product, company.whatsappNumber)}>Consultar por WhatsApp ↗</a><FavoriteButton slug={product.slug} name={product.name}/></div><p className={s.note}>Consulta las características y disponibilidad con un asesor.</p></div>
      </div>
    </main>
    <Footer company={company}/>
  </div>;
}
