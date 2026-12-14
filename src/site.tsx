import React from 'react';

export type L = { ar: string; en: string };
export const l = (ar: string, en: string): L => ({ ar, en });

export type Lang = 'ar' | 'en';
export type Theme = 'light' | 'dark';

type SiteValue = {
    lang: Lang;
    theme: Theme;
    dir: 'rtl' | 'ltr';
    setLang: (lang: Lang) => void;
    setTheme: (theme: Theme) => void;
    t: (value: L) => string;
};

const SiteContext = React.createContext<SiteValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
    const [lang, setLang] = React.useState<Lang>(() => {
        try {
            const stored = window.localStorage.getItem('sallahli.lang');
            if (stored === 'ar' || stored === 'en') return stored;
        } catch (error) { /* private mode */ }
        return 'ar';
    });
    const [theme, setTheme] = React.useState<Theme>(() => {
        try {
            const stored = window.localStorage.getItem('sallahli.theme');
            if (stored === 'light' || stored === 'dark') return stored;
        } catch (error) { /* private mode */ }
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });
    const changeLang = React.useCallback((next: Lang) => {
        setLang(next);
        try { window.localStorage.setItem('sallahli.lang', next); } catch (error) { /* private mode */ }
        document.documentElement.lang = next;
        document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    }, []);
    const changeTheme = React.useCallback((next: Theme) => {
        setTheme(next);
        try { window.localStorage.setItem('sallahli.theme', next); } catch (error) { /* private mode */ }
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', next === 'dark' ? '#100c1e' : '#f3f1fb');
    }, []);
    const value: SiteValue = {
        lang,
        theme,
        dir: lang === 'ar' ? 'rtl' : 'ltr',
        setLang: changeLang,
        setTheme: changeTheme,
        t: (text: L) => text[lang],
    };
    return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
    const value = React.useContext(SiteContext);
    if (!value) throw new Error('useSite must be used inside SiteProvider');
    return value;
}

/* ---------------- repair requests ---------------- */

export type Stage = 0 | 1 | 2 | 3;

export type Request = {
    code: string;
    deviceKey: string;
    brand: string;
    faultKey: string;
    note: string;
    customer: L;
    phone: string;
    area: L;
    pickup: 'home' | 'center' | 'office';
    estimate: [number, number];
    stage: Stage;
    createdAt: L;
    technician: L;
    rating: number;
    jobs: number;
    warrantyUntil: L;
    mine?: boolean;
};

export const STAGES: L[] = [
    l('تم الاستلام', 'Received'),
    l('تحت الفحص', 'Under inspection'),
    l('جاري الإصلاح', 'Being repaired'),
    l('جاهز للاستلام', 'Ready for pickup'),
];

const SEED: Request[] = [
    {
        code: 'GZ-4821',
        deviceKey: 'phone',
        brand: 'iPhone 13',
        faultKey: 'screen',
        note: l('الشاشة مكسورة من فوق واللمس شغال في النص بس.', 'The screen is cracked at the top and touch only works in the middle.'),
        customer: l('أحمد سيد', 'Ahmed Sayed'),
        phone: '0100 123 4567',
        area: l('الحي الأول', 'First district'),
        pickup: 'home',
        estimate: [900, 1400],
        stage: 2,
        createdAt: l('اليوم 9:40 ص', 'Today, 9:40 am'),
        technician: l('ورشة النور', 'Al Nour workshop'),
        rating: 4.8,
        jobs: 212,
        warrantyUntil: l('15 مارس 2027', '15 March 2027'),
    },
    {
        code: 'GZ-4822',
        deviceKey: 'laptop',
        brand: 'Lenovo IdeaPad 3',
        faultKey: 'battery',
        note: l('البطارية بتخلص في نص ساعة والجهاز بيسخن.', 'The battery lasts 30 minutes and the machine runs hot.'),
        customer: l('منة الله حسن', 'Mennatallah Hassan'),
        phone: '0111 884 2200',
        area: l('الوليدية', 'Walidiya'),
        pickup: 'center',
        estimate: [900, 1500],
        stage: 1,
        createdAt: l('اليوم 11:05 ص', 'Today, 11:05 am'),
        technician: l('ورشة النور', 'Al Nour workshop'),
        rating: 4.8,
        jobs: 212,
        warrantyUntil: l('20 مارس 2027', '20 March 2027'),
    },
    {
        code: 'GZ-4823',
        deviceKey: 'tablet',
        brand: 'Samsung Tab A8',
        faultKey: 'charging',
        note: l('مش بيشحن خالص من امبارح.', 'It has not charged at all since yesterday.'),
        customer: l('مصطفى عبد الله', 'Mostafa Abdallah'),
        phone: '0122 507 7788',
        area: l('الأربعين', 'Al Arbaaeen'),
        pickup: 'office',
        estimate: [350, 650],
        stage: 3,
        createdAt: l('أمس 6:20 م', 'Yesterday, 6:20 pm'),
        technician: l('ورشة النور', 'Al Nour workshop'),
        rating: 4.8,
        jobs: 212,
        warrantyUntil: l('18 مارس 2027', '18 March 2027'),
    },
    {
        code: 'GZ-4824',
        deviceKey: 'monitor',
        brand: 'Dell 22"',
        faultKey: 'power',
        note: l('الشاشة مش بتفتح، اللمبة البرتقالي بس.', 'The screen will not turn on, only the orange light.'),
        customer: l('سارة إبراهيم', 'Sara Ibrahim'),
        phone: '0106 332 9010',
        area: l('الزهراء', 'Zahraa'),
        pickup: 'home',
        estimate: [500, 900],
        stage: 0,
        createdAt: l('اليوم 12:30 م', 'Today, 12:30 pm'),
        technician: l('ورشة النور', 'Al Nour workshop'),
        rating: 4.8,
        jobs: 212,
        warrantyUntil: l('—', '—'),
    },
];

type StoreValue = {
    requests: Request[];
    current: Request;
    select: (code: string) => void;
    add: (request: Request) => void;
    setStage: (code: string, stage: Stage) => void;
};

const StoreContext = React.createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
    const [requests, setRequests] = React.useState<Request[]>(SEED);
    const [currentCode, setCurrentCode] = React.useState<string>('GZ-4821');

    const value: StoreValue = {
        requests,
        current: requests.find((item) => item.code === currentCode) ?? requests[0],
        select: (code: string) => {
            const found = requests.find((item) => item.code.toUpperCase() === code.trim().toUpperCase());
            if (found) setCurrentCode(found.code);
        },
        add: (request: Request) => {
            setRequests((list) => [request, ...list]);
            setCurrentCode(request.code);
        },
        setStage: (code: string, stage: Stage) => {
            setRequests((list) => list.map((item) => (item.code === code ? { ...item, stage } : item)));
        },
    };

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
    const value = React.useContext(StoreContext);
    if (!value) throw new Error('useStore must be used inside StoreProvider');
    return value;
}
