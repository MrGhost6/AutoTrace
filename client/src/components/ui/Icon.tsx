import type { SxProps, Theme } from '@mui/material/styles';

interface IconProps {
  name: string;
  size?: number;
  fill?: boolean;
  weight?: number;
  grade?: number;
  color?: string;
  className?: string;
  sx?: SxProps<Theme>;
}

export default function Icon({
  name,
  size = 24,
  fill = false,
  weight = 400,
  grade = 0,
  color,
  className,
  sx,
}: IconProps) {
  return (
    <span
      className={`material-symbols-outlined ${className || ''}`}
      style={{
        fontSize: size,
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' ${weight}, 'GRAD' ${grade}`,
        color,
        lineHeight: 1,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...sx,
      }}
    >
      {name}
    </span>
  );
}
