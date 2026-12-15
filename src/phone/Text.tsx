/** Highlights @mentions and #hashtags like Instagram. */
export function Text({ children }: { children: string }) {
  return children
    .split(/([@#][\p{L}\p{N}_.]*[\p{L}\p{N}_])/gu)
    .map((part, i) => (i % 2 ? <span key={i} className="mention">{part}</span> : part))
}
