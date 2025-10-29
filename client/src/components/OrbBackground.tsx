import { useEffect, useRef, useState } from 'react';

interface OrbBackgroundProps {
  className?: string;
  onClick?: () => void;
}

export default function OrbBackground({ className = '', onClick }: OrbBackgroundProps) {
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
      const pulseAmount = 15;
      const pulseSpeed = 1.5;
      const pulseRadius = baseRadius + Math.sin(time * pulseSpeed) * pulseAmount;
      
      // Organic blob distortion on hover
      const distortionAmount = isHovering ? 60 : 0; // Strong distortion on hover
      const distortionSpeed = isHovering ? 2 : 0;

      // Step 1: Draw outer glow layers (soft halo behind the ring) - Slightly brighter on hover
      const hoverBrightness = isHovering ? 1.2 : 1; // Subtle brightness increase on hover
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
        
        glowGradient.addColorStop(0, `rgba(139, 92, 246, ${(0.5 - i * 0.12) * hoverBrightness})`);
        glowGradient.addColorStop(0.5, `rgba(6, 182, 212, ${(0.4 - i * 0.1) * hoverBrightness})`);
        glowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.filter = `blur(${blur}px)`;
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(centerX + distortX, centerY + distortY, glowRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.filter = 'none';
      }

      // Step 2: Draw the main sharp ring with organic distortion on hover
      const ringWidth = 3;
      const rotationSpeed = 2;
      
      // Create rotating conic gradient for the ring
      const ringGradient = ctx.createConicGradient(time * rotationSpeed, centerX + distortX, centerY + distortY);
      
      ringGradient.addColorStop(0, 'rgba(6, 182, 212, 0.9)');
      ringGradient.addColorStop(0.25, 'rgba(139, 92, 246, 0.9)');
      ringGradient.addColorStop(0.5, 'rgba(236, 72, 153, 0.9)');
      ringGradient.addColorStop(0.75, 'rgba(139, 92, 246, 0.9)');
      ringGradient.addColorStop(1, 'rgba(6, 182, 212, 0.9)');

      ctx.strokeStyle = ringGradient;
      ctx.lineWidth = ringWidth;
      ctx.beginPath();
      
      // Draw organic blob shape instead of perfect circle
      const segments = 100;
      for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        
        // Add multiple sine waves for organic distortion
        const distortion = distortionAmount * (
          Math.sin(angle * 3 + time * distortionSpeed) * 0.3 +
          Math.sin(angle * 5 - time * distortionSpeed * 1.5) * 0.2 +
          Math.sin(angle * 7 + time * distortionSpeed * 0.8) * 0.15
        );
        
        const radius = pulseRadius + distortion;
        const x = centerX + distortX + Math.cos(angle) * radius;
        const y = centerY + distortY + Math.sin(angle) * radius;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      
      ctx.closePath();
      ctx.stroke();

      //      // Step 3: Add glow layers to the ring (makes it pop) - matches blob shape on hover
      for (let i = 0; i < 5; i++) {
        const glowGradient = ctx.createConicGradient(time * rotationSpeed, centerX + distortX, centerY + distortY);
        
        const baseOpacity = isHovering ? 0.8 : 0.7;
        const opacity = baseOpacity - (i * 0.12);
        glowGradient.addColorStop(0, `rgba(6, 182, 212, ${opacity})`);
        glowGradient.addColorStop(0.25, `rgba(139, 92, 246, ${opacity})`);
        glowGradient.addColorStop(0.5, `rgba(236, 72, 153, ${opacity})`);
        glowGradient.addColorStop(0.75, `rgba(139, 92, 246, ${opacity})`);
        glowGradient.addColorStop(1, `rgba(6, 182, 212, ${opacity})`);
        
        const blur = 6 + (i * 5);
        ctx.filter = `blur(${blur}px)`;
        ctx.strokeStyle = glowGradient;
        ctx.lineWidth = ringWidth + (i * 2);
        ctx.beginPath();
        
        // Draw same organic blob shape for glow layers
        for (let j = 0; j <= segments; j++) {
          const angle = (j / segments) * Math.PI * 2;
          
          const distortion = distortionAmount * (
            Math.sin(angle * 3 + time * distortionSpeed) * 0.3 +
            Math.sin(angle * 5 - time * distortionSpeed * 1.5) * 0.2 +
            Math.sin(angle * 7 + time * distortionSpeed * 0.8) * 0.15
          );
          
          const radius = pulseRadius + distortion;
          const x = centerX + distortX + Math.cos(angle) * radius;
          const y = centerY + distortY + Math.sin(angle) * radius;
          
          if (j === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        
        ctx.closePath();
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
      className={`absolute inset-0 ${className} ${onClick ? 'cursor-pointer' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onClick={onClick}
      style={{ width: '100%', height: '100%' }}
    />
  );
}

