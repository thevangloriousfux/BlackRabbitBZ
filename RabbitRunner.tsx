
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';

interface RabbitRunnerProps {
  onClose: () => void;
}

type LaneType = 'PATH' | 'GAP' | 'ROOT';

interface Row {
  id: number;
  z: number; // 0 (far) to 1.2 (past player)
  lanes: LaneType[];
  collectibles: (number | null)[]; // lane index or null
}

export const RabbitRunner: React.FC<RabbitRunnerProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [debug, setDebug] = useState(false);

  const gameRef = useRef({
    rows: [] as Row[],
    nextId: 0,
    speed: 0.006,
    distance: 0,
    // Rotation: 0=Bottom, 1=Right, 2=Top, 3=Left (Indices of lanes)
    // We track logical lane at bottom. Swiping right (CW) means the lane that was at Left (3) comes to Bottom (0).
    targetRotation: 0, // In radians
    currentRotation: 0, // In radians
    currentBottomLane: 0, 
    lastSpawnZ: 0,
    frameCount: 0,
    touchStart: { x: 0, y: 0 },
    lastUpdateTime: 0,
    playerZ: 0.85, // Fixed position on screen
    laneCount: 4,
    pathHistory: [] as number[], // To guarantee solvability
  });

  const generateRow = useCallback(() => {
    const g = gameRef.current;
    const lastLane = g.pathHistory.length > 0 ? g.pathHistory[g.pathHistory.length - 1] : 0;
    
    // Simple solvability: always ensure at least two lanes are reachable from the last valid lane
    // In our 4-lane tunnel, you can only switch to adjacent lanes (logical 90 deg)
    const lanes: LaneType[] = ['GAP', 'GAP', 'GAP', 'GAP'];
    
    // Guarantee a path exists
    const validLanes = [lastLane, (lastLane + 1) % 4, (lastLane + 3) % 4];
    const chosenLane = validLanes[Math.floor(Math.random() * validLanes.length)];
    lanes[chosenLane] = 'PATH';
    g.pathHistory.push(chosenLane);
    if (g.pathHistory.length > 10) g.pathHistory.shift();

    // Add random paths to other lanes
    for (let i = 0; i < 4; i++) {
      if (lanes[i] === 'PATH') continue;
      const rand = Math.random();
      if (rand > 0.6) lanes[i] = 'PATH';
      else if (rand > 0.4) lanes[i] = 'ROOT';
      else lanes[i] = 'GAP';
    }

    // Collectibles
    const collectibles = [null, null, null, null] as (number | null)[];
    if (Math.random() > 0.9) {
      const cLane = Math.floor(Math.random() * 4);
      if (lanes[cLane] === 'PATH') collectibles[cLane] = Math.floor(Math.random() * 3);
    }

    return {
      id: g.nextId++,
      z: 0,
      lanes,
      collectibles
    };
  }, []);

  const resetGame = useCallback(() => {
    gameRef.current.rows = [];
    gameRef.current.nextId = 0;
    gameRef.current.speed = 0.007;
    gameRef.current.distance = 0;
    gameRef.current.targetRotation = 0;
    gameRef.current.currentRotation = 0;
    gameRef.current.currentBottomLane = 0;
    gameRef.current.lastSpawnZ = 0;
    gameRef.current.frameCount = 0;
    gameRef.current.pathHistory = [0];
    
    // Pre-populate track
    for (let i = 0; i < 20; i++) {
      const row = generateRow();
      row.z = i * 0.1;
      gameRef.current.rows.push(row);
    }
    gameRef.current.lastSpawnZ = 1.9;

    setScore(0);
    setCombo(1);
    setGameOver(false);
  }, [generateRow]);

  const handleRotate = useCallback((dir: 'left' | 'right') => {
    if (gameOver) return;
    const g = gameRef.current;
    const step = Math.PI / 2;
    if (dir === 'left') {
      g.targetRotation += step;
      g.currentBottomLane = (g.currentBottomLane + 1) % 4;
    } else {
      g.targetRotation -= step;
      g.currentBottomLane = (g.currentBottomLane + 3) % 4;
    }
  }, [gameOver]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'a' || e.key === 'ArrowLeft') handleRotate('left');
      if (e.key === 'd' || e.key === 'ArrowRight') handleRotate('right');
      if (e.key.toLowerCase() === 'd') setDebug(prev => !prev);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleRotate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrame: number;

    const drawRabbit = (ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) => {
      ctx.save();
      ctx.translate(x, y);
      
      const bob = Math.sin(frame * 0.2) * 2;
      ctx.fillStyle = '#000';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;

      // Ears
      ctx.beginPath();
      ctx.ellipse(-10, -40 + bob, 8, 20, -0.1, 0, Math.PI * 2);
      ctx.ellipse(10, -40 + bob, 8, 20, 0.1, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Body
      ctx.beginPath();
      ctx.ellipse(0, -10 + bob, 22, 30, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Tail
      ctx.beginPath();
      ctx.arc(0, 10 + bob, 8, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.restore();
    };

    const render = () => {
      const g = gameRef.current;
      const w = canvas.width = window.innerWidth;
      const h = canvas.height = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      const tunnelRadius = Math.min(w, h) * 0.45;

      if (!gameOver) {
        g.frameCount++;
        g.speed += 0.000002;
        g.distance += g.speed;
        // 200ms approx smooth rotation
        g.currentRotation += (g.targetRotation - g.currentRotation) * 0.18;

        // Move rows
        g.rows.forEach(row => {
          row.z += g.speed * 1.5;
        });

        // Spawn logic
        if (g.rows.length === 0 || g.rows[g.rows.length - 1].z > 0.1) {
          const row = generateRow();
          row.z = (g.rows.length > 0 ? g.rows[g.rows.length - 1].z : 0) - 0.1;
          g.rows.push(row);
        }

        // Collision logic
        // Find row closest to playerZ
        const activeRow = g.rows.find(r => Math.abs(r.z - g.playerZ) < 0.05);
        if (activeRow) {
          const laneStatus = activeRow.lanes[g.currentBottomLane];
          if (laneStatus === 'GAP' || laneStatus === 'ROOT') {
            setGameOver(true);
          }
          
          // Collectibles check
          if (activeRow.collectibles[g.currentBottomLane] !== null) {
            setScore(s => s + 50 * combo);
            setCombo(c => Math.min(c + 1, 10));
            activeRow.collectibles[g.currentBottomLane] = null;
          }
        }

        // Cleanup
        g.rows = g.rows.filter(r => r.z < 1.5);
        setScore(s => s + 1);
      }

      // BACKGROUND RINGS
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 10; i++) {
        const rZ = ((i + (g.distance * 10) % 1) / 10);
        const r = Math.pow(rZ, 2) * tunnelRadius * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // TUNNEL WORLD
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(g.currentRotation);

      g.rows.forEach(row => {
        // Perspective mapping: z=0 is far, z=1 is near
        // We use a pow function for more dramatic perspective
        const scale = Math.pow(row.z, 2.5);
        if (scale <= 0) return;

        const rowRadius = scale * tunnelRadius * 2;
        const rowThickness = 40 * scale; 
        const alpha = Math.min(1, row.z * 1.5);

        for (let i = 0; i < 4; i++) {
          const laneType = row.lanes[i];
          if (laneType === 'GAP') continue;

          // Lane angle: 0=Bottom (Math PI/2), 1=Right (0), 2=Top (3PI/2), 3=Left (PI)
          // Wait, index 0 is logical Bottom. 
          const angle = (i * Math.PI / 2) + Math.PI / 2;
          const arcWidth = Math.PI / 4; // Width of a tile

          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.fillStyle = '#000';
          ctx.lineWidth = 1.5;

          // Draw Tile
          ctx.beginPath();
          ctx.arc(0, 0, rowRadius, angle - arcWidth/2, angle + arcWidth/2);
          ctx.arc(0, 0, rowRadius - rowThickness, angle + arcWidth/2, angle - arcWidth/2, true);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Draw Root
          if (laneType === 'ROOT') {
            const rx = Math.cos(angle) * (rowRadius - rowThickness/2);
            const ry = Math.sin(angle) * (rowRadius - rowThickness/2);
            ctx.beginPath();
            ctx.moveTo(rx - rowThickness/2, ry);
            ctx.lineTo(rx + rowThickness/2, ry - rowThickness);
            ctx.lineTo(rx, ry + rowThickness/2);
            ctx.stroke();
          }

          // Draw Collectible
          if (row.collectibles[i] !== null) {
            const cx_ = Math.cos(angle) * (rowRadius - rowThickness/2);
            const cy_ = Math.sin(angle) * (rowRadius - rowThickness/2);
            ctx.beginPath();
            ctx.arc(cx_, cy_, rowThickness/3, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Debug Lane Info
          if (debug) {
            ctx.fillStyle = 'white';
            ctx.font = '10px monospace';
            const tx = Math.cos(angle) * (rowRadius + 10);
            const ty = Math.sin(angle) * (rowRadius + 10);
            ctx.fillText(i.toString(), tx, ty);
          }
        }
      });
      ctx.restore();

      // RABBIT
      const rabbitY = cy + (tunnelRadius * 0.7);
      drawRabbit(ctx, cx, rabbitY, g.frameCount);

      // FOG
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, tunnelRadius * 1.5);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(0.2, 'rgba(0,0,0,0.4)');
      grad.addColorStop(0.6, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (debug) {
        ctx.fillStyle = 'lime';
        ctx.font = '12px monospace';
        ctx.fillText(`LANE: ${g.currentBottomLane}`, 20, h - 20);
        ctx.fillText(`SPEED: ${g.speed.toFixed(4)}`, 20, h - 40);
      }

      animationFrame = requestAnimationFrame(render);
    };

    resetGame();
    animationFrame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrame);
  }, [gameOver, generateRow, resetGame, combo, debug]);

  const onTouchStart = (e: React.TouchEvent) => {
    gameRef.current.touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const deltaX = e.changedTouches[0].clientX - gameRef.current.touchStart.x;
    if (Math.abs(deltaX) > 40) handleRotate(deltaX > 0 ? 'right' : 'left');
  };

  return (
    <div 
      className="fixed inset-0 bg-black touch-none select-none overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Minimal HUD */}
      <div className="absolute top-0 left-0 right-0 p-8 flex flex-col pointer-events-none">
        <div className="flex justify-between items-baseline">
          <div className="flex flex-col">
            <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/30">Depth</span>
            <span className="font-serif text-6xl italic text-white leading-none tracking-tighter">
              {score.toLocaleString()}
            </span>
          </div>
          {combo > 1 && (
            <motion.span 
              key={combo}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="font-mono text-xl text-white tracking-[0.3em] bg-white/5 px-3 py-1 border border-white/10"
            >
              x{combo}
            </motion.span>
          )}
        </div>
      </div>

      <button 
        onClick={onClose} 
        className="absolute top-8 right-8 text-white/20 hover:text-white transition-colors z-50 p-2"
      >
        <X size={32} strokeWidth={1} />
      </button>

      {gameOver && (
        <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center z-[100] animate-in fade-in zoom-in duration-500">
          <span className="font-mono text-[10px] uppercase tracking-[1em] text-white/20 mb-2">The Descent Ceases</span>
          <h2 className="font-serif text-8xl md:text-[10rem] italic text-white mb-16 tracking-tighter leading-none">Void</h2>
          
          <button 
            onClick={resetGame}
            className="group flex flex-col items-center gap-6 transition-all hover:scale-110"
          >
            <div className="w-24 h-24 rounded-full border border-white/10 flex items-center justify-center group-hover:border-white transition-all duration-700">
              <RotateCcw size={40} className="text-white group-hover:rotate-[-180deg] transition-transform duration-700" />
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.6em] text-white/40 group-hover:text-white">Relink Consciousness</span>
          </button>
        </div>
      )}

      {/* Control Hints */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center opacity-10 pointer-events-none">
        <span className="font-mono text-[9px] uppercase tracking-widest">
          {window.innerWidth > 768 ? '[A] / [D] to Rotate' : 'Swipe to Rotate World'}
        </span>
      </div>
    </div>
  );
};
