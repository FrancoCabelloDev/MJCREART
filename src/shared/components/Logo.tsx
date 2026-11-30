import brandLogo from "../../assets/images/logo-mj-creart.webp";
import s from "./Logo.module.css";

export default function Logo({ footer = false, image }: { footer?: boolean; image?: { url: string; alt: string } | null }) {
  return <a href="/#inicio" className={footer ? s.footerLogo : s.logo} aria-label="MJ CREART, inicio">
    {image && !image.url.includes('logo-mj-creart.webp') ? <img src={image.url} alt=""/> :
    <svg viewBox="0 0 441 350" aria-hidden="true" focusable="false">
      <svg x="60" y="0" width="321" height="258" viewBox="0 0 441 354" overflow="hidden">
        <image href={image?.url || brandLogo.src} width="441" height="440" />
      </svg>
      <svg y="274" width="441" height="76" viewBox="0 364 441 76" overflow="hidden">
        <image href={image?.url || brandLogo.src} width="441" height="440" />
      </svg>
    </svg>}
  </a>;
}
