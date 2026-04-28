import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import PostForm from '@/components/PostForm'

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()
  const { data: post } = await supabase.from('posts').select('*').eq('id', id).single()

  if (!post) notFound()
  if (!profile || (profile.role !== 'admin' && profile.id !== post.author_id)) {
    redirect('/')
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text">Edit Post</h1>
        <p className="text-gray-500 mt-1 text-sm">Update your post content.</p>
      </div>
      <PostForm post={post} />
    </div>
  )
}
