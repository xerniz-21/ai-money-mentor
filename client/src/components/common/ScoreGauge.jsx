import React, { useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { getScoreColor } from '../../utils/formatters';

const ScoreGauge = ({ score, size = 100, label, grade }) => {
  const strokeWidth = size * 0.08;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const color = getScoreColor(score);
  
  // Dash offset calculations
  const offset = circumference - (score / 100) * circumference;

  // Animated number
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    const controls = animate(count, score, { duration: 1.5, ease: 'easeOut' });
    return controls.stop;
  }, [score, count]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative group cursor-pointer" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90 w-full h-full">
          {/* Background Ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(255,255,255,0.05)"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Progress Ring */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 4px ${color}66)` }}
          />
        </svg>
        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span className="font-mono font-bold text-white group-hover:text-primary-400 transition-colors" style={{ fontSize: size * 0.25 }}>
            {rounded}
          </motion.span>
          {grade && (
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-white/10 mt-1" style={{ color }}>
              {grade}
            </span>
          )}
        </div>
      </div>
      {label && <span className="mt-3 text-sm text-white/60 font-medium tracking-wide uppercase">{label}</span>}
    </div>
  );
};

export default ScoreGauge;
