import React, { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';

// Standalone stand-in for the Files host runtime: a real history router plus the card wrapper.

type Nav = { pathname: string; navigate: (to: string) => void };
const LocationContext = createContext<Nav>({ pathname: '/', navigate: () => undefined });

function normalize(pathname: string) {
    return pathname.replace(/\/+$/, '') || '/';
}

function isPrefix(base: string, current: string) {
    return base === '/' || current === base || current.startsWith(`${base}/`);
}

function score(pattern: string, pathname: string): number | null {
    const current = normalize(pathname);
    if (pattern === '*') return 0;
    const target = normalize(pattern);
    if (target === current) return 1000;
    return isPrefix(target, current) ? 500 + target.split('/').length : null;
}

export function FileRouter({ children }: { children: ReactNode }) {
    const [pathname, setPathname] = useState(() => normalize(window.location.pathname));
    useEffect(() => {
        const onPop = () => setPathname(normalize(window.location.pathname));
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);
    const navigate = (to: string) => {
        const next = normalize(to);
        if (next === pathname) return;
        window.history.pushState({}, '', to);
        setPathname(next);
        window.scrollTo(0, 0);
    };
    return <LocationContext.Provider value={{ pathname, navigate }}>{children}</LocationContext.Provider>;
}

export function useLocation() {
    const { pathname } = useContext(LocationContext);
    return { pathname, search: '', hash: '' };
}

export function useNavigate() {
    return useContext(LocationContext).navigate;
}

type RouteProps = { path?: string; element?: ReactNode; index?: boolean };

export function Route(_props: RouteProps) {
    return null;
}

export function Routes({ children }: { children: ReactNode }) {
    const { pathname } = useContext(LocationContext);
    const routes = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<RouteProps>[];
    let best: { route: React.ReactElement<RouteProps>; score: number } | undefined;
    for (const route of routes) {
        const value = route.props.index
            ? (normalize(pathname) === '/' ? 1000 : null)
            : score(route.props.path ?? '/', pathname);
        if (value !== null && (!best || value > best.score)) best = { route, score: value };
    }
    return <>{best?.route.props.element ?? null}</>;
}

export function Link({ to, children, onClick, ...rest }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
    const navigate = useNavigate();
    return (
        <a
            href={to}
            {...rest}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                navigate(to);
            }}
        >
            {children}
        </a>
    );
}

export function FileCard({ children, lang, dir }: { children: ReactNode; lang?: string; dir?: string }) {
    useEffect(() => {
        if (lang) document.documentElement.lang = lang;
        if (dir) document.documentElement.dir = dir;
    }, [lang, dir]);
    return <div className="file-card" lang={lang} dir={dir}>{children}</div>;
}

export function NavLink({ to, children, end, className, ...rest }: { to: string; children: ReactNode; end?: boolean } & AnchorHTMLAttributes<HTMLAnchorElement>) {
    const { pathname } = useLocation();
    const current = normalize(pathname);
    const target = normalize(to);
    const active = end ? current === target : isPrefix(target, current);
    return (
        <Link to={to} className={className} aria-current={active ? 'page' : undefined} {...rest}>
            {children}
        </Link>
    );
}
