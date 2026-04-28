import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { signOut } from '@/app/actions/auth'
import { PenSquare, LogOut, LogIn, BookOpen, Shield, User } from 'lucide-react'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase.from('users').select('*').eq('id', user.id).single()
    profile = data
  }

  const roleColors: Record<string, string> = {
    admin: 'bg-red-500/20 text-red-400 border-red-500/30',
    author: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    viewer: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <BookOpen size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg gradient-text">Hivon Blog</span>
          </Link>

          {/* Nav Links */}
          <div className="flex items-center gap-3">
            {user && profile ? (
              <>
                {(profile.role === 'author' || profile.role === 'admin') && (
                  <Link
                    href="/posts/new"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
                  >
                    <PenSquare size={15} />
                    New Post
                  </Link>
                )}
                {profile.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg glass hover:bg-white/10 text-sm transition-colors"
                  >
                    <Shield size={15} className="text-red-400" />
                    Admin
                  </Link>
                )}
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg glass">
                  <User size={14} className="text-gray-400" />
                  <span className="text-sm text-gray-300">{profile.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${roleColors[profile.role] || roleColors.viewer}`}>
                    {profile.role}
                  </span>
                </div>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg glass hover:bg-white/10 text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg glass hover:bg-white/10 text-sm transition-colors"
                >
                  <LogIn size={15} />
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
