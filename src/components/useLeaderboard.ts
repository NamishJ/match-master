import { useState, useEffect } from 'react';
import { getLocalLeaderboard, type LeaderboardEntry } from './LeaderboardUtils';

export function useLeaderboard() {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

    const refresh = () => {
        setEntries(getLocalLeaderboard());
    };

    useEffect(() => {
        refresh();
    }, []);

    return { entries, refresh };
}