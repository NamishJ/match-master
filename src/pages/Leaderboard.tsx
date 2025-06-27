import React, { useState, useEffect } from 'react';
import { 
    getLocalLeaderboard, 
    getDummyLeaderboard,
    type LeaderboardEntry 
} from '../components/LeaderboardUtils';
import { useNavigate } from 'react-router-dom';
import styles from './Leaderboard.module.css';
import { useLeaderboard } from '../components/useLeaderboard';
import { clearLocalLeaderboard } from '../components/LeaderboardUtils';
import { deleteLeaderboardEntry } from '../components/LeaderboardUtils';

const Leaderboard: React.FC = () => {
    // const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const { entries, refresh } = useLeaderboard();
    const [sortBy, setSortBy] = useState<'time' | 'moves'>('time');
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 5;
    const navigate = useNavigate();

    useEffect(() => {
        refresh();
    }, [])

    const sortedEntries = [...entries].sort((a,b) => {
        if (sortBy === 'time') {
            return a.time - b.time;
        }
        return a.moves - b.moves;
    });

    const startIdx = (currentPage - 1) * entriesPerPage;
    const endIdx = startIdx + entriesPerPage;
    const currentPageEntries = sortedEntries.slice(startIdx, endIdx);
    const totalPages = Math.ceil(sortedEntries.length / entriesPerPage);

    return (
        <div className = {styles.containter}>
            <h1>Local Leaderboard</h1>

            <div className={styles.tabs}>
                <button onClick={() => setSortBy('time')} className={sortBy === 'time' ? styles.active : ''}>
                    Sort by Time
                </button>
                <button onClick={() => setSortBy('moves')} className={sortBy === 'moves' ? styles.active : ''}>
                    Sort by Moves
                </button>

                {entries.length > 0 && (
                <button onClick={() => {
                    if (window.confirm("Are you sure you want to delete ALL your local scores?")) {
                        clearLocalLeaderboard();
                        refresh();
                        setCurrentPage(1);
                    }
                }}>
                    Delete All LOCAL Scores
                </button>
                )}

                <button onClick={() => navigate('/')}>Back to Home</button>
            </div>

            <div className={styles['table-wrapper']}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Name</th>
                        <th>Time</th>
                        <th>Moves</th>
                        {/*
                        <th className={styles.desktopOnly}>Time of Score</th>
                        <th className={styles.desktopOnly}>Date of Score</th>
                        <th>Actions</th>
                        */}
                    </tr>
                </thead>
                <tbody>
                    {currentPageEntries.map((entry, idx) => (
                        <tr key={idx}>
                            <td>{idx + 1}</td>
                            <td>{entry.name}</td>
                            <td>{formatTime(entry.time)}</td>
                            <td>{entry.moves}</td>
                            {/*
                            <td className={styles.desktopOnly}>{formatScoreTime(entry.date)}</td>
                            <td className={styles.desktopOnly}>{formatScoreDate(entry.date)}</td>
                            
                            <td>
                                <button onClick={() => {
                                    const confirmDel = window.confirm('Delete this Score?');
                                    if (confirmDel) {
                                        deleteLeaderboardEntry((currentPage - 1) * entriesPerPage + idx);
                                        refresh();
                                    }
                                }}
                                style={{
                                    background: '#ff4d4f',
                                    color: 'white',
                                    border: 'none',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}>
                                Delete
                                </button> 
                            </td>
                            */}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <div className={styles.pagination}>
            {Array.from({ length: totalPages }, (_, i) => (
            <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={currentPage === i + 1 ? styles.activePage : ''}>
                {i + 1}
            </button>
            ))}
        </div>
    </div>
    );
};



function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
}

/*
This code worked but showed months as 15 sometimes
function formatScoreDate(dateStr?: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const day = date.getDate().toString().padStart(2, '0'); // MM
    const month = date.getDate().toString().padStart(2, '0'); // DD
    const year = date.getFullYear(); // YYYY
    return `${day}/${month}/${year}`;
}
*/

function formatScoreDate(iso: string = ''): string {
    const date = new Date(iso);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`
}

/* same thing as earlier but time was not shown well
function formatScoreTime(dateStr?: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour12: false}) // hour:mins:sec
}
*/

function formatScoreTime(iso: string = ''): string {
    const date = new Date(iso);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
}

export default Leaderboard;