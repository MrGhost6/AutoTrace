import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';

export function CardSkeleton() {
  return (
    <Card>
      <CardContent>
        <Skeleton variant="rounded" width={40} height={40} sx={{ mb: 2 }} />
        <Skeleton variant="text" width={80} sx={{ mb: 1 }} />
        <Skeleton variant="text" width={120} height={32} />
      </CardContent>
    </Card>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Box>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton
          key={i}
          variant="rounded"
          height={48}
          sx={{ mb: 1 }}
        />
      ))}
    </Box>
  );
}

export function SearchResultSkeleton() {
  return (
    <Card sx={{ mt: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Skeleton variant="text" width={200} height={32} sx={{ mb: 2 }} />
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Box key={i}>
              <Skeleton variant="text" width={60} sx={{ mb: 0.5 }} />
              <Skeleton variant="rounded" height={40} />
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}
