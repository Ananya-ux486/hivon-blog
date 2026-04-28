'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { generateSummary } from '@/lib/gemini'

export async function createPost(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const title = formData.get('title') as string
  const body = formData.get('body') as string
  const image_url = formData.get('image_url') as string

  // Generate AI summary
  let summary: string | null = null
  try {
    summary = await generateSummary(title, body)
  } catch (e) {
    console.error('Summary generation failed:', e)
  }

  const { data, error } = await supabase
    .from('posts')
    .insert({ title, body, image_url: image_url || null, author_id: user.id, summary })
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/')
  redirect(`/posts/${data.id}`)
}

export async function updatePost(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const title = formData.get('title') as string
  const body = formData.get('body') as string
  const image_url = formData.get('image_url') as string

  const { error } = await supabase
    .from('posts')
    .update({ title, body, image_url: image_url || null })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/')
  revalidatePath(`/posts/${id}`)
  redirect(`/posts/${id}`)
}

export async function deletePost(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('posts').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/')
  redirect('/')
}

export async function addComment(postId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const comment_text = formData.get('comment_text') as string
  if (!comment_text?.trim()) return { error: 'Comment cannot be empty' }

  const { error } = await supabase
    .from('comments')
    .insert({ post_id: postId, user_id: user.id, comment_text })

  if (error) return { error: error.message }
  revalidatePath(`/posts/${postId}`)
}
