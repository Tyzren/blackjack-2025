'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'

export default function AddChipsButton() {
  const { addChips, loading } = useAuth()
  const [amount, setAmount] = useState<number>(100)
  const [showModal, setShowModal] = useState(false)

  const handleAddChips = async () => {
    try {
      await addChips(amount)
      setShowModal(false)
      setAmount(100)
    } catch (error) {
      console.error('Failed to add chips:', error)
    }
  }

  if (!showModal) {
    return (
      <button
        onClick={() => setShowModal(true)}
        className="bg-green-700 hover:bg-green-600 text-white px-2 py-1 rounded transition-colors text-sm font-medium"
        title="Add Chips"
      >
        +
      </button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-gray-800 rounded p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold text-white mb-4">Add Chips</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min="10"
              step="10"
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded text-white focus:outline-none focus:ring-1 focus:ring-gray-600"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[100, 250, 500, 1000].map((preset) => (
              <button
                key={preset}
                onClick={() => setAmount(preset)}
                className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white py-2 rounded transition-colors text-sm"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex gap-2 mt-6">
            <button
              onClick={() => setShowModal(false)}
              className="flex-1 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white py-2 rounded transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              onClick={handleAddChips}
              className="flex-1 bg-green-700 hover:bg-green-600 text-white py-2 rounded transition-colors"
              disabled={loading || amount <= 0}
            >
              {loading ? 'Adding...' : `Add ${amount} Chips`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}