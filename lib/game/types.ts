export type Suit = 'hearts' | 'spades' | 'diamonds' | 'clubs';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades'
  rank: 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'
}

export type GamePhase = 'betting' | 'player-turn' | 'dealer-turn' | 'game-over'

export type GameResult = 'player-win' | 'dealer-win' | 'push' | 'player-blackjack' | null

export interface GameState {
  playerCards: Card[]
  dealerCards: Card[]
  deck: Card[]
  playerScore: number
  dealerScore: number
  playerChips: number
  currentBet: number
  phase: GamePhase
  result: GameResult
  message: string
  dealerCardHidden: boolean
}

export interface GameHistory {
    id: string;
    timestamp: number;
    bet: number;
    result: Exclude<GameResult, null>;
    playerScore: number;
    dealerScore: number;
    playerFinalChips: number;
    chipsChange: number;
}

export interface HistoryStats {
    totalGames: number;
    wins: number;
    losses: number;
    pushes: number;
    blackjacks: number;
    totalWinnings: number;
    totalLosses: number;
    netEarnings: number;
    winRate: number;
}