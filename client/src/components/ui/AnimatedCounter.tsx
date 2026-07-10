import { useState, useEffect, useRef } from 'react';
import Typography from '@mui/material/Typography';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  suffix?: string;
  variant?: 'h3' | 'h4' | 'h5' | 'h6' | 'body1' | 'body2';
  sx?: Record<string, unknown>;
}

export default function AnimatedCounter({ value, duration = 600, suffix = '', variant = 'h4', sx }: AnimatedCounterProps) {
  const [display, setDisplay] = useState(0);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    startRef.current = null;
    const from = display;
    const step = (timestamp: number) => {
      if (startRef.current === null) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, duration]);

  return (
    <Typography variant={variant} sx={{ fontVariantNumeric: 'tabular-nums', ...sx }}>
      {display}{suffix}
    </Typography>
  );
}
