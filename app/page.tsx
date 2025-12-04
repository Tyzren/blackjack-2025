'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useEffect, useState } from 'react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Card from '@/components/game/Card'
import { GameState } from '@/lib/game/types'
import { createInitialGameState } from '@/lib/game/gameState'
import { playerHit, playerStand, placeBet } from '@/lib/game/actions'
import { calculatePayout, formatGameResult } from '@/lib/game/history'
import { updateUserDocument } from '@/lib/firebase/auth'
import { addDoc, collection } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { useAITip } from '@/hooks/useAITip'

export default function Home() {
  const router = useRouter()
  const { user, userData, loading } = useAuth()
  const { tip, loading: tipLoading, getAITip } = useAITip()
  
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [bet, setBet] = useState<number>(10)
  const [message, setMessage] = useState<string>('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentGameBet, setCurrentGameBet] = useState<number>(0)

  // Load game state from localStorage on mount
  useEffect(() => {
    const savedGame = localStorage.getItem('blackjack-game-state')
    const savedBet = localStorage.getItem('blackjack-bet')
    
    if (savedGame) {
      try {
        const parsedGame = JSON.parse(savedGame)
        setGameState(parsedGame)
      } catch (e) {
        console.error('Failed to load saved game:', e)
      }
    }
    
    if (savedBet) {
      setBet(Number(savedBet))
    }
  }, [])

  // Save game state to localStorage whenever it changes
  useEffect(() => {
    if (gameState) {
      localStorage.setItem('blackjack-game-state', JSON.stringify(gameState))
      localStorage.setItem('blackjack-bet', bet.toString())
    } else {
      localStorage.removeItem('blackjack-game-state')
      localStorage.removeItem('blackjack-bet')
    }
  }, [gameState, bet])

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  const startNewGame = async () => {
    console.log('🎮 Starting new game...')
    console.log('User data:', userData)
    console.log('Current bet:', bet)
    
    if (!userData || !user) {
      console.error('❌ No user data!')
      setMessage('User data not loaded!')
      return
    }

    // Ensure bet is valid and doesn't exceed chips
    const actualBet = Math.min(Math.max(10, bet), userData.chips)
    console.log('💰 Actual bet after clamping:', actualBet)
    console.log('Available chips:', userData.chips)
    
    if (userData.chips < actualBet) {
      console.error('❌ Insufficient chips:', { chips: userData.chips, bet: actualBet })
      setMessage('Insufficient chips!')
      return
    }

    console.log('✅ Bet is valid, saving bet amount...')
    setCurrentGameBet(actualBet)

    // Deduct chips when starting game
    await updateUserDocument(user.uid, {
      chips: userData.chips - actualBet,
    })

    console.log('✅ Chips deducted, creating game state...')

    // Create initial state with betting phase
    const initialState = createInitialGameState()
    console.log('Initial state created:', initialState)
    
    // Ensure phase is 'betting' before placing bet
    const bettingState = { ...initialState, phase: 'betting' as const }
    const newGameState = placeBet(bettingState, actualBet)
    console.log('Game state after placing bet:', newGameState)
    
    setGameState(newGameState)
    setMessage('')

    // Check for immediate blackjack
    if (newGameState.playerScore === 21 && newGameState.dealerScore === 21) {
      console.log('🎰 Both have blackjack - PUSH')
      const finalState = { ...newGameState, phase: 'game-over' as const, result: 'push' as const, dealerCardHidden: false }
      setGameState(finalState)
      endGame(finalState, actualBet)
    } else if (newGameState.playerScore === 21) {
      console.log('🎉 Player blackjack!')
      const finalState = { ...newGameState, phase: 'game-over' as const, result: 'player-blackjack' as const, dealerCardHidden: false }
      setGameState(finalState)
      endGame(finalState, actualBet)
    }
  }

  const handleHit = () => {
    if (!gameState || gameState.phase === "dealer-turn" || gameState.phase === "game-over" || gameState.phase === "betting") return

    const newGameState = playerHit(gameState)
    setGameState(newGameState)

    if (newGameState.phase === 'game-over') {
      endGame(newGameState, currentGameBet)
    }
  }

  const handleStand = async () => {
    if (!gameState || gameState.phase === "dealer-turn" || gameState.phase === "game-over" || gameState.phase === "betting") return

    let currentState = playerStand(gameState)
    setGameState(currentState)
    
    // Dealer draws until 17 or more
    while (currentState.phase === 'dealer-turn' && currentState.dealerScore < 17) {
      await new Promise(resolve => setTimeout(resolve, 600))
      currentState = playerStand(currentState)
      setGameState(currentState)
      
      // Break if game ended (dealer busted or reached 17+)
      if (currentState.phase === 'game-over') {
        break
      }
    }

    // Final check - if dealer reached 17+ but game hasn't ended yet, end it now
    if (currentState.phase === 'dealer-turn' && currentState.dealerScore >= 17) {
      currentState = playerStand(currentState)
      setGameState(currentState)
    }

    if (currentState.phase === 'game-over') {
      endGame(currentState, currentGameBet)
    }
  }

  const endGame = async (finalState: GameState, gameBet: number) => {
    if (!user || !userData || isProcessing || !finalState.result) return
    setIsProcessing(true)

    console.log('🏁 Ending game:', { result: finalState.result, bet: gameBet })

    const result = finalState.result
    
    // Calculate payout using helper function
    const chipsChange = calculatePayout(result, gameBet)
    console.log('💵 Chips change:', chipsChange)

    // Update user chips and stats
    const newChips = userData.chips + chipsChange
    const isWin = result === 'player-win' || result === 'player-blackjack'
    const isLoss = result === 'dealer-win'

    await updateUserDocument(user.uid, {
      chips: newChips,
      gamesPlayed: (userData.gamesPlayed || 0) + 1,
      gamesWon: isWin ? (userData.gamesWon || 0) + 1 : (userData.gamesWon || 0),
      gamesLost: isLoss ? (userData.gamesLost || 0) + 1 : (userData.gamesLost || 0),
    })

    // Add to game history
    try {
      await addDoc(collection(db, 'gameHistory'), {
        uid: user.uid,
        timestamp: Date.now(),
        bet: gameBet,
        result: formatGameResult(result),
        chipsWon: chipsChange - gameBet,
        playerHand: finalState.playerCards.map(c => `${c.rank}${c.suit}`),
        dealerHand: finalState.dealerCards.map(c => `${c.rank}${c.suit}`),
        playerScore: finalState.playerScore,
        dealerScore: finalState.dealerScore,
      })
      console.log('✅ Game history saved successfully')
    } catch (error) {
      console.error('❌ Failed to save game history:', error)
    }

    // Set result message
    const messages: Record<string, string> = {
      'player-blackjack': `🎉 BLACKJACK! You won ${chipsChange - gameBet} chips!`,
      'player-win': `🎉 You win! +${chipsChange - gameBet} chips`,
      'dealer-win': `😔 Dealer wins. -${gameBet} chips`,
      'push': `🤝 Push! Bet returned`,
    }
    setMessage(messages[result] || 'Game over')
    setIsProcessing(false)
  }

  const forfeitGame = async () => {
    if (!gameState || !user || !userData) return
    
    console.log('⚠️ Player forfeited')
    
    // Update stats for forfeit (counts as loss)
    await updateUserDocument(user.uid, {
      gamesPlayed: (userData.gamesPlayed || 0) + 1,
      gamesLost: (userData.gamesLost || 0) + 1,
    })

    // Add forfeit to game history
    try {
      await addDoc(collection(db, 'gameHistory'), {
        uid: user.uid,
        timestamp: Date.now(),
        bet: currentGameBet,
        result: 'loss',
        chipsWon: -currentGameBet,
        playerHand: gameState.playerCards.map(c => `${c.rank}${c.suit}`),
        dealerHand: gameState.dealerCards.map(c => `${c.rank}${c.suit}`),
        playerScore: gameState.playerScore,
        dealerScore: gameState.dealerScore,
        forfeit: true,
      })
      console.log('✅ Forfeit recorded in game history')
    } catch (error) {
      console.error('❌ Failed to save forfeit to history:', error)
    }

    setMessage('😔 You forfeited. -' + currentGameBet + ' chips')
    
    // Reset game after 2 seconds
    setTimeout(() => {
      resetGame()
    }, 2000)
  }

  const resetGame = () => {
    console.log('🔄 Resetting game')
    setGameState(null)
    setMessage('')
    setBet(10)
    setCurrentGameBet(0)
    localStorage.removeItem('blackjack-game-state')
    localStorage.removeItem('blackjack-bet')
  }

  if (loading || !user || !userData) {
    return <LoadingSpinner />
  }

  const isPlayerTurn = gameState && gameState.phase === 'player-turn' && gameState.playerScore < 21
  const canStand = gameState && gameState.phase === 'player-turn'
  
  // Show dealer score when game is over OR when it's dealer's turn
  const showDealerScore = gameState && (gameState.phase === 'game-over' || gameState.phase === 'dealer-turn')
  
  // Only clamp to available chips when in betting phase
  const maxBet = (!gameState || gameState.phase === 'betting' || gameState.phase === 'game-over') ? userData.chips : bet
  const displayBet = Math.min(bet, maxBet)
  const canPlaceBet = userData.chips >= 10 && (!gameState || gameState.phase === 'betting' || gameState.phase === 'game-over')

  const handleGetTip = async () => {
    if (gameState && gameState.phase === 'player-turn' && gameState.dealerCards.length > 0) {
      await getAITip(
        gameState.playerCards,
        gameState.dealerCards[0],
        gameState.playerScore
      )
    }
  }

  return (
    <main className="min-h-screen bg-gray-950">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Game Area */}
          <div className="bg-green-800 border-4 border-green-900 rounded-lg p-8 mb-6 shadow-2xl relative">
            {/* Message Overlay */}
            {message && (
              <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                <div className="bg-gray-900 border-4 border-yellow-500 text-yellow-400 px-8 py-6 rounded-xl text-2xl font-bold shadow-2xl animate-pulse">
                  {message}
                </div>
              </div>
            )}

            {/* Dealer Section */}
            <div className="mb-16">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-white text-2xl font-bold">Dealer</h2>
                <div className="text-white text-xl font-semibold bg-gray-900 bg-opacity-50 px-4 py-2 rounded">
                  {showDealerScore ? `${gameState?.dealerScore}` : '?'}
                </div>
              </div>
              <div className="flex gap-3 justify-center min-h-36 items-center flex-wrap">
                {gameState && gameState.dealerCards && gameState.dealerCards.length > 0 ? (
                  gameState.dealerCards.map((card, idx) => (
                    <Card 
                      key={idx} 
                      card={card} 
                      faceDown={idx === 1 && gameState.phase === 'player-turn'}
                    />
                  ))
                ) : (
                  <div className="text-white text-lg opacity-50">Waiting for cards...</div>
                )}
              </div>
            </div>

            {/* Player Section */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-white text-2xl font-bold">You</h2>
                <div className="text-white text-xl font-semibold bg-gray-900 bg-opacity-50 px-4 py-2 rounded">
                  {gameState?.playerScore || 0}
                </div>
              </div>
              <div className="flex gap-3 justify-center min-h-36 items-center flex-wrap">
                {gameState && gameState.playerCards && gameState.playerCards.length > 0 ? (
                  gameState.playerCards.map((card, idx) => (
                    <Card key={idx} card={card} />
                  ))
                ) : (
                  <div className="text-white text-lg opacity-50">Waiting for cards...</div>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 shadow-xl">
            {(!gameState || gameState.phase === 'betting' || gameState.phase === 'game-over') && (
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-base font-semibold mb-3">Place Your Bet</label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
                    {[10, 25, 50, 100, 250, 500].map((amount) => (
                      <button
                        key={amount}
                        onClick={() => setBet(Math.min(amount, userData.chips))}
                        disabled={userData.chips < amount}
                        className={`py-3 px-2 rounded-lg font-bold transition-all ${
                          displayBet === amount
                            ? 'bg-green-600 text-white shadow-lg scale-105'
                            : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                        } disabled:opacity-30 disabled:cursor-not-allowed`}
                      >
                        ${amount}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min="10"
                    max={Math.max(10, userData.chips)}
                    step="5"
                    value={displayBet}
                    onChange={(e) => setBet(Number(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer mb-4"
                  />
                  <div className="flex items-center justify-center gap-4 mt-4">
                    <input
                      type="number"
                      min="10"
                      max={userData.chips}
                      step="5"
                      value={displayBet}
                      onChange={(e) => {
                        const value = Number(e.target.value)
                        if (value >= 10 && value <= userData.chips) {
                          setBet(value)
                        }
                      }}
                      className="w-32 px-4 py-3 bg-gray-800 border-2 border-gray-700 rounded-lg text-white text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
                    />
                    <div className="text-white text-2xl font-bold">
                      💰 ${displayBet}
                    </div>
                  </div>
                </div>
                <button
                  onClick={startNewGame}
                  disabled={!canPlaceBet}
                  className="w-full bg-green-600 hover:bg-green-500 text-white font-bold text-lg py-4 rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {canPlaceBet ? 'Deal Cards' : 'Insufficient Chips'}
                </button>
              </div>
            )}

            {gameState && gameState.phase !== 'betting' && gameState.phase !== 'game-over' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <button
                    onClick={handleHit}
                    disabled={!isPlayerTurn || isProcessing}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-lg py-4 rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Hit
                  </button>
                  <button
                    onClick={handleStand}
                    disabled={!canStand || isProcessing}
                    className="bg-red-600 hover:bg-red-500 text-white font-bold text-lg py-4 rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Stand
                  </button>
                  <button
                    onClick={forfeitGame}
                    className="bg-gray-700 hover:bg-gray-600 text-white font-bold text-lg py-4 rounded-lg transition-all shadow-lg hover:shadow-xl"
                  >
                    Forfeit
                  </button>
                </div>
                
                {/* AI Tip */}
                <div className="border-t border-gray-700 pt-4">
                  <button
                    onClick={handleGetTip}
                    disabled={tipLoading}
                    className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {tipLoading ? 'Getting AI Tip...' : 'Get AI Tip'}
                  </button>
                  
                  {tip && (
                    <div className="mt-3 p-3 bg-gray-800 border border-gray-700 rounded-lg">
                      <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">{tip}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}