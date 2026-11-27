import { collection, doc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { LeaderboardEntry } from './LeaderboardUtils';

export function createGlobalScore(entry: LeaderboardEntry) {
    // Keep the same document on retry so a score cannot be added twice.
    return { reference: doc(collection(db, 'scores')), entry };
}

export function saveGlobalScore(score: ReturnType<typeof createGlobalScore>) {
    return setDoc(score.reference, score.entry);
}

export function leaderboardError(error: unknown): string {
    const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : 'unknown';
    if (code === 'permission-denied') {
        return 'Firebase denied access to scores. The Firestore security rules need to allow this leaderboard operation (permission-denied).';
    }
    if (code === 'unavailable') return 'Firebase is unavailable. Check your connection and try again.';
    return `Could not connect to the global leaderboard (${code}). Please try again.`;
}
