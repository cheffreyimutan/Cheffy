import { Ic } from './Icons';
import { GemMedia } from './GemGlyph';
import { shopeeUrl, withUtm } from '../data';

// A missing or zero price stays blank — never ₱0 or a "price TBA" placeholder.
function knownPrice(value) {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function peso(n) {
  return `₱${Math.round(n).toLocaleString('en-PH')}`;
}

export function ProductCard({ p }) {
  const tagColor = { Bestseller: 'var(--magenta)', New: 'var(--cyan)', Starter: 'var(--gold)' }[p.tag] || 'var(--magenta)';
  const rawUrl = p.shopeePath ? `https://shopee.ph/${p.shopeePath}` : shopeeUrl;
  const productUrl = withUtm(rawUrl, `product_card_${p.id}`);
  const price = knownPrice(p.price);
  const was = knownPrice(p.was);
  const soldOut = p.stock === 'Sold out';
  return (
    <article className="card" itemScope itemType="https://schema.org/Product">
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
            <span>{peso(price)}</span>
            {was != null && was > price && <span className="card__price-was">{peso(was)}</span>}
            <meta itemProp="priceCurrency" content="PHP"/>
            <meta itemProp="price" content={price}/>
          </p>
        )}
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-soft)', lineHeight: 1.5, minHeight: 40 }} itemProp="description">{p.blurb}</p>
        {!soldOut && <p className="card__trust">Ships nationwide · secure checkout on Shopee</p>}
        {soldOut ? (
          <span className="card__soldout" role="status">Sold out</span>
        ) : (
          <a className="btn btn--neon btn--sm btn--block" href={productUrl} target="_blank" rel="noopener" style={{ marginTop: 'auto', textDecoration: 'none' }}>
            Shop on Shopee <Ic.arrow width="15" height="15"/>
          </a>
        )}
      </div>
    </article>
  );
}
