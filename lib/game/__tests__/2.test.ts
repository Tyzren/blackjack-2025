import { calculateHandValue, drawCard, getCardValue, isBlackjack, isBust } from '../deck';
import { Card } from '../types';

console.log('Hand Calculations');

function makeCard(rank: any, suit: any = 'hearts'): Card {
    return { rank, suit, id: `${suit}-${rank}-test` };
}

const hands = [
    [makeCard('5'), makeCard('9')], // 14
    [makeCard('5'), makeCard('9'), makeCard('A')], // 21
    [makeCard('5'), makeCard('9'), makeCard('A'), makeCard('K')], // 25
    [makeCard('5'), makeCard('9'), makeCard('A'), makeCard('K'), makeCard('Q')], // 35
];

hands.forEach((hand, i) => {
    const value = calculateHandValue(hand);
    const ranks = hand.map(c => c.rank).join(', ');
    console.log(`Hand ${i + 1}: [${ranks}] = ${value}`);
});

console.log('Ace checks');

const aceHands = [
    { cards: [makeCard('A'), makeCard('9')], expected: 20 },
    { cards: [makeCard('A'), makeCard('9'), makeCard('A')], expected: 21 },
    { cards: [makeCard('A'), makeCard('9'), makeCard('A'), makeCard('K')], expected: 21 },
];

aceHands.forEach(({ cards, expected}) => {
    const value = calculateHandValue(cards);
    const result = value === expected ? 'PASS' : 'FAIL';
    console.log(`${result}: ${value} (expected ${expected})`);
});

console.log('Blackjack checks');
const blackjackHands = [
    { cards: [makeCard('A'), makeCard('K')], expected: true },
    { cards: [makeCard('A'), makeCard('9'), makeCard('A')], expected: false },
    { cards: [makeCard('A'), makeCard('9'), makeCard('A'), makeCard('K')], expected: false },
];

blackjackHands.forEach(({ cards, expected}) => {
    const result = isBlackjack(cards) === expected ? 'PASS' : 'FAIL';
    console.log(`${result}: ${isBlackjack(cards)} (expected ${expected})`);
});

console.log('Bust checks');
const bustHands = [
    { cards: [makeCard('2'), makeCard('9')], expected: false },
    { cards: [makeCard('2'), makeCard('9'), makeCard('A')], expected: false },
    { cards: [makeCard('2'), makeCard('9'), makeCard('A'), makeCard('K')], expected: true },
    { cards: [makeCard('5'), makeCard('9'), makeCard('A'), makeCard('K'), makeCard('Q')], expected: true },
];

bustHands.forEach(({ cards, expected}) => {
    const result = isBust(cards) === expected ? 'PASS' : 'FAIL';
    console.log(`${result}: ${isBust(cards)} (expected ${expected})`);
});