import Image from 'next/image';

/** Preserve the supplied color mark and theme the lettering without changing its shape. */
export function BrandLogo() {
  return <span className="brand-logo"><Image className="brand-logo-artwork" src="/images/brand/iran-unfolded-logo.png" alt="Iran Unfolded" width={1525} height={502} sizes="160px"/></span>;
}
