import Image, { getImageProps } from 'next/image';
import type { CSSProperties } from 'react';
import logo from '../../public/images/brand/iran-unfolded-logo.png';

/** Preserve the supplied color mark and theme the lettering without changing its shape. */
export function BrandLogo() {
  const mask = getImageProps({ src: logo, alt: '', width: 160, height: 53 }).props.src;
  return <span className="brand-logo" style={{ '--brand-logo-mask': `url("${mask}")` } as CSSProperties}><Image className="brand-logo-artwork" src={logo} alt="Iran Unfolded" sizes="(max-width: 360px) 100px, (max-width: 700px) 120px, 160px"/></span>;
}
