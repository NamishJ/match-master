/*
The way this works is the data that was originally in playergrid/targetgrid has been moved over to here.
this is because those classes dont really need that data and this file which will continously be checking the state of the game to find the winner
needs that data! That's why the code was transferred here.

When importing, youre not importing the class per say, but the methods that u can use.
So for example, we import gentargetgrid, etc and thos are methods we can use. We dont import the class as a whole (so if i import playergrid i cant just do playergrid[i])
i have to move the data over so i can use it. 
*/

import React, { useEffect, useRef, useState } from 'react';
// import { useNavigate } from 'react-router';
import { 
    generateTargetGrid, 
    shuffle, 
    getGameTiles,
    locateEmpty,
    isAdjacentToEmpty,
    getInnerGrid,
    arraysEqual,
    getAdjacentFlatIndex,
    type direction,
} from '../assets/utils';
import PlayerGrid from './PlayerGrid';
import TargetGrid from './TargetGrid';
import Timer from './Timer';
import { motion, AnimatePresence } from 'motion/react';
import { useSwipeable } from 'react-swipeable';
import styles from './OnePlayerGame.module.css'
import { saveToLocalLeaderboard } from './LeaderboardUtils';
import { useLeaderboard } from '../components/useLeaderboard'
import { createGlobalScore, saveGlobalScore, leaderboardError } from './globalLeaderboardUtils';

// Replace magic numbers (5) with these constants
let NUM_ROWS = 5;
let NUM_COLS = 5;



