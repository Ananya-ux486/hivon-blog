'use client'

import { useState } from 'react'
import { deletePost } from '@/app/actions/posts'
import { Trash2, Loader2 } from 'lucide-react'

export default function AdminDeletePost({ postId }: { postId: string }) {
  const [loading, setLoading] = useState(false)

  async function handle() {
    if (!confirm('Delete this post?')) return
    setLoading(true)
    await deletePost(postId)
  }

  return (
    <button
      onClick={handle}
      disabled={loading}
      className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
    >
      {loading ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
    </button>
  )
}
