import Link from 'next/link';

export default function NotFound() {
  return (
    <main style={{ padding: '96px 16px', textAlign: 'center', color: '#d8c49a' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--step-4)', margin: '0 0 12px', color: '#ecd48e' }}>
        No such page in this journal
      </h1>
      <p style={{ fontStyle: 'italic', margin: 0 }}>
        <Link href="/" style={{ color: '#ecd48e' }}>
          Back to your hero
        </Link>
      </p>
    </main>
  );
}
