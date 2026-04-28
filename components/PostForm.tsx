'use client'

import { useState } from 'react'
import { createPost, updatePost } from '@/app/actions/posts'
import { Sparkles, Image, Type, AlignLeft, Loader2 } from 'lucide-react'
import type { Post } from '@/lib/types'

export default function PostForm({ post }: { post?: Post }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const formData = new FormData(e.currentTarget)
    const result = post
      ? await updatePost(post.id, formData)
      : await createPost(formData)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="glass rounded-2xl p-6 space-y-5">
        {/* Title */}
        <div>
          <label className="flex items-center gap-2 text-sm text-gray-400 mb-2">
            <Type size={14} />
            Title
          </label>
          <input
            name="title"
            type="text"
            required
            defaultValue={post?.title}
            placeholder="Enter a compelling title..."
            className="w-full px-4 py-3 rounded-xl glass text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-lg font-medium"
          />
        </div>

        {/* Image URL */}
        <div>
          <label className="flex items-center gap-2 text-sm text-gray-400 mb-2">
            <Image size={14} />
            Featured Image URL
          </label>
          <input
            name="image_url"
            type="url"
            defaultValue={post?.image_url || ''}
            placeholder="https://example.com/image.jpg"
            className="w-full px-4 py-3 rounded-xl glass text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
          />
        </div>

        {/* Body */}
        <div>
          <label className="flex items-center gap-2 text-sm text-gray-400 mb-2">
            <AlignLeft size={14} />
            Content
          </label>
          <textarea
            name="body"
            required
            rows={14}
            defaultValue={post?.body}
            placeholder="Write your post content here..."
            className="w-full px-4 py-3 rounded-xl glass text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none leading-relaxed"
          />
        </div>
      </div>

      {/* AI Notice */}
      {!post && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <Sparkles size={16} className="text-indigo-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-indigo-300">
            A ~200-word AI summary will be automatically generated using Google Gemini when you publish.
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-60 text-white font-medium transition-all"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {loading ? (post ? 'Saving...' : 'Publishing...') : (post ? 'Save Changes' : 'Publish Post')}
        </button>
        <a
          href={post ? `/posts/${post.id}` : '/'}
          className="px-6 py-3 rounded-xl glass hover:bg-white/10 text-gray-400 hover:text-white transition-colors font-medium"
        >
          Cancel
        </a>
      </div>
    </form>
  )
}
