import { GameState, Card, GamePhase } from './types'

// Calculate score for a hand of cards
function calculateScore(cards: Card[]): number {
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

export function placeBet(state: GameState, amount: number): GameState {
  if (state.phase !== 'betting') return state
  
  // Check if deck exists, if not return state
  if (!state.deck || state.deck.length === 0) return state
  
  // Remove the chip validation - we handle that in the UI
  // Just deal the cards
  const newState: GameState = { 
    ...state, 
    currentBet: amount, 
    phase: 'player-turn',
    message: 'Your turn'
  }
  
  // Deal alternating: player, dealer, player, dealer
  let updatedState = dealCard(newState, 'player')  // Player gets first card
  updatedState = dealCard(updatedState, 'dealer')  // Dealer gets first card
  updatedState = dealCard(updatedState, 'player')  // Player gets second card
  updatedState = dealCard(updatedState, 'dealer')  // Dealer gets second card (face down)
  
  return updatedState
}

function dealCard(state: GameState, to: 'player' | 'dealer'): GameState {
  if (!state.deck || state.deck.length === 0) return state
  
  const [card, ...remainingDeck] = state.deck
  
  if (to === 'player') {
    const newPlayerCards = [...state.playerCards, card]
    return {
      ...state,
      deck: remainingDeck,
      playerCards: newPlayerCards,
      playerScore: calculateScore(newPlayerCards),
    }
  } else {
    const newDealerCards = [...state.dealerCards, card]
    return {
      ...state,
      deck: remainingDeck,
      dealerCards: newDealerCards,
      dealerScore: calculateScore(newDealerCards),
    }
  }
}

export function playerHit(state: GameState): GameState {
  if (state.phase !== 'player-turn') return state
  
  const newState = dealCard(state, 'player')
  
  // Check for bust
  if (newState.playerScore > 21) {
    return {
      ...newState,
      phase: 'game-over',
      result: 'dealer-win',
      message: 'Bust! You lose.',
      dealerCardHidden: false
    }
  }
  
  return newState
}

export function playerStand(state: GameState): GameState {
  if (state.phase === 'player-turn') {
    return { ...state, phase: 'dealer-turn', message: "Dealer's turn", dealerCardHidden: false }
  }
  
  if (state.phase === 'dealer-turn') {
    // Dealer hits on 16 or less
    if (state.dealerScore < 17) {
      const newState = dealCard(state, 'dealer')
      
      // Check for dealer bust immediately after dealing
      if (newState.dealerScore > 21) {
        return {
          ...newState,
          phase: 'game-over',
          result: 'player-win',
          message: 'Dealer busts! You win!',
          dealerCardHidden: false
        }
      }
      
      return newState
    }
    
    // Dealer stands at 17 or more - determine winner
    let result: 'player-win' | 'dealer-win' | 'push'
    let message: string
    
    if (state.dealerScore > 21) {
      result = 'player-win'
      message = 'Dealer busts! You win!'
    } else if (state.playerScore > state.dealerScore) {
      result = 'player-win'
      message = 'You win!'
    } else if (state.dealerScore > state.playerScore) {
      result = 'dealer-win'
      message = 'Dealer wins.'
    } else {
      result = 'push'
      message = "Push! It's a tie."
    }
    
    return {
      ...state,
      phase: 'game-over',
      result,
      message,
      dealerCardHidden: false
    }
  }
  
  return state
}

export function dealInitialCards(state: GameState): GameState {
  let newState = { ...state }
  
  // Deal 2 cards to player, 2 to dealer
  newState = dealCard(newState, 'player')
  newState = dealCard(newState, 'dealer')
  newState = dealCard(newState, 'player')
  newState = dealCard(newState, 'dealer')
  
  return newState
}