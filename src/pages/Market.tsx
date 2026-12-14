import React from 'react';
import { l, useSite } from '../site';
import { LISTINGS, LISTING_PHOTOS, MARKET_FILTERS } from '../data';
import { Btn, BtnLink, Section } from '../ui';
import { Glyph, IconBadge, IconCart, IconPin } from '../art';

export function ListingCard({ id }: { id: string }) {
    const { t } = useSite();
    const listing = LISTINGS.find((item) => item.id === id);
    if (!listing) return null;
    return (
        <article className="gz-card gz-listing">
            <div className="gz-listing-art">
                {LISTING_PHOTOS[listing.id]
                    ? <img src={LISTING_PHOTOS[listing.id]} alt={t(listing.title)} width={800} height={600} />
                    : <Glyph kind={listing.glyph} size={44} />}
            </div>
            <div className="gz-listing-head">
                <h4>{t(listing.title)}</h4>
                <span className="gz-price">{listing.price.toLocaleString('en-US')}<small>{t(l('ج', 'EGP'))}</small></span>
            </div>
            <div className="gz-listing-meta">
                <span>{t(listing.condition)}</span>
                <span>{t(listing.area)}</span>
            </div>
            <div className="gz-listing-meta">
                <span className={listing.verified ? 'gz-seller' : undefined}>
                    {listing.verified ? <IconBadge size={13} /> : null}
                    {t(listing.seller)}
                </span>
            </div>
        </article>
    );
}

export function Market() {
    const { t } = useSite();
    const [filter, setFilter] = React.useState('all');
    const shown = filter === 'all' ? LISTINGS : LISTINGS.filter((item) => item.group === filter);

    return (
        <div className="gz-wrap">
            <Section label={l('السوق', 'Marketplace')} title={l('أجهزة وقطع غيار في أسيوط.', 'Devices and parts in Assiut.')} intro={l('إعلانات من ورش ومستخدمين، بحالة وسعر مكتوبين. الورش الموثقة عدّت اختبار فني، والسعر النهائي بيتفق عليه قبل الشراء.', 'Listings from workshops and people, with the condition and price written down. Verified workshops have passed a technical test, and the final price is agreed before the purchase.')}>
                <div className="gz-filters" role="group" aria-label={t(l('تصفية الإعلانات', 'Filter listings'))}>
                    {MARKET_FILTERS.map((item) => (
                        <button
                            key={item.key}
                            type="button"
                            className="gz-filter"
                            aria-pressed={filter === item.key}
                            onClick={() => setFilter(item.key)}
                        >
                            {t(item.name)}
                        </button>
                    ))}
                </div>
                <p className="gz-small">{t(l(`${shown.length} إعلان معروض`, `${shown.length} listings shown`))}</p>
                <div className="gz-grid is-3">
                    {shown.map((listing) => <ListingCard key={listing.id} id={listing.id} />)}
                </div>
                <div className="gz-card is-panel">
                    <div className="gz-row">
                        <div>
                            <p className="gz-kicker"><IconCart size={16} /> {t(l('عندك جهاز للبيع؟', 'Have a device to sell?'))}</p>
                            <p className="gz-body">{t(l('الإعلان مجاني للأفراد، والورش بتدفع اشتراك شهري عشان تظهر بشارة موثقة وترتيب ممول.', 'Listing is free for individuals; workshops pay a monthly subscription for a verified badge and paid placement.'))}</p>
                        </div>
                        <BtnLink to="/technicians" small>{t(l('سجّل ورشتك', 'Register your workshop'))}</BtnLink>
                    </div>
                </div>
                <p className="gz-small">{t(l('كل الإعلانات والأسعار تجريبية لأغراض العرض، ومفيش شراء حقيقي على الموقع.', 'All listings and prices are demo data for this presentation, and no real purchase happens on the site.'))}</p>
            </Section>
        </div>
    );
}
