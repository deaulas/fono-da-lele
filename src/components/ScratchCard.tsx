'use client';

import React, { useRef, useEffect, useState } from 'react';
import styles from './ScratchCard.module.css';

interface ScratchCardProps {
  word: string;
  isCompleted: boolean;
  onComplete: () => void;
}

export default function ScratchCard({ word, isCompleted, onComplete }: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    // Reset canvas when word changes or it un-completes
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // Resize canvas to match container exactly
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [word]); // Reset on word change

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    return {
      x: (e as React.MouseEvent).clientX - rect.left,
      y: (e as React.MouseEvent).clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (isCompleted) return;
    setIsDrawing(true);
    setLastPos(getCoordinates(e));
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || isCompleted || !lastPos) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const currentPos = getCoordinates(e);

    ctx.beginPath();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 45; // Grossura da "canetinha"
    ctx.strokeStyle = '#fde047'; // Amarelo
    
    ctx.moveTo(lastPos.x, lastPos.y);
    ctx.lineTo(currentPos.x, currentPos.y);
    ctx.stroke();

    setLastPos(currentPos);
    
    // Check completion less frequently to save performance
    if (Math.random() > 0.8) {
      checkCompletion();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    setLastPos(null);
    checkCompletion();
  };

  const checkCompletion = () => {
    if (isCompleted) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // Reduzimos a área de verificação para performance
    const step = 4; 
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    
    let paintedPixels = 0;
    let totalPixels = 0;

    for (let i = 3; i < imageData.length; i += 4 * step) {
      totalPixels++;
      if (imageData[i] > 0) { // Se o alpha > 0, tem tinta
        paintedPixels++;
      }
    }

    const percentage = paintedPixels / totalPixels;
    if (percentage > 0.4) {
      onComplete(); // Atingiu 40% da área, considera ganho!
    }
  };

  return (
    <div 
      className={`${styles.cardContainer} ${isCompleted ? styles.completed : ''}`}
      ref={containerRef}
    >
      <canvas
        ref={canvasRef}
        className={`${styles.canvas} ${isCompleted ? styles.fadeOut : ''}`}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={(e) => {
          // Previne rolagem da tela no celular ao pintar
          // Mas como React usa passive events, o CSS touch-action: none é que resolve
          draw(e);
        }}
        onTouchEnd={stopDrawing}
        onTouchCancel={stopDrawing}
      />
      <div className={`${styles.wordText} ${isCompleted ? styles.textCompleted : ''}`}>
        {word}
      </div>
    </div>
  );
}
