import { useEffect, useRef, useState } from 'react';

interface OrbBackgroundProps {
  className?: string;
}

export default function OrbBackground({ className = '' }: OrbBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let animationFrame: number;
    let time = 0;

    const animate = () => {
      time += 0.01;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      // Calculate mouse influence for distortion
      const mouseInfluence = isHovering ? 0.15 : 0;
      const distortX = (mousePos.x - centerX) * mouseInfluence;
      const distortY = (mousePos.y - centerY) * mouseInfluence;

      // Base radius with subtle pulsing
      const baseRadius = Math.min(canvas.width, canvas.height) * 0.4;
      const pulseRadius = baseRadius + Math.sin(time * 1.5) * 15;

      // Step 1: Draw outer glow layers (soft halo behind the ring)
      for (let i = 0; i < 3; i++) {
        const glowRadius = pulseRadius + (i * 25);
        const blur = 35 + (i * 15);
        
        const glowGradient = ctx.createRadialGradient(
          centerX + distortX, 
          centerY + distortY, 
          pulseRadius,
          centerX + distortX, 
          centerY + distortY, 
          glowRadius
        );
        
        glowGradient.addColorStop(0, `rgba(139, 92, 246, ${0.5 - i * 0.12})`);
        glowGradient.addColorStop(0.5, `rgba(6, 182, 212, ${0.4 - i * 0.1})`);
        glowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.filter = `blur(${blur}px)`;
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(centerX + distortX, centerY + distortY, glowRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.filter = 'none';
      }

      // Step 2: Draw the main sharp ring with rotating gradient
      const ringWidth = 3;
      
      // Create rotating conic gradient for the ring
      const ringGradient = ctx.createConicGradient(time * 2, centerX + distortX, centerY + distortY);
      
      // Bright rotating colors
      ringGradient.addColorStop(0, 'rgba(6, 182, 212, 1)'); // Cyan
      ringGradient.addColorStop(0.25, 'rgba(139, 92, 246, 1)'); // Purple
      ringGradient.addColorStop(0.5, 'rgba(236, 72, 153, 1)'); // Pink
      ringGradient.addColorStop(0.75, 'rgba(139, 92, 246, 1)'); // Purple
      ringGradient.addColorStop(1, 'rgba(6, 182, 212, 1)'); // Cyan
      
      // Draw sharp ring (no blur) - this is the main visible ring
      ctx.strokeStyle = ringGradient;
      ctx.lineWidth = ringWidth;
      ctx.beginPath();
      ctx.arc(
        centerX + distortX, 
        centerY + distortY, 
        pulseRadius, 
        0, 
        Math.PI * 2
      );
      ctx.stroke();

      // Step 3: Add glow layers to the ring (makes it pop)
      for (let i = 0; i < 5; i++) {
        const glowGradient = ctx.createConicGradient(time * 2, centerX + distortX, centerY + distortY);
        
        const opacity = 0.7 - (i * 0.12);
        glowGradient.addColorStop(0, `rgba(6, 182, 212, ${opacity})`);
        glowGradient.addColorStop(0.25, `rgba(139, 92, 246, ${opacity})`);
        glowGradient.addColorStop(0.5, `rgba(236, 72, 153, ${opacity})`);
        glowGradient.addColorStop(0.75, `rgba(139, 92, 246, ${opacity})`);
        glowGradient.addColorStop(1, `rgba(6, 182, 212, ${opacity})`);
        
        const blur = 6 + (i * 5);
        ctx.filter = `blur(${blur}px)`;
        ctx.strokeStyle = glowGradient;
        ctx.lineWidth = ringWidth + (i * 1.5);
        
        ctx.beginPath();
        ctx.arc(
          centerX + distortX, 
          centerY + distortY, 
          pulseRadius, 
          0, 
          Math.PI * 2
        );
        ctx.stroke();
        ctx.filter = 'none';
      }

      // Step 4: Dark center to keep text readable
      const centerGradient = ctx.createRadialGradient(
        centerX + distortX, 
        centerY + distortY, 
        0,
        centerX + distortX, 
        centerY + distortY, 
        pulseRadius * 0.85
      );
      centerGradient.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
      centerGradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.5)');
      centerGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      
      ctx.fillStyle = centerGradient;
      ctx.beginPath();
      ctx.arc(centerX + distortX, centerY + distortY, pulseRadius * 0.85, 0, Math.PI * 2);
      ctx.fill();

      animationFrame = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrame);
    };
  }, [mousePos, isHovering]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      style={{ width: '100%', height: '100%' }}
    />
  );
}

