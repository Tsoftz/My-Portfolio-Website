import designs from '../data/designs.json';

export default function DtcMetaAds({ onOpen }) {
  const ads = designs.filter((design) => design.category === 'DTC Meta Ads');

  return (
    <section className="dtc-section section" id="dtc-ads" aria-labelledby="dtc-heading">
      <div className="container">
        <div className="dtc-heading-row reveal">
          <div>
            <span className="eyebrow">Beauty · Direct-to-consumer</span>
            <h2 id="dtc-heading">DTC Meta Ads.</h2>
          </div>
          <p>
            Benefit-led creative concepts for beauty and personal care, built around
            fast recognition, product proof and scroll-stopping composition.
          </p>
        </div>
        <div className="dtc-grid">
          {ads.map((ad, index) => (
            <button
              className="dtc-card reveal"
              type="button"
              key={ad.id}
              onClick={() => onOpen(ad.id)}
              aria-label={`View ${ad.title}`}
              style={{ '--dtc-delay': `${(index % 3) * 70}ms` }}
            >
              <div className="dtc-art">
                <span className="dtc-format">4:5 · Meta feed</span>
                <img src={ad.thumb} alt={ad.title} loading="lazy" />
              </div>
              <div className="dtc-card-meta">
                <div>
                  <h3>{ad.title}</h3>
                  <p>{ad.subcategory}</p>
                </div>
                <span aria-hidden="true">↗</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
