import { createInitialGameState, resetGameState } from '../gameState';
import { GamePhase, GameResult, Rank, Suit } from '../types';
import { GameState } from '../types';

console.log('Game state');
const initialState = createInitialGameState();
console.log(initialState);

const checks = [
    {name: 'Player cards = []', pass: initialState.playerCards.length === 0},
    {name: 'Dealer cards = []', pass: initialState.dealerCards.length === 0},
    {name: 'Player score = 0', pass: initialState.playerScore === 0},
    {name: 'Dealer score = 0', pass: initialState.dealerScore === 0},
    {name: 'Current bet = 0', pass: initialState.currentBet === 0},
    {name: 'Player chips = 1000', pass: initialState.playerChips === 1000},
    {name: 'Phase = betting', pass: initialState.phase === 'betting'},
    {name: 'Result = null', pass: initialState.result === null},
    {name: 'Message = Place your bet', pass: initialState.message === 'Place your bet'},
    {name: 'Dealer card hidden = true', pass: initialState.dealerCardHidden === true},
]

checks.forEach(({name, pass}) => {
    console.log(`${name}: ${pass ? 'PASS' : 'FAIL'}`);
});

console.log('Custom chips');
const customChipsState = createInitialGameState(2000);
console.log(customChipsState);

const cusotmChipchecks = [
    {name: 'Player chips = 2000', pass: customChipsState.playerChips === 2000}
]

cusotmChipchecks.forEach(({name, pass}) => {
    console.log(`${name}: ${pass ? 'PASS' : 'FAIL'}`);
});

console.log('Resetting game state');
const midGameState: GameState = {
    ...initialState,
    playerCards: [
        { rank: 'K' as Rank, suit: 'hearts' as Suit, id: 'hearts-K-1' },
        { rank: '7' as Rank, suit: 'diamonds' as Suit, id: 'diamonds-7-1' }
    ],
    dealerCards: [
        { rank: 'Q' as Rank, suit: 'spades' as Suit, id: 'spades-Q-1' },
        { rank: '8' as Rank, suit: 'clubs' as Suit, id: 'clubs-8-1' }
    ],
    playerScore: 17,
    dealerScore: 18,
    currentBet: 50,
    playerChips: 950,
    phase: 'game-over' as GamePhase,
    result: 'dealer-win' as GameResult,
    message: 'Dealer wins with 18',
    dealerCardHidden: false
};

console.log(midGameState);

const resetState = resetGameState(midGameState);

console.log(resetState);