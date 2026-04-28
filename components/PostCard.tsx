import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { MessageCircle, Sparkles, User, Clock } from 'lucide-react'
import type { Post } from '@/lib/types'

export default function PostCard({ post }: { post: Post & { comments?: { id: string }[] } }) {
  const commentCount = post.comments?.length || 0
  const timeAgo = formatDistanceToNow(new Date(post.created_at), { addSuffix: true })

  return (
    <Link href={`/posts/${post.id}`}>
      <article className="glass rounded-2xl overflow-hidden card-hover cursor-pointer h-full flex flex-col">
        {/* Image */}
        {post.image_url ? (
          <div className="relative h-48 overflow-hidden">
            <img
              src={post.image_url}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
        ) : (
          <div className="h-48 bg-gradient-to-br from-indigo-900/40 to-purple-900/40 flex items-center justify-center">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <Sparkles size={24} className="text-indigo-400" />
            </div>
          </div>
        )}

        <div className="p-5 flex flex-col flex-1">
          {/* Title */}
          <h2 className="text-lg font-bold text-white mb-2 line-clamp-2 leading-snug">
            {post.title}
          </h2>

          {/* AI Summary */}
          {post.summary && (
            <div className="mb-3 p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
              <div className="flex items-center gap-1.5 mb-1.5">
                <Sparkles size={11} className="text-indigo-400" />
                <span className="text-xs text-indigo-400 font-medium">AI Summary</span>
              </div>
              <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">{post.summary}</p>
            </div>
          )}

          <div className="mt-auto pt-3 border-t border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <User size={10} className="text-white" />
              </div>
              <span className="text-xs text-gray-400">{post.author?.name || 'Unknown'}</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Clock size={11} />
                {timeAgo}
              </span>
              <span className="flex items-center gap-1">
                <MessageCircle size={11} />
                {commentCount}
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  )
}
