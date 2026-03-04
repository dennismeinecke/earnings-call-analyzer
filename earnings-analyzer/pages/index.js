import EarningsAnalyzer from '../components/EarningsAnalyzer';

export default function Home() {
  return (
    <main style={{
      minHeight: '100vh',
      background: '#080C10',
      padding: '32px 24px',
      backgroundImage: `
        radial-gradient(ellipse 60% 40% at 20% 0%, rgba(0,255,135,0.06) 0%, transparent 70%),
        radial-gradient(ellipse 50% 35% at 80% 100%, rgba(0,198,255,0.07) 0%, transparent 70%)
      `
    }}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>
        <EarningsAnalyzer />
      </div>
    </main>
  );
}