const OnePlayerGame: React.FC = () => {

    // const navigate = useNavigate();

    const [playerTiles, setPlayerTiles] = useState(shuffle(getGameTiles()))
    const [emptyPos, setEmptyPos] = useState(locateEmpty(playerTiles))
    const [targetTiles, setTargetTiles] = useState(generateTargetGrid())
    const [gameWon, setGameWon] = useState(false)
    const [moveCount, setMoveCount] = useState(0)
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const [time, setTime] = useState(0);
    const [hasGameStarted, setHasGameStarted] = useState(false);
    const { refresh } = useLeaderboard();
    const pendingScore = useRef<ReturnType<typeof createGlobalScore> | null>(null);
    const [uploadState, setUploadState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
    const [uploadError, setUploadError] = useState('');

    const resetGame = () => {
        pendingScore.current = null;
        setUploadState('idle');
        setUploadError('');
        const newTiles = shuffle(getGameTiles());
    
        setPlayerTiles(newTiles);
        setEmptyPos(locateEmpty(newTiles));
        setTargetTiles(generateTargetGrid());
        setGameWon(false);
        setMoveCount(0);
        setTime(0);
        setIsTimerRunning(false);
        setHasGameStarted(false);
    }

    const checkWin = () => {
        let inner = getInnerGrid(playerTiles);
        let innerColors = inner.map((value) => value.color);
        let targetColors = targetTiles.map((value) => value.color);
        if (arraysEqual(innerColors, targetColors)) {
            
            console.log("You Won");
            setGameWon(true);
            setIsTimerRunning(false);
            // ask for a username             handleGameEnd()
            // const playerName = prompt("YOU WON! Enter a name to show: ") || "Anonymous";
        }
    }

    useEffect(() => {
        if (gameWon) {
            const waitForAnim = setTimeout(() => {
                handleGameEnd();
            }, 600); // 600 to delay game for animation to play
            return () => clearTimeout(waitForAnim);
        }
    }, [gameWon])

    useEffect(() => {
        checkWin();
    }, [playerTiles])

    // Swipe/KB Handler Helper
    const fillEmptyTileFromDirection = (dir: direction) => {
        if (gameWon) {
            return;
        }
        swapWithEmpty(getAdjacentFlatIndex(emptyPos, dir, NUM_ROWS, NUM_COLS));
    }

    const uploadScore = async () => {
        const score = pendingScore.current;
        if (!score) return;
        setUploadState('saving');
        setUploadError('');
        try {
            await saveGlobalScore(score);
            if (pendingScore.current === score) setUploadState('saved');
        } catch (error) {
            if (pendingScore.current === score) {
                setUploadState('error');
                setUploadError(leaderboardError(error));
            }
        }
    };

    const handleGameEnd = () => {
        if (pendingScore.current) return;
        const newEntry = {
            name: (prompt("YOU WON! Enter a nickname for the local and public global leaderboards:")?.trim() || "Anon").slice(0, 40),
            time: time,
            moves: moveCount,
            date: new Date().toISOString() // universal way of showing date.
        };
        saveToLocalLeaderboard(newEntry);
        refresh();
        pendingScore.current = createGlobalScore(newEntry);
        void uploadScore();
    }

    // Keyboard Event Handlers
    useEffect(() => {

        // Handler
        const handler = (event: KeyboardEvent) => {

            let dir: direction = undefined;
            // Move empty space in OPPOSITE direction of keypress
            // TODO
            // Use method 'getAdjacentFlatIndex' from utils with 'swapWithEmpty' 
            // event.key contains string of pressed key
            switch (event.key) {
                case "ArrowLeft":
                    dir = 'right'              
                    break;
                case "ArrowRight":
                    dir = 'left'
                    break;
                case "ArrowUp":
                    dir = 'down'
                    break;
                case "ArrowDown":
                    dir = 'up'
                    break;
                default:
                    // Optionally handle other keys or do nothing
                    break;
            }
            
            if(dir) {
                // TO prevent scroll
                event.preventDefault();
                fillEmptyTileFromDirection(dir);
            }
        };
        
        // Event Listener
        window.addEventListener('keydown', handler);

        // Clean up on umount
        return () => {
            window.removeEventListener('keydown', handler); // Clean up on unmount
        };
    })

    // Swipe Event Handlers (Added directly to game wrapper div)
    const swipeHandlers = useSwipeable({
        onSwipedLeft: () => fillEmptyTileFromDirection('right'),
        onSwipedRight: () => fillEmptyTileFromDirection('left'),
        onSwipedUp: () => fillEmptyTileFromDirection('down'),
        onSwipedDown: () => fillEmptyTileFromDirection('up'),
        preventScrollOnSwipe: true,
        trackTouch: true
      });

    const swapWithEmpty = (pos: number) => {
        // might be redundant but for extra net so that game does not cont after gameWon true
        if (gameWon) {
            return;
        }

        // getAdjacentFlatIndex returns -1 when there the adjacent cell in
        // the specified direction is out of bounds. We still want to use this
        // method, so add a condition on pos
        if(pos >= 0 && pos < NUM_ROWS * NUM_COLS) {

            let newPlayerTiles = [...playerTiles];

            // Swap
            let temp = newPlayerTiles[pos];
            newPlayerTiles[pos] = newPlayerTiles[emptyPos];
            newPlayerTiles[emptyPos] = temp;
    
            // Update
            setPlayerTiles(newPlayerTiles);
            setEmptyPos(pos);

            // update amount of moves
            setMoveCount(moveCount + 1);

            // start Timer maybe (first move dependency)
            if (!hasGameStarted) {
                setHasGameStarted(true);
                setIsTimerRunning(true);
            }
        }
    }

    const tileClickHandler = (pos: number) => {
        if (gameWon) {
            return;
        } 
        if(isAdjacentToEmpty(pos, emptyPos, NUM_ROWS, NUM_COLS)) {
            swapWithEmpty(pos);
        }
    }

    return (
        <>
            <motion.div 
            layout
            className={styles['game-wrapper']}>
                <AnimatePresence>
                    { true && (
                        <motion.div 
                        key="top"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className={styles['target-grid-container']}
                        layout
                        // Try 'circOut', 'easeInOut', 'anticipate'
                        >
                            <div className={styles['tg-spacer-left']}></div>
                            <TargetGrid 
                            tiles={targetTiles}
                            className={styles['target-grid']}
                            />
                            <div className={styles['tg-spacer-right']}>
                                <button onClick={resetGame}>
                                    Reset
                                </button>
                                {
                                    gameWon ? (
                                        <div className={styles['win-container']}>
                                            You Won!
                                        </div>
                                    ) : (
                                        <></>
                                    )
                                }
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.div  
                key="bottom"
                layout // enable layout animation onces top div is removed
                transition={{ duration: 1, ease: 'linear'}}
                {...swipeHandlers} 
                className={styles['player-grid-container']}>
                    <PlayerGrid 
                    tiles={playerTiles} 
                    tileClickHandler={tileClickHandler}
                    className={styles['player-grid']}
                    />
                    <div className={styles['hud']}>
                        <Timer 
                            isRunning={isTimerRunning}
                            time={time}
                            setTime={setTime}>
                        </Timer>
                        <span>Moves: {moveCount}</span> 
                    </div>
                </motion.div>
            </motion.div>
            {uploadState === 'saving' && <p role='status'>Score saved locally. Uploading to the global leaderboard… Keep this page open until it finishes.</p>}
            {uploadState === 'saved' && <p role='status'>Score saved to the local and global leaderboards!</p>}
            {uploadState === 'error' && <div role='alert'>
                <p>Your score is saved locally. {uploadError}</p>
                <button onClick={() => void uploadScore()}>Retry global upload</button>
            </div>}
        </>
    );
};

export default OnePlayerGame;
