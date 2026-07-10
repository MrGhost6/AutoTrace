import { useRef, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import type { BoxProps } from '@mui/material/Box';

interface FadeInProps extends BoxProps {
  delay?: number;
  direction?: 'up' | 'right' | 'none';
}

export default function FadeIn({ delay = 0, direction = 'up', children, sx, ...props }: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const animationName =
    direction === 'none' ? 'fadeIn' : direction === 'right' ? 'slideInRight' : 'fadeInUp';

  return (
    <Box
      ref={ref}
      sx={{
        opacity: 0,
        animation: visible ? `${animationName} 0.4s ease-out ${delay}ms both` : 'none',
        '@media (prefers-reduced-motion: reduce)': {
          opacity: 1,
          animation: 'none',
        },
        ...sx,
      }}
      {...props}
    >
      {children}
    </Box>
  );
}
