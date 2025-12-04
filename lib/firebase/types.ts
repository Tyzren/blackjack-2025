import { User } from "firebase/auth";

export interface UserData {
    uid: string;
    email: string;
    displayName: string;
    chips: number;
    createdAt: number;
    lastLogin: number;
    photoURL: string | null;
    gamesPlayed?: number;
    gamesWon?: number;
    gamesLost?: number;
}

export interface GameHistory {
    id: string;
    uid: string;
    timestamp: number;
    bet: number;
    result: 'win' | 'loss' | 'push';
    chipsWon: number;
    playerHand: string[];
    dealerHand: string[];
    playerScore: number;
    dealerScore: number;
}

export interface AuthContextType {
    user: User | null;
    userData: UserData | null;
    loading: boolean;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
    signUpWithEmail: (email: string, password: string, name: string) => Promise<void>;
    signInWithEmail: (email: string, password: string) => Promise<void>;
    addChips: (amount: number) => Promise<void>;
}