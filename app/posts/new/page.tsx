import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PostForm from '@/components/PostForm'

export default async function NewPostPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()
  if (!profile || (profile.role !== 'author' && profile.role !== 'admin')) {
    redirect('/')
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold gradient-text">Create New Post</h1>
        <p className="text-gray-500 mt-1 text-sm">Your post will get an AI-generated summary automatically.</p>
      </div>
      <PostForm />
    </div>
  )
}
