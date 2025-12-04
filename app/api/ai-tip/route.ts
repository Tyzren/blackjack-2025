import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: Request) {
  try {
    const { playerHand, dealerUpCard, playerTotal } = await request.json();

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are a professional blackjack strategist. Analyze this blackjack situation and provide a brief, clear recommendation.

Player's hand: ${playerHand.map((card: any) => `${card.rank} of ${card.suit}`).join(', ')}
Player's total: ${playerTotal}
Dealer's up card: ${dealerUpCard.rank} of ${dealerUpCard.suit}

Based on basic blackjack strategy, should the player HIT or STAND? Provide a concise explanation (2-3 sentences max) of why.

Format your response as:
Recommendation: [HIT or STAND]
Reason: [ Extremely Brief explanation, just a basic reason, eg. 'Player has strong hand. Stand']`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ tip: text });
  } catch (error) {
    console.error('Error generating AI tip:', error);
    return NextResponse.json(
      { error: 'Failed to generate tip' },
      { status: 500 }
    );
  }
}