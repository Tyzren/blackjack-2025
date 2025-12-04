import { createInitialGameState, resetGameState } from "../gameState";
import { placeBet, playerStand } from "../actions";
import { createHistoryEntry, calculateHistoryStats } from "../history";
import { GameHistory } from "../types";

console.log("Create History");

let state = createInitialGameState(1000);
state = placeBet(state, 100);

if (state.phase === "playing") {
    state = playerStand(state);
}

const entry = createHistoryEntry(state);

if (entry) {
    console.log(entry);
    const checks = [
        { name: 'Has ID', pass: entry.id.length > 0 },
        { name: 'Has timestamp', pass: entry.timestamp > 0 },
        { name: 'Has bet', pass: entry.bet === 100 },
        { name: 'Has result', pass: entry.result !== null },
        { name: 'Has scores', pass: entry.playerScore > 0 && entry.dealerScore > 0 },
        { name: 'Chips change calculated', pass: typeof entry.chipsChange === 'number' },
    ];

    checks.forEach(({ name, pass }) => {
        console.log(`${name}: ${pass ? 'PASS' : 'FAIL'}`);
    });
} else {
    console.log("No history entry created");
}

console.log("Calculate History Stats");
const history: GameHistory[] = [
    {
    id: '1',
    timestamp: Date.now() - 5000,
    bet: 50,
    result: 'player-win',
    playerScore: 20,
    dealerScore: 18,
    playerFinalChips: 1050,
    chipsChange: 50,
  },
  {
    id: '2',
    timestamp: Date.now() - 4000,
    bet: 100,
    result: 'dealer-win',
    playerScore: 18,
    dealerScore: 21,
    playerFinalChips: 950,
    chipsChange: -100,
  },
  {
    id: '3',
    timestamp: Date.now() - 3000,
    bet: 75,
    result: 'player-blackjack',
    playerScore: 21,
    dealerScore: 19,
    playerFinalChips: 1062,
    chipsChange: 112,
  },
  {
    id: '4',
    timestamp: Date.now() - 2000,
    bet: 50,
    result: 'push',
    playerScore: 19,
    dealerScore: 19,
    playerFinalChips: 1062,
    chipsChange: 0,
  },
  {
    id: '5',
    timestamp: Date.now() - 1000,
    bet: 150,
    result: 'dealer-win',
    playerScore: 22,
    dealerScore: 20,
    playerFinalChips: 912,
    chipsChange: -150,
  },
];

const stats = calculateHistoryStats(history);
console.log(stats);

const statsChecks = [
  { name: 'Total games = 5', pass: stats.totalGames === 5 },
  { name: 'Wins = 2', pass: stats.wins === 2 },
  { name: 'Losses = 2', pass: stats.losses === 2 },
  { name: 'Pushes = 1', pass: stats.pushes === 1 },
  { name: 'Blackjacks = 1', pass: stats.blackjacks === 1 },
  { name: 'Total winnings = 162', pass: stats.totalWinnings === 162 },
  { name: 'Total losses = 250', pass: stats.totalLosses === 250 },
  { name: 'Win rate = 40%', pass: stats.winRate === 40 },
];

statsChecks.forEach(({ name, pass }) => {
    console.log(`${name}: ${pass ? 'PASS' : 'FAIL'}`);
});