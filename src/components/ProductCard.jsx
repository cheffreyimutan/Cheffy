import { Ic } from './Icons';
import { GemMedia } from './GemGlyph';
import { productShopeeUrl, withUtm, knownPrice, formatPeso } from '../data';
import { PromoProductCallout } from './Promo';

export function ProductCard({ p }) {
  const tagColor = { Bestseller: 'var(--magenta)', New: 'var(--cyan)', Starter: 'var(--gold)' }[p.tag] || 'var(--magenta)';
  const productUrl = withUtm(productShopeeUrl(p), `product_card_${p.id}`);
  const price = knownPrice(p.price);
  const was = knownPrice(p.was);
  const soldOut = p.stock === 'Sold out';
  return (
    <article className="card" itemScope itemType="https://schema.org/Product" data-product-name={p.name} data-price-php={price ?? ''}>
      <div className="card__media">
        <GemMedia p={p}/>
        {p.tag && (
          <span className="badge-glow" style={{ position: 'absolute', top: 12, left: 12, boxShadow: `inset 0 0 0 1px rgba(255,255,255,.18)`, color: '#fff' }}>
            <span style={{ color: tagColor, marginRight: 6 }}>●</span>{p.tag}
          </span>
        )}
      </div>
      <div className="card__body">
        <div className="card__intent">
          {p.intent} · {p.cat.replace(' & ', ' / ')}
          {p.stock !== 'In stock' && <span className="card__stock-badge">{p.stock}</span>}
        </div>
        <div className="card__name" itemProp="name">{p.name}</div>
        {price != null && (
          <p className="card__price">
            <span>{formatPeso(price)}</span>
            {was != null && was > price && <span className="card__price-was">{formatPeso(was)}</span>}
            <meta itemProp="priceCurrency" content="PHP"/>
            <meta itemProp="price" content={price}/>
          </p>
        )}
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-soft)', lineHeight: 1.5, minHeight: 40 }} itemProp="description">{p.blurb}</p>
        {!soldOut && <p className="card__trust">Ships nationwide · secure checkout on Shopee</p>}
        {soldOut ? (
          <span className="card__soldout" role="status">Sold out</span>
        ) : (
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <PromoProductCallout product={p}/>
            <a
              className="btn btn--neon btn--sm btn--block"
              href={productUrl}
              target="_blank"
              rel="noopener"
              data-platform="shopee"
              data-placement="product_card"
              data-product-name={p.name}
              data-price-php={price ?? ''}
              style={{ textDecoration: 'none' }}
            >
              Shop on Shopee <Ic.arrow width="15" height="15"/>
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
