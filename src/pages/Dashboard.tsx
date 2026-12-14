import React from 'react';
import { Link } from '@instinct/files';
import { l, STAGES, useSite, useStore, type Stage } from '../site';
import { DEVICE_NAMES, FAULT_NAMES } from '../data';
import { Btn, Section } from '../ui';
import { IconBadge, IconCheck, IconShield } from '../art';

const STOCK = [
    { name: l('شاشة iPhone 13 أصلية', 'iPhone 13 original screen'), qty: 4, price: 3400 },
    { name: l('بطارية iPhone 12', 'iPhone 12 battery'), qty: 11, price: 950 },
    { name: l('شاشة Lenovo IdeaPad 15.6', 'Lenovo IdeaPad 15.6 screen'), qty: 2, price: 2200 },
    { name: l('بطارية لابتوب Dell', 'Dell laptop battery'), qty: 6, price: 1400 },
    { name: l('كيبورد HP 250 G8', 'HP 250 G8 keyboard'), qty: 9, price: 700 },
];

const INVOICES = [
    { code: 'INV-118', name: l('شاشة iPhone 13', 'iPhone 13 screen'), amount: 1250, paid: true },
    { code: 'INV-117', name: l('بطارية لابتوب Dell', 'Dell laptop battery'), amount: 1400, paid: true },
    { code: 'INV-116', name: l('تنظيف وتبريد', 'Cleaning and cooling'), amount: 450, paid: false },
];

export function Dashboard() {
    const { t } = useSite();
    const { requests, setStage, select } = useStore();

    const counts = {
        today: requests.length,
        inspecting: requests.filter((item) => item.stage === 1).length,
        ready: requests.filter((item) => item.stage === 3).length,
        revenue: 8400,
    };

    return (
        <div className="gz-wrap">
            <Section label={l('لوحة الفني', 'Technician dashboard')} title={l('ورشة النور · أسيوط', 'Al Nour workshop · Assiut')} intro={l('شاشة واحدة للطلبات والمخزون والفواتير. أي تغيير في الحالة بيظهر فورًا في صفحة تتبع العميل. ده عرض تجريبي ببيانات وهمية.', 'One screen for requests, stock and invoices. Any status change shows immediately on the customer tracking page. This is a demo view with sample data.')}>
                <div className="gz-stats">
                    <div className="gz-stat"><b>{counts.today}</b><span>{t(l('طلبات مفتوحة', 'Open requests'))}</span></div>
                    <div className="gz-stat"><b>{counts.inspecting}</b><span>{t(l('تحت الفحص', 'Under inspection'))}</span></div>
                    <div className="gz-stat"><b>{counts.ready}</b><span>{t(l('جاهزة للاستلام', 'Ready for pickup'))}</span></div>
                    <div className="gz-stat"><b>{counts.revenue.toLocaleString('en-US')}</b><span>{t(l('إيراد الشهر (جنيه)', 'Revenue this month (EGP)'))}</span></div>
                </div>

                <div className="gz-card">
                    <div className="gz-row">
                        <p className="gz-kicker">{t(l('الطلبات', 'Requests'))}</p>
                        <p className="gz-small">{t(l('قدّم الحالة وشوفها بتتحدث في صفحة التتبع.', 'Move a status and watch it change on the tracking page.'))}</p>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="gz-table">
                            <thead>
                                <tr>
                                    <th>{t(l('الطلب', 'Code'))}</th>
                                    <th>{t(l('العميل', 'Customer'))}</th>
                                    <th>{t(l('الجهاز', 'Device'))}</th>
                                    <th>{t(l('الحالة', 'Status'))}</th>
                                    <th>{t(l('التقدير', 'Estimate'))}</th>
                                    <th>{t(l('تحريك', 'Move'))}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.map((request) => (
                                    <tr key={request.code}>
                                        <td className="is-num">{request.code}</td>
                                        <td>{t(request.customer)}<br /><span className="gz-small">{t(request.area)}</span></td>
                                        <td>{t(DEVICE_NAMES[request.deviceKey])}<br /><span className="gz-small">{request.brand} · {t(FAULT_NAMES[request.faultKey])}</span></td>
                                        <td><span className={`gz-status${request.stage === 3 ? ' is-ready' : ' is-now'}`}>{t(STAGES[request.stage])}</span></td>
                                        <td className="is-num"><bdi>{`${request.estimate[0].toLocaleString('en-US')}–${request.estimate[1].toLocaleString('en-US')}`}</bdi></td>
                                        <td>
                                            <div className="gz-actions" style={{ gap: '6px' }}>
                                                <Btn
                                                    small
                                                    variant="ghost"
                                                    disabled={request.stage === 3}
                                                    onClick={() => setStage(request.code, Math.min(3, request.stage + 1) as Stage)}
                                                >
                                                    {t(l('التالي', 'Next'))}
                                                </Btn>
                                                <Link to="/track" className="gz-btn is-ghost is-small" onClick={() => select(request.code)}>{t(l('تتبع', 'Track'))}</Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="gz-two">
                    <div className="gz-card">
                        <p className="gz-kicker">{t(l('المخزون', 'Stock'))}</p>
                        <table className="gz-table">
                            <thead>
                                <tr><th>{t(l('القطعة', 'Part'))}</th><th>{t(l('العدد', 'Qty'))}</th><th>{t(l('السعر', 'Price'))}</th></tr>
                            </thead>
                            <tbody>
                                {STOCK.map((item) => (
                                    <tr key={item.name.en}>
                                        <td>{t(item.name)}{item.qty <= 4 ? <span className="gz-status is-now" style={{ marginInlineStart: '6px' }}>{t(l('قليل', 'Low'))}</span> : null}</td>
                                        <td className="is-num">{item.qty}</td>
                                        <td className="is-num">{item.price.toLocaleString('en-US')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="gz-card">
                        <p className="gz-kicker">{t(l('الفواتير', 'Invoices'))}</p>
                        <table className="gz-table">
                            <thead>
                                <tr><th>{t(l('الفاتورة', 'Invoice'))}</th><th>{t(l('المبلغ', 'Amount'))}</th><th>{t(l('الحالة', 'Status'))}</th></tr>
                            </thead>
                            <tbody>
                                {INVOICES.map((invoice) => (
                                    <tr key={invoice.code}>
                                        <td>{invoice.code}<br /><span className="gz-small">{t(invoice.name)}</span></td>
                                        <td className="is-num">{invoice.amount.toLocaleString('en-US')}</td>
                                        <td>
                                            {invoice.paid
                                                ? <span className="gz-status is-ready"><IconCheck size={12} />{t(l('مدفوعة', 'Paid'))}</span>
                                                : <span className="gz-status">{t(l('مستحقة', 'Due'))}</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="gz-divider" />
                        <p className="gz-small"><IconShield size={13} /> {t(l('الاشتراك الشهري 350 جنيه · متجدد 1 يناير', 'Monthly subscription 350 EGP · renews 1 January'))}</p>
                        <p className="gz-small"><IconBadge size={13} /> {t(l('شارة الفني الموثّق فعّالة', 'Verified technician badge active'))}</p>
                    </div>
                </div>
            </Section>
        </div>
    );
}
