import { createInitialGameState } from '../gameState';
import { placeBet, playerHit } from '../actions';
import { GameState } from '../types';

console.log('Placing a valid bet of 100');
let gameState: GameState = createInitialGameState();
console.log(gameState.playerChips + ' - ' + gameState.currentBet);

gameState = placeBet(gameState, 100);

console.log(gameState.playerChips + ' - ' + gameState.currentBet);

const betChecks = [
  { name: 'Bet placed (100)', pass: gameState.currentBet === 100 },
  { name: 'Chips deducted (900)', pass: gameState.playerChips === 900 },
  { name: 'Player has 2 cards', pass: gameState.playerCards.length === 2 },
  { name: 'Dealer has 1 card', pass: gameState.dealerCards.length === 1 },
  { name: 'Phase is playing or game-over', pass: gameState.phase === 'playing' || gameState.phase === 'game-over' },
  { name: 'Player score > 0', pass: gameState.playerScore > 0 },
];

betChecks.forEach(({ name, pass }) => {
  console.log(`${name}: ${pass ? 'PASS' : 'FAIL'}`);
});

console.log('Placing an invalid bet');
let invalidBetState: GameState = createInitialGameState(100);
invalidBetState = placeBet(invalidBetState, 200);
console.log(invalidBetState.message);

console.log('Player hits');
let hitState: GameState = { ...gameState };
hitState = placeBet(hitState, 50);

if (hitState.phase === 'playing') {
    const cardsBefore = hitState.playerCards.length;
    const scoreBefore = hitState.playerScore;
    console.log(`Before hit: ${cardsBefore} cards, score ${scoreBefore}`);

    hitState = playerHit(hitState);

    const cardsAfter = hitState.playerCards.length;
    const scoreAfter = hitState.playerScore;
    console.log(`After hit: ${cardsAfter} cards, score ${scoreAfter}`);
} else {
    console.log('Blackjack occurred, cannot hit.');
    console.log(hitState.message);
    console.log(hitState.result);
}