'use client'

import { useState } from 'react'
import { deletePost } from '@/app/actions/posts'
import { Trash2, Loader2 } from 'lucide-react'

export default function DeletePostButton({ postId }: { postId: string }) {
  const [loading, setLoading] = useState(false)
  const [confirm, setConfirm] = useState(false)

  async function handleDelete() {
    if (!confirm) { setConfirm(true); return }
    setLoading(true)
    await deletePost(postId)
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
        confirm
          ? 'bg-red-600 hover:bg-red-500 text-white'
          : 'glass hover:bg-red-500/10 text-red-400'
      }`}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
      {confirm ? 'Confirm Delete' : 'Delete Post'}
    </button>
  )
}
