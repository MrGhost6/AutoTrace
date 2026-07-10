import type { ReactElement } from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import DashboardCard from './DashboardCard';
import type { DashboardStat } from './DashboardCard';

interface StatisticsGridProps {
  stats: DashboardStat[];
  loading?: boolean;
}

export default function StatisticsGrid({ stats, loading }: StatisticsGridProps): ReactElement {
  return (
    <>
      <Box
        className="stagger-children hide-scrollbar"
        sx={{
          display: { xs: 'flex', md: 'none' },
          gap: 2,
          overflowX: 'auto',
          mx: -2,
          px: 2,
          mb: 3,
          pb: 1,
          '& > *': { minWidth: 220, flexShrink: 0 },
        }}
      >
        {stats.map((stat, idx) => (
          <DashboardCard key={idx} stat={stat} loading={loading} />
        ))}
      </Box>
      <Grid container spacing={3} className="stagger-children" sx={{ display: { xs: 'none', md: 'flex' }, mb: 4 }}>
        {stats.map((stat, idx) => (
          <Grid key={idx} size={{ xs: 12, sm: 6, md: 3 }}>
            <DashboardCard stat={stat} loading={loading} />
          </Grid>
        ))}
      </Grid>
    </>
  );
}
