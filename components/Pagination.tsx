import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({
  currentPage,
  totalPages,
  search,
}: {
  currentPage: number
  totalPages: number
  search?: string
}) {
  if (totalPages <= 1) return null

  const buildUrl = (page: number) => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    params.set('page', page.toString())
    return `/?${params.toString()}`
  }

  return (
    <div className="flex items-center justify-center gap-2">
      <Link
        href={buildUrl(currentPage - 1)}
        className={`flex items-center gap-1 px-4 py-2 rounded-lg glass text-sm transition-colors ${
          currentPage === 1 ? 'opacity-50 pointer-events-none' : 'hover:bg-white/10'
        }`}
      >
        <ChevronLeft size={14} />
        Previous
      </Link>

      <div className="flex items-center gap-1">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <Link
            key={page}
            href={buildUrl(page)}
            className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm transition-colors ${
              page === currentPage
                ? 'bg-indigo-600 text-white font-medium'
                : 'glass hover:bg-white/10 text-gray-400'
            }`}
          >
            {page}
          </Link>
        ))}
      </div>

      <Link
        href={buildUrl(currentPage + 1)}
        className={`flex items-center gap-1 px-4 py-2 rounded-lg glass text-sm transition-colors ${
          currentPage === totalPages ? 'opacity-50 pointer-events-none' : 'hover:bg-white/10'
        }`}
      >
        Next
        <ChevronRight size={14} />
      </Link>
    </div>
  )
}
