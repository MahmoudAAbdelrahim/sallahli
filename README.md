# صلّحلي — Sallahli

منصة صيانة الأجهزة في أسيوط: طلب صيانة، تتبع الحالة، ضمان مكتوب، سوق قطع، ولوحة للفني.
Device repair platform: repair requests, status tracking, written warranty, parts marketplace, technician dashboard.

- Live: https://sallahli.vercel.app
- Arabic (RTL) and English (LTR), light and dark themes, phone first.
- Demo build: sample data only, no backend, orders live in the page.

## Run locally

    npm install
    npm run dev      # http://localhost:5173
    npm run build    # static build in dist/

Deploys to Vercel as a static Vite build; `vercel.json` rewrites every path to `index.html`.
