import { motion, AnimatePresence } from 'framer-motion';
import { X, Home, Package, Briefcase, Mail, BookOpen, Settings } from 'lucide-react';
import { Link } from 'wouter';
import { useEffect } from 'react';

interface OrbNavigationMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { icon: Home, label: 'Home', href: '/', gradient: 'from-purple-500 to-pink-500' },
  { icon: Package, label: 'Products', href: '/products', gradient: 'from-cyan-500 to-blue-500' },
  { icon: Briefcase, label: 'Use Cases', href: '/use-cases', gradient: 'from-green-500 to-emerald-500' },
  { icon: BookOpen, label: 'Blog', href: '/blog', gradient: 'from-orange-500 to-red-500' },
  { icon: Mail, label: 'Contact', href: '/contact', gradient: 'from-pink-500 to-rose-500' },
  { icon: Settings, label: 'Admin', href: '/admin', gradient: 'from-indigo-500 to-purple-500' },
];

export default function OrbNavigationMenu({ isOpen, onClose }: OrbNavigationMenuProps) {
  // Close on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-40"
            onClick={onClose}
          />

          {/* Navigation Menu */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ 
              type: 'spring', 
              stiffness: 300, 
              damping: 25,
              duration: 0.4 
            }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div className="relative pointer-events-auto">
              {/* Close Button */}
              <motion.button
                initial={{ opacity: 0, rotate: -180 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 180 }}
                transition={{ delay: 0.2 }}
                onClick={onClose}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center hover:scale-110 transition-transform shadow-2xl"
              >
                <X className="w-8 h-8 text-white" />
              </motion.button>

              {/* Radial Menu Items */}
              <div className="relative w-[500px] h-[500px]">
                {menuItems.map((item, index) => {
                  const angle = (index * 360) / menuItems.length - 90; // Start from top
                  const radius = 180; // Distance from center
                  const x = Math.cos((angle * Math.PI) / 180) * radius;
                  const y = Math.sin((angle * Math.PI) / 180) * radius;

                  return (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                      animate={{ 
                        opacity: 1, 
                        scale: 1, 
                        x, 
                        y,
                      }}
                      exit={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                      transition={{ 
                        delay: index * 0.05,
                        type: 'spring',
                        stiffness: 300,
                        damping: 20,
                      }}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                    >
                      <Link href={item.href} onClick={onClose}>
                        <motion.div
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.95 }}
                          className={`group relative w-24 h-24 rounded-full bg-gradient-to-br ${item.gradient} p-[2px] cursor-pointer shadow-2xl`}
                        >
                          {/* Glow effect */}
                          <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${item.gradient} blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300`} />
                          
                          {/* Inner circle */}
                          <div className="relative w-full h-full rounded-full bg-slate-900/90 backdrop-blur-sm flex flex-col items-center justify-center gap-1">
                            <item.icon className="w-8 h-8 text-white" />
                            <span className="text-xs font-medium text-white">{item.label}</span>
                          </div>
                        </motion.div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>

              {/* Center Title */}
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{ delay: 0.3 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none mt-24"
              >
                <div className="text-center">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                    Navigation
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">Click to explore</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

