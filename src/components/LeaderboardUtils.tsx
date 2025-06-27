import React from "react";
import type { LargeNumberLike } from "crypto";

export type LeaderboardEntry = {
    name: string; // username
    time: number; // in secs
    moves: number;
    date?: string; // opt, for display
}

const LOCAL_KEY = 'local-leaderboard';

const dummyLeaderboard: LeaderboardEntry[] = [
    {
        name: 'Govind',
        time: 76,
        moves: 55,
        date: undefined
    },
    {
        name: 'Namish',
        time: 44,
        moves: 245,
        date: undefined
    }
]

export const getDummyLeaderboard = (): LeaderboardEntry[] => {
    return dummyLeaderboard;
}

export const getLocalLeaderboard = (): LeaderboardEntry[] => {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
};

export const saveToLocalLeaderboard = (entry: LeaderboardEntry) => {
    const current = getLocalLeaderboard();
    current.push(entry);
    current.sort((a, b) => (a.time - b.time) || (a.moves - b.moves));
    localStorage.setItem(LOCAL_KEY, JSON.stringify(current));
}

export const clearLocalLeaderboard = () => {
    localStorage.removeItem(LOCAL_KEY);
}

export const deleteLeaderboardEntry = (indexToDelete: number) => {
    const current = getLocalLeaderboard();
    current.splice(indexToDelete, 1);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(current));
}