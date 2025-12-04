'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import AddChipsButton from '@/components/ui/AddChipsButton'
import { useState } from 'react'

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, userData, signOut } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await signOut()
      router.push('/login')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div>
              <h1 className="text-white font-bold text-xl">Blackjack</h1>
              <p className="text-gray-500 text-xs">Play Smart, Win Big</p>
            </div>
          </Link>

          {/* Desktop Navigation & User Info */}
          {user && userData && (
            <div className="hidden md:flex items-center gap-4">
              {/* Navigation Tabs */}
              <nav className="flex items-center gap-2">
                <Link
                  href="/"
                  className={`px-4 py-2 rounded transition-colors text-sm ${
                    pathname === '/'
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  Play
                </Link>
                <Link
                  href="/history"
                  className={`px-4 py-2 rounded transition-colors text-sm ${
                    pathname === '/history'
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  History
                </Link>
              </nav>

              {/* Balance */}
              <div className="flex items-center gap-2 px-4 py-2">
                <span className="text-gray-400 text-sm">Balance:</span>
                <span className="text-white font-medium">
                  💰 {userData.chips?.toLocaleString() || '0'}
                </span>
                <AddChipsButton />
              </div>

              {/* User Info */}
              <div className="flex items-center gap-3 px-4 py-2">
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-white text-sm font-medium border border-gray-600">
                  {user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="text-white text-sm">
                  {user.displayName || 'Player'}
                </span>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-400 hover:text-gray-300 px-4 py-2 rounded transition-colors text-sm"
              >
                Logout
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          {user && userData && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-gray-400 hover:text-white p-2"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {mobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          )}
        </div>

        {/* Mobile Menu */}
        {user && userData && mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-800">
            <nav className="flex flex-col gap-2 mb-4">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-2 rounded transition-colors text-sm ${
                  pathname === '/'
                    ? 'bg-gray-800 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                Play
              </Link>
              <Link
                href="/history"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-2 rounded transition-colors text-sm ${
                  pathname === '/history'
                    ? 'bg-gray-800 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                History
              </Link>
            </nav>

            <div className="space-y-3 px-4">
              {/* Balance */}
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">Balance:</span>
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium">
                    💰 {userData.chips?.toLocaleString() || '0'}
                  </span>
                  <AddChipsButton />
                </div>
              </div>

              {/* User Info */}
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">User:</span>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-white text-sm font-medium border border-gray-600">
                    {user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-white text-sm">
                    {user.displayName || 'Player'}
                  </span>
                </div>
              </div>

              {/* Logout Button */}
              <button
                onClick={() => {
                  handleLogout()
                  setMobileMenuOpen(false)
                }}
                className="w-full bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-400 hover:text-gray-300 px-4 py-2 rounded transition-colors text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}