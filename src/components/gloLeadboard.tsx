import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from './firebase';
import { leaderboardError } from './globalLeaderboardUtils';
import styles from '../pages/Leaderboard.module.css';

type ScoreEntry = { id: string; name: string; moves: number; time: number };

export default function GloLeaderboard() {
    const [entries, setEntries] = useState<ScoreEntry[]>([]);
    const [sortBy, setSortBy] = useState<'moves' | 'time'>('time');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        setLoading(true);
        setError('');
        return onSnapshot(collection(db, 'scores'), { includeMetadataChanges: true }, (snapshot) => {
            setEntries(snapshot.docs.flatMap((doc) => {
                const entry = doc.data();
                if (typeof entry.name !== 'string' || !Number.isFinite(entry.moves) ||
                    !Number.isFinite(entry.time) || entry.moves < 0 || entry.time < 0) return [];
                return [{ id: doc.id, name: entry.name, moves: entry.moves, time: entry.time }];
            }));
            setLoading(snapshot.metadata.fromCache);
        }, (error) => {
            setError(leaderboardError(error));
            setLoading(false);
        });
    }, [attempt]);

    const sortedEntries = [...entries].sort((a, b) =>
        (a[sortBy] - b[sortBy]) || a.time - b.time || a.moves - b.moves || a.id.localeCompare(b.id));

    return (
        <div className={styles.container}>
            <h1>Global Leaderboard</h1>
            <div className={styles.tabs}>
                <button aria-pressed={sortBy === 'time'} onClick={() => setSortBy('time')}>Sort by Time</button>
                <button aria-pressed={sortBy === 'moves'} onClick={() => setSortBy('moves')}>Sort by Moves</button>
                <Link to='/'>Back to Home</Link>
            </div>
            {loading && <p role='status'>Connecting to the global leaderboard… Check your connection if this takes a while.</p>}
            {error && <div role='alert'><p>{error}</p><button onClick={() => setAttempt(value => value + 1)}>Retry</button></div>}
            {!loading && !error && entries.length === 0 && <p>No scores yet. Finish a game to add yours!</p>}
            {entries.length > 0 && <div className={styles['table-wrapper']}>
                <table className={styles.table}>
                    <thead><tr><th>Rank</th><th>Name</th><th>Time</th><th>Moves</th></tr></thead>
                    <tbody>{sortedEntries.map((entry, index) => (
                        <tr key={entry.id}>
                            <td>{index + 1}</td><td>{entry.name}</td>
                            <td>{Math.floor(entry.time / 60).toString().padStart(2, '0')}:{Math.floor(entry.time % 60).toString().padStart(2, '0')}</td>
                            <td>{entry.moves}</td>
                        </tr>
                    ))}</tbody>
                </table>
            </div>}
        </div>
    );
}
