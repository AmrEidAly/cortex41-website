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
      
      // Calculate mouse influence
      const mouseInfluence = isHovering ? 0.3 : 0;
      const distortX = (mousePos.x - centerX) * mouseInfluence * 0.1;
      const distortY = (mousePos.y - centerY) * mouseInfluence * 0.1;

      // Base orb radius with pulsing animation
      const baseRadius = Math.min(canvas.width, canvas.height) * 0.35;
      const pulseRadius = baseRadius + Math.sin(time * 2) * 10;

      // Draw multiple gradient layers for depth
      const layers = [
        { radius: pulseRadius * 1.2, color: 'rgba(139, 92, 246, 0.15)', blur: 80 },
        { radius: pulseRadius, color: 'rgba(6, 182, 212, 0.2)', blur: 60 },
        { radius: pulseRadius * 0.8, color: 'rgba(236, 72, 153, 0.25)', blur: 40 },
        { radius: pulseRadius * 0.6, color: 'rgba(139, 92, 246, 0.3)', blur: 30 },
      ];

      layers.forEach((layer, index) => {
        // Add rotation and distortion
        const rotation = time * (0.5 + index * 0.1);
        const distortion = Math.sin(time * 3 + index) * 20;
        
        const x = centerX + distortX + Math.cos(rotation) * distortion;
        const y = centerY + distortY + Math.sin(rotation) * distortion;

        // Create radial gradient
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, layer.radius);
        gradient.addColorStop(0, layer.color);
        gradient.addColorStop(0.5, layer.color.replace(/[\d.]+\)/, '0.1)'));
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        // Apply blur
        ctx.filter = `blur(${layer.blur}px)`;
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.filter = 'none';
      });

      // Add shimmer effect
      const shimmerGradient = ctx.createLinearGradient(
        0, 
        0, 
        canvas.width, 
        canvas.height
      );
      shimmerGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
      shimmerGradient.addColorStop(0.5 + Math.sin(time * 2) * 0.2, 'rgba(255, 255, 255, 0.1)');
      shimmerGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      
      ctx.fillStyle = shimmerGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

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

