import type { ReactElement } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Icon from '../ui/Icon';
import AnimatedCounter from '../ui/AnimatedCounter';

export interface DashboardStat {
  title: string;
  value: string | number;
  icon: string;
  color?: string;
  subtitle?: string;
}

interface DashboardCardProps {
  stat: DashboardStat;
  loading?: boolean;
}

export default function DashboardCard({ stat, loading }: DashboardCardProps): ReactElement {
  const numericValue = typeof stat.value === 'number' ? stat.value : parseInt(stat.value as string, 10);
  const isNumeric = typeof stat.value === 'number' || /^\d+$/.test(stat.value as string);

  return (
    <Card
      sx={{
        height: '100%',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
        },
      }}
    >
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
          <Box sx={{ flex: 1, mr: 2 }}>
            <Typography variant="body2" sx={{ color: '#45464d', fontWeight: 500, mb: 0.5 }}>
              {stat.title}
            </Typography>
            {loading ? (
              <Skeleton width={80} height={36} />
            ) : isNumeric ? (
              <AnimatedCounter value={numericValue} variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d', lineHeight: 1.2 }} />
            ) : (
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d', lineHeight: 1.2 }}>
                {stat.value}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: '#eae7e9',
              flexShrink: 0,
            }}
          >
            <Icon name={stat.icon} size={22} color={stat.color || '#45464d'} />
          </Box>
        </Box>
        {stat.subtitle && !loading && (
          <Typography variant="caption" sx={{ color: '#76777d' }}>
            {stat.subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
