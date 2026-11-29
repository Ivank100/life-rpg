/** Static placeholder shown for the instant before the journal streams in. */
export function SheetLoading() {
  return (
    <main style={{ padding: '80px 16px' }} aria-busy="true">
      <p style={{ margin: 0, textAlign: 'center', fontStyle: 'italic', color: '#d8c49a' }}>Opening your journal…</p>
    </main>
  );
}
