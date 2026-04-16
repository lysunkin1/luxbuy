interface PaginationProps {
  page: number
  pages: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, pages, onPageChange }: PaginationProps) {
  if (pages <= 1) return null

  const items: (number | '…')[] = []
  if (pages <= 7) {
    for (let i = 1; i <= pages; i++) items.push(i)
  } else {
    items.push(1)
    if (page > 3) items.push('…')
    for (let i = Math.max(2, page - 1); i <= Math.min(pages - 1, page + 1); i++) items.push(i)
    if (page < pages - 2) items.push('…')
    items.push(pages)
  }

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="px-3 py-2 text-xs text-luxury-muted hover:text-luxury-cream disabled:opacity-30 transition-colors"
      >
        ←
      </button>
      {items.map((item, i) =>
        item === '…' ? (
          <span key={`dots-${i}`} className="px-2 text-luxury-muted text-xs">…</span>
        ) : (
          <button
            key={item}
            onClick={() => onPageChange(item)}
            className={[
              'w-8 h-8 text-xs transition-colors',
              item === page
                ? 'border border-luxury-gold text-luxury-gold'
                : 'text-luxury-muted hover:text-luxury-cream',
            ].join(' ')}
          >
            {item}
          </button>
        ),
      )}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === pages}
        className="px-3 py-2 text-xs text-luxury-muted hover:text-luxury-cream disabled:opacity-30 transition-colors"
      >
        →
      </button>
    </div>
  )
}
