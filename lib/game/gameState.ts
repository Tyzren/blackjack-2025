import { GameState, Card } from './types'
import { createDeck, shuffleDeck } from './deck'

export function createInitialGameState(): GameState {
  const deck = shuffleDeck(createDeck())
  
  return {
    playerCards: [],
    dealerCards: [],
    deck: deck,
    playerScore: 0,
    dealerScore: 0,
    playerChips: 1000,
    currentBet: 0,
    phase: 'betting',
    result: null,
    message: 'Place your bet',
    dealerCardHidden: true,
  }
}

export function calculateScore(cards: Card[]): number {
  let score = 0
  let aces = 0

  for (const card of cards) {
    if (card.rank === 'A') {
      aces += 1
      score += 11
    } else if (['K', 'Q', 'J'].includes(card.rank)) {
      score += 10
    } else {
      score += parseInt(card.rank)
    }
  }

  // Adjust for aces
  while (score > 21 && aces > 0) {
    score -= 10
    aces -= 1
  }

  return score
}

export function resetGame(chips: number): GameState {
  const deck = shuffleDeck(createDeck())
  
  return {
    playerCards: [],
    dealerCards: [],
    deck: deck,
    playerScore: 0,
    dealerScore: 0,
    playerChips: chips,
    currentBet: 0,
    phase: 'betting',
    result: null,
    message: 'Place your bet',
    dealerCardHidden: true,
  }
}