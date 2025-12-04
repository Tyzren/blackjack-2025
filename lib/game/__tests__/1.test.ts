import { drawCard, getCardValue } from '../deck';

console.log('Random cards');
for (let i = 0; i < 10; i++) {
    const card = drawCard();
    console.log(card);
}

console.log('Card values');
for (let i = 0; i < 10; i++) {
    const card = drawCard();
    console.log(card.rank + ' = ' + getCardValue(card.rank));
}