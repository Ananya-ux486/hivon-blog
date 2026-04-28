'use client'

import { useState } from 'react'
import { addComment } from '@/app/actions/posts'
import { MessageCircle, User, Send, Loader2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { Comment, User as UserType } from '@/lib/types'

interface Props {
  postId: string
  comments: (Comment & { user?: UserType })[]
  currentUser: UserType | null
}

export default function CommentSection({ postId, comments, currentUser }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const formData = new FormData(e.currentTarget)
    const result = await addComment(postId, formData)
    if (result?.error) setError(result.error)
    else (e.target as HTMLFormElement).reset()
    setLoading(false)
  }

  const roleColors: Record<string, string> = {
    admin: 'bg-red-500/20 text-red-400',
    author: 'bg-purple-500/20 text-purple-400',
    viewer: 'bg-blue-500/20 text-blue-400',
  }

  return (
    <section className="glass rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-6">
        <MessageCircle size={18} className="text-indigo-400" />
        <h2 className="text-lg font-semibold text-white">
          Comments <span className="text-gray-500 text-sm font-normal">({comments.length})</span>
        </h2>
      </div>

      {/* Comment Form */}
      {currentUser ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 mt-1">
              <User size={12} className="text-white" />
            </div>
            <div className="flex-1">
              <textarea
                name="comment_text"
                required
                rows={3}
                placeholder="Share your thoughts..."
                className="w-full px-4 py-3 rounded-xl glass text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none text-sm"
              />
              {error && (
                <p className="text-red-400 text-xs mt-1">{error}</p>
              )}
              <div className="flex justify-end mt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-medium transition-colors"
                >
                  {loading ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                  Post Comment
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-8 p-4 rounded-xl bg-white/5 text-center text-sm text-gray-500">
          <a href="/login" className="text-indigo-400 hover:text-indigo-300">Sign in</a> to leave a comment
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-center text-gray-600 text-sm py-6">No comments yet. Be the first!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center flex-shrink-0">
                <User size={12} className="text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-white">{comment.user?.name || 'Unknown'}</span>
                  {comment.user?.role && (
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${roleColors[comment.user.role] || roleColors.viewer}`}>
                      {comment.user.role}
                    </span>
                  )}
                  <span className="text-xs text-gray-600 ml-auto">
                    {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-sm text-gray-400 leading-relaxed">{comment.comment_text}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  )
}
