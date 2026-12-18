/** A gold coin with a crown on it. Decoration: the word or number next to it says what it is. */
export function Coin() {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="13" fill="#d9a83c" stroke="#3a2410" strokeWidth="2" />
      <circle cx="15" cy="15" r="9.5" fill="none" stroke="#8a6428" strokeWidth="1.5" />
      <path d="M10 19l-1 -8l4 3l2 -5l2 5l4 -3l-1 8Z" fill="#7a5218" />
    </svg>
  );
}
