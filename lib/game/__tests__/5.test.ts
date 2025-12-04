import { createInitialGameState, resetGameState } from "../gameState";
import { GamePhase, Card, Rank, Suit } from "../types";
import { placeBet, playerHit, playerStand } from "../actions";
import { calculateHandValue } from "../deck";

console.log("Player Stands");

function makeCard(rank: any, suit: any = "hearts"): Card {
    return { rank, suit, id: `${suit}-${rank}-test` };
}

let state = createInitialGameState(1000);
console.log(state.playerChips);

state = placeBet(state, 100);
console.log(state.playerChips);

if (state.phase === "playing") {
    console.log(state.playerCards);
    console.log(state.playerScore);
    console.log(state.dealerCards);

    state = playerStand(state);

    console.log("After player stands:");
    console.log(state.playerCards);
    console.log(state.dealerCards);
    console.log(state.result);
    console.log(state.message);
    console.log(state.playerChips);

} else {
    console.log("Blackjack occurred, cannot stand.");
    console.log(state.message);
    console.log(state.result);
}