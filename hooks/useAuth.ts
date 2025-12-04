import { useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';
import { AuthContextType } from '@/lib/firebase/types';

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  return context;
}