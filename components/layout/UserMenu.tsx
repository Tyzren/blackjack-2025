'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useState, useEffect, useRef } from 'react'

export default function UserMenu() {
  const router = useRouter()
  const { user, userData, signOut } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    try {
      await signOut()
      router.push('/login')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  // Add chips check
  if (!user || !userData || userData.chips === undefined) return null

  return (
    <div className="relative" ref={menuRef}>
      {/* User Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded px-4 py-2 transition-colors"
      >
        {/* User Avatar */}
        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-white text-sm font-medium border border-gray-600">
          {user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
        </div>
        
        {/* User Info */}
        <div className="text-left hidden sm:block">
          <p className="text-white text-sm">
            {user.displayName || 'Player'}
          </p>
          <p className="text-gray-400 text-xs">
            💰 {userData.chips.toLocaleString()}
          </p>
        </div>

        {/* Dropdown Arrow */}
        <svg
          className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-gray-900 border border-gray-800 rounded shadow-xl py-2 z-50">
          {/* User Info (Mobile) */}
          <div className="px-4 py-3 border-b border-gray-800 sm:hidden">
            <p className="text-white text-sm">{user.displayName || 'Player'}</p>
            <p className="text-gray-500 text-xs">{user.email}</p>
          </div>

          {/* Stats */}
          <div className="px-4 py-3 border-b border-gray-800">
            <p className="text-gray-500 text-xs mb-1">Balance</p>
            <p className="text-gray-300 text-lg font-medium">
              💰 {userData.chips.toLocaleString()}
            </p>
          </div>

          {/* Actions */}
          <div className="py-2">
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-gray-400 hover:bg-gray-800 hover:text-gray-300 transition-colors text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  )
}