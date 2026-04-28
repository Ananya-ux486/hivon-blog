import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { formatDistanceToNow, format } from 'date-fns'
import { Sparkles, User, Clock, Calendar, ArrowLeft, Edit, Trash2 } from 'lucide-react'
import Link from 'next/link'
import CommentSection from '@/components/CommentSection'
import DeletePostButton from '@/components/DeletePostButton'

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: post } = await supabase
    .from('posts')
    .select('*, author:users(id, name, email, role)')
    .eq('id', id)
    .single()

  if (!post) notFound()

  const { data: comments } = await supabase
    .from('comments')
    .select('*, user:users(id, name, role)')
    .eq('post_id', id)
    .order('created_at', { ascending: true })

  const { data: { user } } = await supabase.auth.getUser()
  let currentProfile = null
  if (user) {
    const { data } = await supabase.from('users').select('*').eq('id', user.id).single()
    currentProfile = data
  }

  const canEdit = currentProfile && (
    currentProfile.role === 'admin' || currentProfile.id === post.author_id
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back */}
      <Link href="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors mb-8 text-sm">
        <ArrowLeft size={16} />
        Back to posts
      </Link>

      <article>
        {/* Featured Image */}
        {post.image_url && (
          <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden mb-8">
            <img src={post.image_url} alt={post.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 leading-tight">{post.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <User size={12} className="text-white" />
              </div>
              <span className="text-gray-300">{post.author?.name}</span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                {post.author?.role}
              </span>
            </div>
            <span className="flex items-center gap-1">
              <Calendar size={13} />
              {format(new Date(post.created_at), 'MMM d, yyyy')}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={13} />
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </span>
          </div>
        </div>

        {/* AI Summary */}
        {post.summary && (
          <div className="glass rounded-2xl p-6 mb-8 border border-indigo-500/20">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                <Sparkles size={13} className="text-indigo-400" />
              </div>
              <span className="text-sm font-semibold text-indigo-400">AI-Generated Summary</span>
              <span className="text-xs text-gray-600 ml-auto">Powered by Google Gemini</span>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">{post.summary}</p>
          </div>
        )}

        {/* Body */}
        <div className="glass rounded-2xl p-8 mb-8">
          <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap">
            {post.body}
          </div>
        </div>

        {/* Actions */}
        {canEdit && (
          <div className="flex items-center gap-3 mb-8">
            <Link
              href={`/posts/${post.id}/edit`}
              className="flex items-center gap-2 px-4 py-2 rounded-lg glass hover:bg-white/10 text-sm transition-colors"
            >
              <Edit size={14} />
              Edit Post
            </Link>
            <DeletePostButton postId={post.id} />
          </div>
        )}
      </article>

      {/* Comments */}
      <CommentSection
        postId={post.id}
        comments={comments || []}
        currentUser={currentProfile}
      />
    </div>
  )
}
