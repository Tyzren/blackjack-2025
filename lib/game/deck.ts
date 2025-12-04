import { Card } from './types'

const suits: Card['suit'][] = ['hearts', 'diamonds', 'clubs', 'spades']
const ranks: Card['rank'][] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

export function createDeck(): Card[] {
  const deck: Card[] = []
  
  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({ suit, rank })
    }
  }
  
  return deck
}

export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck]
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  
  return shuffled
}

export function dealCard(deck: Card[]): [Card | null, Card[]] {
  if (deck.length === 0) return [null, deck]
  
  const [card, ...remainingDeck] = deck
  return [card, remainingDeck]
}