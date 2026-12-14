import React from 'react';
import { FileCard, Route, Routes } from '@instinct/files';
import { SiteProvider, StoreProvider, useSite } from './site';
import { Bar } from './ui';
import { Home } from './pages/Home';
import { Repair } from './pages/Repair';
import { Track } from './pages/Track';
import { Market } from './pages/Market';
import { Technicians } from './pages/Technicians';
import { Dashboard } from './pages/Dashboard';
import { Pricing } from './pages/Pricing';

function Shell() {
    const { lang, dir, theme } = useSite();
    return (
        <FileCard lang={lang} dir={dir}>
            <div className="gz" data-theme={theme} dir={dir} lang={lang}>
                <Bar />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/repair" element={<Repair />} />
                    <Route path="/track" element={<Track />} />
                    <Route path="/market" element={<Market />} />
                    <Route path="/technicians" element={<Technicians />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/pricing" element={<Pricing />} />
                    <Route path="*" element={<Home />} />
                </Routes>
            </div>
        </FileCard>
    );
}

export function App() {
    return (
        <SiteProvider>
            <StoreProvider>
                <Shell />
            </StoreProvider>
        </SiteProvider>
    );
}
