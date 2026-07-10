import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Icon from './Icon';
import AnimatedCounter from './AnimatedCounter';

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  color?: string;
  loading?: boolean;
}

export default function StatCard({
  icon,
  label,
  value,
  color = '#131b2e',
  loading,
}: StatCardProps) {
  if (loading) {
    return (
      <Card sx={{ p: 1 }}>
        <CardContent>
          <Skeleton variant="rounded" width={40} height={40} sx={{ mb: 2 }} />
          <Skeleton variant="text" width={80} sx={{ mb: 1 }} />
          <Skeleton variant="rounded" width={120} height={32} />
        </CardContent>
      </Card>
    );
  }

  const numericValue = typeof value === 'number' ? value : parseInt(value as string, 10);
  const isNumeric = typeof value === 'number' || /^\d+$/.test(value as string);

  return (
    <Card
      sx={{
        p: 1,
        transition: 'box-shadow 0.2s, transform 0.2s',
        '&:hover': {
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          transform: 'translateY(-1px)',
        },
      }}
    >
      <CardContent>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 1,
            bgcolor: '#eae7e9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2,
          }}
        >
          <Icon name={icon} size={22} color={color} />
        </Box>
        <Typography variant="body2" sx={{ color: '#45464d', mb: 0.5, fontWeight: 500 }}>
          {label}
        </Typography>
        {isNumeric ? (
          <AnimatedCounter value={numericValue} variant="h5" sx={{ fontWeight: 700, color: '#1b1b1d' }} />
        ) : (
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#1b1b1d' }}>
            {value}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
