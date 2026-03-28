import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const AILoader = ({ messages = ["AI is thinking..."] }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [messages]);

  return (
    <div className="flex flex-col items-center justify-center w-full min-h-[400px]">
      <div className="relative w-32 h-32 flex items-center justify-center mb-8">
        {/* Concentric rings */}
        {[1, 2, 3].map((ring) => (
          <motion.div
            key={ring}
            className="absolute inset-0 rounded-full border border-primary-500/30"
            animate={{
              scale: [1, 2],
              opacity: [0.8, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: (ring - 1) * 0.6,
              ease: "circOut"
            }}
          />
        ))}
        {/* Center core */}
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-accent-light z-10 flex items-center justify-center shadow-[0_0_30px_rgba(245,197,24,0.4)] animate-pulse">
          <span className="text-2xl">🤖</span>
        </div>
      </div>
      
      {/* Rotating Messages */}
      <div className="h-8 relative w-64 text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-primary-300 font-medium absolute inset-0"
          >
            {messages[index]}
          </motion.p>
        </AnimatePresence>
      </div>
      
      {/* Progress Dots */}
      <div className="flex space-x-2 mt-4">
        {messages.map((_, i) => (
          <div 
            key={i} 
            className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${i === index ? 'bg-primary-500' : 'bg-white/20'}`} 
          />
        ))}
      </div>
    </div>
  );
};

export default AILoader;
