"use client";

import Image from "next/image";
import { useState } from "react";
import type { PublicImage } from "./publicProduct";
import s from "./catalog.module.css";

export default function ProductGallery({ images }: { images: PublicImage[] }) {
  const [selected, setSelected] = useState(0);
  return <div className={s.gallery}>
    <div className={s.detailVisual}>{images.length ? <Image src={images[selected].url} alt={images[selected].alt} width={1600} height={1600} unoptimized className={s.productImage}/> : <span>MJ CREART</span>}</div>
    {images.length > 1 && <div className={s.thumbnails} aria-label="Imágenes del producto">{images.map((image, index) => <button key={image.url + index} type="button" onClick={() => setSelected(index)} aria-label={`Ver imagen ${index + 1} de ${images.length}`} aria-pressed={index === selected}><Image src={image.url} alt="" width={96} height={96} unoptimized/></button>)}</div>}
  </div>;
}
