import { createClient } from '@/lib/supabase/server'
import PostCard from '@/components/PostCard'
import SearchBar from '@/components/SearchBar'
import Pagination from '@/components/Pagination'
import { Sparkles, TrendingUp, BookOpen } from 'lucide-react'

const POSTS_PER_PAGE = 6

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>
}) {
  const params = await searchParams
  const search = params.search || ''
  const page = parseInt(params.page || '1')
  const from = (page - 1) * POSTS_PER_PAGE
  const to = from + POSTS_PER_PAGE - 1

  const supabase = await createClient()

  let query = supabase
    .from('posts')
    .select('*, author:users(id, name, email, role), comments(id)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (search) {
    query = query.or(`title.ilike.%${search}%,body.ilike.%${search}%`)
  }

  const { data: posts, count } = await query
  const totalPages = Math.ceil((count || 0) / POSTS_PER_PAGE)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-indigo-400 mb-6">
          <Sparkles size={14} />
          AI-Powered Summaries
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold mb-4">
          <span className="gradient-text">Discover Stories</span>
          <br />
          <span className="text-white">That Matter</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          A modern blogging platform where every post comes with an AI-generated summary powered by Google Gemini.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-12">
        {[
          { icon: BookOpen, label: 'Posts', value: count || 0 },
          { icon: TrendingUp, label: 'AI Summaries', value: count || 0 },
          { icon: Sparkles, label: 'Authors', value: '∞' },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="glass rounded-xl p-4 text-center">
            <Icon size={20} className="text-indigo-400 mx-auto mb-1" />
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="mb-8">
        <SearchBar defaultValue={search} />
      </div>

      {/* Posts Grid */}
      {posts && posts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
          <Pagination currentPage={page} totalPages={totalPages} search={search} />
        </>
      ) : (
        <div className="text-center py-24">
          <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mx-auto mb-4">
            <BookOpen size={28} className="text-gray-500" />
          </div>
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No posts found</h3>
          <p className="text-gray-600">
            {search ? `No results for "${search}"` : 'Be the first to write something amazing.'}
          </p>
        </div>
      )}
    </div>
  )
}
