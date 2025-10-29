import { useEffect, useRef } from 'react';

interface SquaresBackgroundProps {
  onClick?: () => void;
}

export default function SquaresBackground({ onClick }: SquaresBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | undefined>(undefined);
  const gridOffsetRef = useRef({ x: 0, y: 0 });
  const hoveredSquareRef = useRef<{ x: number; y: number } | null>(null);
  const mousePos = useRef({ x: 0, y: 0 });

  // Configuration
  const direction = 'diagonal' as const;
  const speed = 0.3;
  const borderColor = 'rgba(139, 92, 246, 0.15)'; // Purple with 15% opacity
  const squareSize = 50;
  const hoverFillColor = 'rgba(139, 92, 246, 0.08)'; // Subtle purple glow

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas to fill window
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Calculate number of squares needed
    const numSquaresX = Math.ceil(canvas.width / squareSize) + 1;
    const numSquaresY = Math.ceil(canvas.height / squareSize) + 1;

    // Mouse move handler
    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mousePos.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };

      // Calculate which square is hovered
      const startX = Math.floor(gridOffsetRef.current.x / squareSize) * squareSize;
      const startY = Math.floor(gridOffsetRef.current.y / squareSize) * squareSize;

      const hoveredSquareX = Math.floor((mousePos.current.x + gridOffsetRef.current.x - startX) / squareSize);
      const hoveredSquareY = Math.floor((mousePos.current.y + gridOffsetRef.current.y - startY) / squareSize);

      if (
        hoveredSquareX >= 0 && hoveredSquareX < numSquaresX &&
        hoveredSquareY >= 0 && hoveredSquareY < numSquaresY
      ) {
        hoveredSquareRef.current = { x: hoveredSquareX, y: hoveredSquareY };
      } else {
        hoveredSquareRef.current = null;
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);

    // Animation loop
    const animate = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw radial gradient background
      const gradient = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        0,
        canvas.width / 2,
        canvas.height / 2,
        Math.sqrt(canvas.width ** 2 + canvas.height ** 2) / 2
      );
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update grid offset based on direction
      const effectiveSpeed = Math.max(speed, 0.1);
      
      // Diagonal movement (top-left to bottom-right)
      gridOffsetRef.current.x = (gridOffsetRef.current.x - effectiveSpeed + squareSize) % squareSize;
      gridOffsetRef.current.y = (gridOffsetRef.current.y - effectiveSpeed + squareSize) % squareSize;

      // Calculate starting position for grid
      const startX = Math.floor(gridOffsetRef.current.x / squareSize) * squareSize;
      const startY = Math.floor(gridOffsetRef.current.y / squareSize) * squareSize;

      // Draw grid
      for (let x = startX; x < canvas.width + squareSize; x += squareSize) {
        for (let y = startY; y < canvas.height + squareSize; y += squareSize) {
          const squareX = x - (gridOffsetRef.current.x % squareSize);
          const squareY = y - (gridOffsetRef.current.y % squareSize);

          // Check if this square is hovered
          if (
            hoveredSquareRef.current &&
            Math.floor((x - startX) / squareSize) === hoveredSquareRef.current.x &&
            Math.floor((y - startY) / squareSize) === hoveredSquareRef.current.y
          ) {
            ctx.fillStyle = hoverFillColor;
            ctx.fillRect(squareX, squareY, squareSize, squareSize);
          }

          // Draw square border
          ctx.strokeStyle = borderColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(squareX, squareY, squareSize, squareSize);
        }
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      canvas.removeEventListener('mousemove', handleMouseMove);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [direction, speed, borderColor, squareSize, hoverFillColor]);

  return (
    <canvas
      ref={canvasRef}
      onClick={onClick}
      className="fixed inset-0 w-full h-full cursor-pointer"
      style={{ background: '#0a0e27' }}
    />
  );
}

