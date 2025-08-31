
import React, { useState, useEffect, useCallback } from 'react';
import { Takoyaki, TakoyakiStatus, GameStatus } from './types';
import { GRID_SIZE, GAME_DURATION_SECONDS, MAX_MISTAKES, RAW_TO_COOKING_A_THRESHOLD, COOKING_A_TO_PERFECT_A_THRESHOLD, PERFECT_A_TO_COOKING_B_THRESHOLD, COOKING_B_TO_PERFECT_B_THRESHOLD, PERFECT_B_TO_BURNT_THRESHOLD, BURNT_THRESHOLD, GAME_TICK_MS, SPAWN_CHANCE_PERCENT } from './constants';
import { TakoyakiComponent } from './components/Takoyaki';
import { Modal } from './components/Modal';
import { TakoyakiIcon, HeartIcon, TimerIcon } from './components/icons';

const initializeGrid = (): Takoyaki[] => {
  return Array.from({ length: GRID_SIZE }, (_, i) => ({
    id: i,
    status: TakoyakiStatus.EMPTY,
    progress: 0,
    cookSpeed: 1 + Math.random() * 0.5, // Give each a slight variance in speed
  }));
};

const App: React.FC = () => {
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [gridData, setGridData] = useState<Takoyaki[]>(initializeGrid);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_SECONDS);
  const [servedTakoyaki, setServedTakoyaki] = useState<number>(0);

  const resetGame = useCallback(() => {
    setGameStatus(GameStatus.IDLE);
    setGridData(initializeGrid());
    setScore(0);
    setMistakes(0);
    setTimeLeft(GAME_DURATION_SECONDS);
    setServedTakoyaki(0);
  }, []);

  useEffect(() => {
    if (gameStatus !== GameStatus.PLAYING) {
      return;
    }

    const gameInterval = setInterval(() => {
      // Timer update
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameStatus(GameStatus.GAME_OVER);
          return 0;
        }
        return prev - GAME_TICK_MS / 1000;
      });

      // Game logic update
      setGridData(prevGrid => {
        return prevGrid.map(takoyaki => {
          let { status, progress, cookSpeed } = takoyaki;

          // Spawn new takoyaki in empty slots
          if (status === TakoyakiStatus.EMPTY && Math.random() * 100 < SPAWN_CHANCE_PERCENT) {
            return { ...takoyaki, status: TakoyakiStatus.RAW, progress: 0 };
          }

          // Progress cooking
          if (status !== TakoyakiStatus.EMPTY && status !== TakoyakiStatus.RAW && status !== TakoyakiStatus.BURNT) {
            progress += cookSpeed;
          }

          // Update status based on progress
          switch (status) {
            case TakoyakiStatus.RAW:
              if (progress < RAW_TO_COOKING_A_THRESHOLD) progress += 5; // Quickly pour batter
              else status = TakoyakiStatus.COOKING_SIDE_A;
              break;
            case TakoyakiStatus.COOKING_SIDE_A:
              if (progress >= COOKING_A_TO_PERFECT_A_THRESHOLD) status = TakoyakiStatus.PERFECT_A;
              break;
            case TakoyakiStatus.PERFECT_A:
              if (progress >= PERFECT_A_TO_COOKING_B_THRESHOLD) status = TakoyakiStatus.COOKING_SIDE_B;
              break;
            case TakoyakiStatus.COOKING_SIDE_B:
              if (progress >= COOKING_B_TO_PERFECT_B_THRESHOLD) status = TakoyakiStatus.PERFECT_B;
              break;
            case TakoyakiStatus.PERFECT_B:
              if (progress >= PERFECT_B_TO_BURNT_THRESHOLD) status = TakoyakiStatus.BURNT;
              break;
          }
          if (progress >= BURNT_THRESHOLD) {
              status = TakoyakiStatus.BURNT;
          }

          return { ...takoyaki, status, progress };
        });
      });
    }, GAME_TICK_MS);

    return () => clearInterval(gameInterval);
  }, [gameStatus]);
  
  const handleMistake = () => {
      setMistakes(prev => {
          const newMistakes = prev + 1;
          if (newMistakes >= MAX_MISTAKES) {
              setGameStatus(GameStatus.GAME_OVER);
          }
          return newMistakes;
      });
  }

  const handleTakoyakiClick = (id: number) => {
    if (gameStatus !== GameStatus.PLAYING) return;

    const takoyaki = gridData.find(t => t.id === id);
    if (!takoyaki) return;

    switch (takoyaki.status) {
      case TakoyakiStatus.PERFECT_A:
        // Flip it
        setGridData(prev => prev.map(t => t.id === id ? { ...t, status: TakoyakiStatus.COOKING_SIDE_B, progress: 0 } : t));
        break;
      case TakoyakiStatus.PERFECT_B:
        // Serve it
        setScore(prev => prev + 100);
        setServedTakoyaki(prev => prev + 1);
        setGridData(prev => prev.map(t => t.id === id ? { ...initializeGrid()[0], id: id } : t));
        break;
      case TakoyakiStatus.BURNT:
        // Clear burnt one
        setGridData(prev => prev.map(t => t.id === id ? { ...initializeGrid()[0], id: id } : t));
        handleMistake();
        break;
      case TakoyakiStatus.EMPTY:
        break;
      default:
        // Any other click is a mistake
        handleMistake();
        break;
    }
  };

  const startGame = () => {
      resetGame();
      setGameStatus(GameStatus.PLAYING);
  }

  const renderModal = () => {
    if (gameStatus === GameStatus.IDLE) {
      return (
        <Modal title="たこ焼き修行" buttonText="ゲーム開始！" onButtonClick={startGame}>
          <p>アツアツのたこ焼きを作ろう！</p>
          <p>「いまだ！」でひっくり返して、「完成！」で盛り付けよう。</p>
          <p>タイミングが命！焦がしたり、早すぎると失敗だよ。</p>
        </Modal>
      );
    }
    if (gameStatus === GameStatus.GAME_OVER) {
      return (
        <Modal title="ゲームオーバー" buttonText="もう一度！" onButtonClick={resetGame}>
          <p className="text-2xl">スコア: {score}</p>
          <p className="text-lg">完成したたこ焼き: {servedTakoyaki}個</p>
        </Modal>
      );
    }
    return null;
  };

  return (
    <div className="bg-amber-100 min-h-screen flex flex-col items-center justify-center p-4 selection:bg-red-200">
      <div className="w-full max-w-2xl mx-auto">
        <header className="mb-4 text-center">
          <h1 className="text-5xl font-jp text-amber-900 drop-shadow-lg">たこ焼きマスター</h1>
        </header>
        
        <div className="flex justify-between items-center bg-white/70 backdrop-blur-sm rounded-xl shadow-md p-4 mb-4">
            <div className="flex items-center space-x-2 text-2xl font-bold text-amber-800">
                <TakoyakiIcon className="w-8 h-8"/>
                <span>{score}</span>
            </div>
            <div className="flex items-center space-x-2 text-2xl font-bold text-gray-700">
                <TimerIcon className="w-8 h-8"/>
                <span>{Math.ceil(timeLeft)}</span>
            </div>
            <div className="flex items-center space-x-1 text-red-500">
                {Array.from({length: MAX_MISTAKES}).map((_, i) => (
                    <HeartIcon key={i} className={`w-8 h-8 transition-opacity ${i < mistakes ? 'opacity-20' : 'opacity-100'}`} />
                ))}
            </div>
        </div>

        <main className="relative bg-gray-800 p-4 rounded-xl shadow-inner">
          {renderModal()}
          <div className="grid grid-cols-3 gap-4">
            {gridData.map(takoyaki => (
              <div key={takoyaki.id} className="flex justify-center items-center">
                <TakoyakiComponent
                  takoyaki={takoyaki}
                  onClick={() => handleTakoyakiClick(takoyaki.id)}
                />
              </div>
            ))}
          </div>
        </main>

        <div className="mt-4 p-4 bg-red-800 rounded-lg shadow-lg min-h-[80px]">
            <h3 className="text-center font-jp text-white mb-2">お皿</h3>
            <div className="flex flex-wrap gap-2 justify-center">
                {Array.from({length: servedTakoyaki}).map((_, i) => (
                   <div key={i} className="w-8 h-8 bg-amber-600 rounded-full shadow-sm"></div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;
