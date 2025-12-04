'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useEffect, useState } from 'react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'

interface GameHistoryItem {
  id: string
  timestamp: number
  bet: number
  result: 'win' | 'loss' | 'push'
  chipsWon: number
  playerHand: string[]
  dealerHand: string[]
  playerScore: number
  dealerScore: number
}

// Mini card component for history display
function MiniCard({ cardStr }: { cardStr: string }) {
  // Parse card string like "Q♥" or "10♠"
  const suit = cardStr.slice(-1)
  const rank = cardStr.slice(0, -1)
  const isRed = suit === '♥' || suit === '♦'

  return (
    <div
      className={`inline-flex flex-col items-center justify-center w-10 h-14 bg-white border ${
        isRed ? 'border-red-600' : 'border-gray-800'
      } rounded text-xs font-bold ${
        isRed ? 'text-red-600' : 'text-gray-900'
      } shadow-sm`}
    >
      <div className="text-[10px] leading-none">{rank}</div>
      <div className="text-base leading-none">{suit}</div>
    </div>
  )
}

// Parse card strings to add suit symbols
function parseCardString(cardStr: string): string {
  const suitSymbols: Record<string, string> = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠',
  }

  // Convert "Qhearts" to "Q♥"
  for (const [name, symbol] of Object.entries(suitSymbols)) {
    if (cardStr.includes(name)) {
      return cardStr.replace(name, symbol)
    }
  }
  return cardStr
}

export default function HistoryPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [history, setHistory] = useState<GameHistoryItem[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return

      try {
        const historyQuery = query(
          collection(db, 'gameHistory'),
          where('uid', '==', user.uid)
        )

        const snapshot = await getDocs(historyQuery)
        const historyData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as GameHistoryItem[]

        // Sort by timestamp descending in JavaScript
        historyData.sort((a, b) => b.timestamp - a.timestamp)

        setHistory(historyData)
        console.log('Fetched history:', historyData)
      } catch (error) {
        console.error('Failed to fetch history:', error)
      } finally {
        setHistoryLoading(false)
      }
    }

    if (user) {
      fetchHistory()
    }
  }, [user])

  if (loading || historyLoading) {
    return <LoadingSpinner />
  }

  if (!user) {
    return null
  }

  const stats = {
    totalGames: history.length,
    wins: history.filter((h) => h.result === 'win').length,
    losses: history.filter((h) => h.result === 'loss').length,
    pushes: history.filter((h) => h.result === 'push').length,
    totalWinnings: history.reduce((sum, h) => sum + h.chipsWon, 0),
  }

  const winRate =
    stats.totalGames > 0
      ? ((stats.wins / stats.totalGames) * 100).toFixed(1)
      : '0.0'

  return (
    <main className="min-h-screen bg-gray-950">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-8">Game History</h1>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Total Games</div>
              <div className="text-white text-2xl font-bold">
                {stats.totalGames}
              </div>
            </div>
            <div className="bg-gray-900 border border-green-800 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Wins</div>
              <div className="text-green-500 text-2xl font-bold">
                {stats.wins}
              </div>
            </div>
            <div className="bg-gray-900 border border-red-800 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Losses</div>
              <div className="text-red-500 text-2xl font-bold">
                {stats.losses}
              </div>
            </div>
            <div className="bg-gray-900 border border-yellow-800 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Pushes</div>
              <div className="text-yellow-500 text-2xl font-bold">
                {stats.pushes}
              </div>
            </div>
            <div className="bg-gray-900 border border-blue-800 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Win Rate</div>
              <div className="text-blue-500 text-2xl font-bold">
                {winRate}%
              </div>
            </div>
          </div>

          {/* Net Winnings */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-400 text-sm mb-1">
                  Net Winnings/Losses
                </div>
                <div
                  className={`text-3xl font-bold ${
                    stats.totalWinnings >= 0
                      ? 'text-green-500'
                      : 'text-red-500'
                  }`}
                >
                  {stats.totalWinnings >= 0 ? '+' : ''}
                  {stats.totalWinnings} chips
                </div>
              </div>
              <div className="text-5xl">
                {stats.totalWinnings >= 0 ? '📈' : '📉'}
              </div>
            </div>
          </div>

          {/* History Table */}
          {history.length === 0 ? (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-12 text-center">
              <div className="text-gray-400 text-xl mb-4">
                No games played yet
              </div>
              <button
                onClick={() => router.push('/')}
                className="bg-green-600 hover:bg-green-500 text-white font-bold px-6 py-3 rounded-lg transition-all"
              >
                Play Your First Game
              </button>
            </div>
          ) : (
            <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-800 border-b border-gray-700">
                    <tr>
                      <th className="px-4 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-4 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Bet
                      </th>
                      <th className="px-4 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Result
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Your Hand
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Dealer Hand
                      </th>
                      <th className="px-4 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Winnings
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {history.map((game) => (
                      <tr
                        key={game.id}
                        className="hover:bg-gray-800 transition-colors"
                      >
                        <td className="px-4 py-4 whitespace-nowrap text-xs text-gray-300">
                          {new Date(game.timestamp).toLocaleString('en-US', {
                            month: '2-digit',
                            day: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-white font-semibold">
                          ${game.bet}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              game.result === 'win'
                                ? 'bg-green-900 text-green-300'
                                : game.result === 'loss'
                                ? 'bg-red-900 text-red-300'
                                : 'bg-yellow-900 text-yellow-300'
                            }`}
                          >
                            {game.result.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1 flex-wrap">
                            <div className="flex gap-1">
                              {game.playerHand.map((card, idx) => (
                                <MiniCard key={idx} cardStr={parseCardString(card)} />
                              ))}
                            </div>
                            <span className="ml-2 text-white font-semibold text-sm">
                              ({game.playerScore})
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1 flex-wrap">
                            <div className="flex gap-1">
                              {game.dealerHand.map((card, idx) => (
                                <MiniCard key={idx} cardStr={parseCardString(card)} />
                              ))}
                            </div>
                            <span className="ml-2 text-white font-semibold text-sm">
                              ({game.dealerScore})
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm font-bold">
                          <span
                            className={
                              game.chipsWon >= 0
                                ? 'text-green-500'
                                : 'text-red-500'
                            }
                          >
                            {game.chipsWon >= 0 ? '+' : ''}
                            {game.chipsWon}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}