import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Shield, Users, FileText, MessageCircle, Edit, Trash2 } from 'lucide-react'
import Link from 'next/link'
import AdminDeletePost from '@/components/AdminDeletePost'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()
  if (!profile || profile.role !== 'admin') redirect('/')

  const [{ data: posts }, { data: users }, { data: comments }] = await Promise.all([
    supabase.from('posts').select('*, author:users(name, role)').order('created_at', { ascending: false }),
    supabase.from('users').select('*').order('role'),
    supabase.from('comments').select('*, user:users(name), post:posts(title)').order('created_at', { ascending: false }).limit(20),
  ])

  const stats = [
    { label: 'Total Posts', value: posts?.length || 0, icon: FileText, color: 'text-indigo-400' },
    { label: 'Total Users', value: users?.length || 0, icon: Users, color: 'text-purple-400' },
    { label: 'Total Comments', value: comments?.length || 0, icon: MessageCircle, color: 'text-pink-400' },
  ]

  const roleColors: Record<string, string> = {
    admin: 'bg-red-500/20 text-red-400 border-red-500/30',
    author: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    viewer: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
          <Shield size={20} className="text-red-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm">Manage all posts, users, and comments</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass rounded-2xl p-6">
            <Icon size={24} className={`${color} mb-3`} />
            <div className="text-3xl font-bold text-white">{value}</div>
            <div className="text-sm text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Posts */}
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <FileText size={16} className="text-indigo-400" />
            All Posts
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {posts?.map((post) => (
              <div key={post.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/8 transition-colors">
                <div className="flex-1 min-w-0 mr-3">
                  <p className="text-sm text-white font-medium truncate">{post.title}</p>
                  <p className="text-xs text-gray-500">{post.author?.name}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link href={`/posts/${post.id}/edit`} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                    <Edit size={13} />
                  </Link>
                  <AdminDeletePost postId={post.id} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Users */}
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Users size={16} className="text-purple-400" />
            All Users
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {users?.map((u) => (
              <div key={u.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                <div>
                  <p className="text-sm text-white font-medium">{u.name}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full border ${roleColors[u.role] || roleColors.viewer}`}>
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Comments */}
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <MessageCircle size={16} className="text-pink-400" />
            Recent Comments
          </h2>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {comments?.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-white">{c.user?.name}</span>
                  <span className="text-xs text-gray-600">on</span>
                  <span className="text-xs text-indigo-400 truncate max-w-xs">{c.post?.title}</span>
                </div>
                <p className="text-xs text-gray-400">{c.comment_text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
