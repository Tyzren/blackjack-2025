import { useState } from 'react';

interface Card {
  rank: string;
  suit: string;
}

export function useAITip() {
  const [tip, setTip] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const getAITip = async (
    playerHand: Card[],
    dealerUpCard: Card,
    playerTotal: number
  ) => {
    setLoading(true);
    try {
      const response = await fetch('/api/ai-tip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerHand, dealerUpCard, playerTotal }),
      });

      const data = await response.json();
      setTip(data.tip || 'Unable to generate tip');
    } catch (error) {
      setTip('Error fetching AI tip');
    } finally {
      setLoading(false);
    }
  };

  return { tip, loading, getAITip };
}