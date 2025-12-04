import { GameResult } from './types'

export interface GameHistoryEntry {
  timestamp: number
  bet: number
  result: 'win' | 'loss' | 'push'
  chipsWon: number
  playerHand: string[]
  dealerHand: string[]
  playerScore: number
  dealerScore: number
}

export function formatGameResult(result: GameResult): 'win' | 'loss' | 'push' {
  if (result === 'player-win' || result === 'player-blackjack') {
    return 'win'
  } else if (result === 'dealer-win') {
    return 'loss'
  } else {
    return 'push'
  }
}

export function calculatePayout(result: GameResult, bet: number): number {
  if (result === 'player-blackjack') {
    return Math.floor(bet * 2.5) // Bet + 1.5x win
  } else if (result === 'player-win') {
    return bet * 2 // Bet + win
  } else if (result === 'push') {
    return bet // Return bet only
  } else {
    return 0 // Loss - already deducted
  }
}

export function formatCardString(suit: string, rank: string): string {
  const suitSymbols: Record<string, string> = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠'
  }
  
  return `${rank}${suitSymbols[suit] || suit}`
}