import { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Icon from '../../components/ui/Icon';
import CatalogueReservation from './CatalogueReservation';
import ChefReservationPage from '../reservations/ChefReservationPage';

export default function ChefCommercialDashboard() {
  const [tab, setTab] = useState(0);

  return (
    <Box>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider', '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.9rem' } }}
      >
        <Tab label="Vue tableau" icon={<Icon name="list" size={18} />} iconPosition="start" />
        <Tab label="Vue grille" icon={<Icon name="grid_view" size={18} />} iconPosition="start" />
      </Tabs>
      {tab === 0 && <CatalogueReservation />}
      {tab === 1 && <ChefReservationPage />}
    </Box>
  );
}