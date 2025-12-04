'use client'

import { Card as CardType } from '@/lib/game/types'

interface CardProps {
  card: CardType
  faceDown?: boolean
}

export default function Card({ card, faceDown = false }: CardProps) {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds'
  
  const suitSymbols: Record<string, string> = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠'
  }

  if (faceDown) {
    return (
      <div className="relative w-24 h-32 bg-blue-900 border-2 border-blue-700 rounded-lg flex items-center justify-center shadow-lg">
        <div className="text-blue-700 text-4xl font-bold">🂠</div>
      </div>
    )
  }

  return (
    <div className={`relative w-24 h-32 bg-white border-2 ${isRed ? 'border-red-600' : 'border-gray-800'} rounded-lg shadow-lg`}>
      <div className={`absolute top-1 left-2 ${isRed ? 'text-red-600' : 'text-gray-900'} font-bold text-lg`}>
        {card.rank}
        <div className="text-2xl leading-none">{suitSymbols[card.suit]}</div>
      </div>
      <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 ${isRed ? 'text-red-600' : 'text-gray-900'} text-5xl font-bold`}>
        {suitSymbols[card.suit]}
      </div>
      <div className={`absolute bottom-1 right-2 ${isRed ? 'text-red-600' : 'text-gray-900'} font-bold text-lg rotate-180`}>
        {card.rank}
        <div className="text-2xl leading-none">{suitSymbols[card.suit]}</div>
      </div>
    </div>
  )
}