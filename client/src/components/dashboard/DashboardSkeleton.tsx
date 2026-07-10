import type { ReactElement } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Box from '@mui/material/Box';

interface DashboardSkeletonProps {
  count?: number;
}

export default function DashboardSkeleton({ count = 4 }: DashboardSkeletonProps): ReactElement {
  return (
    <Grid container spacing={3}>
      {Array.from({ length: count }).map((_, i) => (
        <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <Box sx={{ flex: 1, mr: 2 }}>
                  <Skeleton width={100} height={20} />
                  <Skeleton width={60} height={36} sx={{ mt: 0.5 }} />
                </Box>
                <Skeleton variant="rounded" width={44} height={44} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
