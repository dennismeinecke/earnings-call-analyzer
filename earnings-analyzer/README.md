# 📊 Earnings Call Analyzer

> AI-powered earnings call intelligence — built with [Claude AI](https://www.anthropic.com) + Next.js

Paste any earnings call transcript and get a full analyst-grade breakdown in under 10 seconds: KPI extraction, sentiment scoring, risk flags, and 10 sharply-categorized analyst questions — all powered by Claude on the server side with your API key never exposed to the browser.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Executive Summary** | 3–4 sentence distillation of the call's headline story |
| **KPI Extraction** | Revenue, EPS, operating margin, FCF, customer metrics with YoY deltas |
| **Sentiment Scoring** | Three-axis scoring: Overall, Management Tone, Forward Guidance (0.0–1.0) |
| **Analyst Questions** | 10 questions across Financial, Strategic, Risk, Operational, Forward-Looking |
| **Risk Flags** | Surfaces disclosed risks from prepared remarks and Q&A |
| **Server-side API key** | Anthropic key stays on the server — never exposed to the client bundle |

---

## 🚀 Quick Start

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/earnings-call-analyzer.git
cd earnings-call-analyzer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure your API key

```bash
cp .env.local.example .env.local
```

Open `.env.local` and add your Anthropic API key:

```env
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Get a key at [console.anthropic.com](https://console.anthropic.com).

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — paste a transcript and hit **Analyze Call**.

---

## 🗂 Project Structure

```
earnings-call-analyzer/
├── components/
│   └── EarningsAnalyzer.jsx   # Main UI component
├── pages/
│   ├── api/
│   │   └── analyze-earnings.js  # Server-side Claude API route
│   ├── _app.js
│   └── index.js               # Entry page
├── styles/
│   └── globals.css
├── .env.local.example         # Environment variable template
├── .gitignore
├── next.config.js
└── package.json
```

---

## 🔐 Security Model

The Anthropic API key is handled **exclusively server-side** via the Next.js API route at `/pages/api/analyze-earnings.js`.

- `ANTHROPIC_API_KEY` uses no `NEXT_PUBLIC_` prefix — it is never bundled into client-side code
- The browser only ever calls `/api/analyze-earnings` on your own server
- `.env.local` is gitignored and never committed

---

## 🔧 Embedding in an Existing Dashboard

The `EarningsAnalyzer` component is fully self-contained with scoped inline styles — drop it anywhere:

```jsx
import EarningsAnalyzer from '@/components/EarningsAnalyzer';

export default function Dashboard() {
  return (
    <div className="your-dashboard-layout">
      {/* Your existing widgets */}
      <EarningsAnalyzer />
    </div>
  );
}
```

No Tailwind conflicts, no global style leakage.

---

## ☁️ Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/earnings-call-analyzer)

1. Click the button above or import the repo in your [Vercel dashboard](https://vercel.com/dashboard)
2. Add `ANTHROPIC_API_KEY` as an Environment Variable in Vercel project settings
3. Deploy — done

---

## 🤖 How It Works

1. User pastes transcript + optional company/ticker/quarter metadata
2. Browser POSTs to `/api/analyze-earnings` (your Next.js server)
3. Server builds a structured prompt and calls `claude-sonnet-4-20250514` via the Anthropic API
4. Claude returns a strict JSON payload with summary, KPIs, sentiment scores, questions, and risks
5. Component renders results with sentiment bars, filterable question tabs, and one-click copy

---

## 📦 Tech Stack

- **[Next.js 14](https://nextjs.org)** — React framework + API routes
- **[Anthropic Claude](https://www.anthropic.com)** — `claude-sonnet-4-20250514` model
- **React 18** — UI component
- **Inline CSS** — Zero-dependency styling, no Tailwind required

---

## 📄 License

MIT — see [LICENSE](LICENSE)

---

*Part of an AI-powered trading platform portfolio. Built to reduce time-to-insight on earnings releases from hours to seconds.*
