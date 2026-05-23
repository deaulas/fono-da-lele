'use client';

import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import ScratchCard from './ScratchCard';
import styles from './FonoGame.module.css';

const GRUPO_A = ['barraca', 'barra', 'burro', 'cachorro', 'churrasco', 'corrida', 'corrupto', 'errado', 'erro', 'ferrado', 'ferradura', 'ferro', 'garrafa', 'gorro', 'horrível', 'irritado', 'jarra', 'serrote', 'serra', 'sorriso', 'terremoto', 'torre'];
const GRUPO_B = ['batena', 'cadeira', 'camarão', 'coleira', 'coroa', 'faqueiro', 'feira', 'geladeira', 'gonla', 'jacaré', 'lino', 'madeira', 'muro', 'pera', 'periquato', 'picaeta', 'pirata', 'pinueta', 'tabuleiro', 'tubarão', 'zero', 'bariga', 'biro', 'caro', 'banana', 'caro', 'geladeira', 'liro', 'madeira', 'muro', 'pera', 'zero'];

const TOTAL_ROUNDS = 5;

// Fisher-Yates Shuffle
function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export default function FonoGame() {
  const [rounds, setRounds] = useState<{a: string, b: string}[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [paintedA, setPaintedA] = useState(false);
  const [paintedB, setPaintedB] = useState(false);
  const [animatingOut, setAnimatingOut] = useState(false);
  const [isWon, setIsWon] = useState(false);

  useEffect(() => {
    generateGame();
  }, []);

  const generateGame = () => {
    const shuffledA = shuffleArray(GRUPO_A);
    const shuffledB = shuffleArray(GRUPO_B);
    
    const newRounds = [];
    for (let i = 0; i < TOTAL_ROUNDS; i++) {
      newRounds.push({
        a: shuffledA[i],
        b: shuffledB[i]
      });
    }
    
    setRounds(newRounds);
    setCurrentRound(0);
    setPaintedA(false);
    setPaintedB(false);
    setIsWon(false);
  };

  useEffect(() => {
    // Check if both are painted
    if (paintedA && paintedB && !animatingOut && !isWon) {
      if (currentRound === TOTAL_ROUNDS - 1) {
        // Win!
        setTimeout(() => {
          setIsWon(true);
          triggerConfetti();
        }, 800);
      } else {
        // Next phase
        setAnimatingOut(true);
        setTimeout(() => {
          setCurrentRound(prev => prev + 1);
          setPaintedA(false);
          setPaintedB(false);
          setAnimatingOut(false);
        }, 1200);
      }
    }
  }, [paintedA, paintedB, currentRound, animatingOut, isWon]);

  const triggerConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({ particleCount: 7, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'] });
      confetti({ particleCount: 7, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'] });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  };

  if (rounds.length === 0) return <div className={styles.container}>Carregando...</div>;

  const progressPercentage = (currentRound / TOTAL_ROUNDS) * 100;

  return (
    <div className={styles.container}>
      {/* HEADER FIXO */}
      <div className={styles.topBar}>
        <h1 className={styles.titleMini}>Fono da Lelê</h1>
      </div>

      {/* HEADER / CONTADOR */}
      {!isWon && (
        <div className={styles.header}>
          <div className={styles.progressBarContainer}>
            <div className={styles.progressBarFill} style={{ width: `${progressPercentage}%` }}></div>
            <span className={styles.progressText}>Fase {currentRound + 1} de {TOTAL_ROUNDS}</span>
          </div>
        </div>
      )}

      {/* GAME AREA */}
      {!isWon ? (
        <div className={`${styles.gameArea} ${animatingOut ? styles.slideOut : styles.slideIn}`}>
          {/* CARTÃO A */}
          <ScratchCard 
            word={rounds[currentRound].a} 
            isCompleted={paintedA} 
            onComplete={() => setPaintedA(true)} 
          />

          {/* CARTÃO B */}
          <ScratchCard 
            word={rounds[currentRound].b} 
            isCompleted={paintedB} 
            onComplete={() => setPaintedB(true)} 
          />
        </div>
      ) : (
        /* WIN SCREEN */
        <div className={styles.winScreen}>
          <h1 className={styles.winTitle}>Você é Incrível!</h1>
          <p className={styles.winSubtitle}>Completou todas as palavras com perfeição!</p>
          <div className={styles.stars}>⭐⭐⭐⭐⭐</div>
        </div>
      )}

      {/* BOTÃO UNIFICADO FIXO NO RODAPÉ */}
      <button className={styles.unifiedRestartBtn} onClick={generateGame}>
        {isWon ? 'Jogar Novamente' : 'Reiniciar'}
      </button>
    </div>
  );
}
