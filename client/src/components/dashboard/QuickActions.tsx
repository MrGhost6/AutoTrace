import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Icon from '../ui/Icon';

export interface QuickAction {
  label: string;
  icon: string;
  route: string;
}

interface QuickActionsProps {
  title?: string;
  actions: QuickAction[];
}

export default function QuickActions({ title = 'Actions rapides', actions }: QuickActionsProps): ReactElement {
  const navigate = useNavigate();

  return (
    <Card sx={{ mb: 4 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#1b1b1d', mb: 0.5 }}>
          {title}
        </Typography>
        <Typography variant="body2" sx={{ color: '#45464d', mb: 3 }}>
          Accédez rapidement aux fonctionnalités principales.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {actions.map((action, idx) => (
            <Button
              key={idx}
              variant="contained"
              size="large"
              startIcon={<Icon name={action.icon} size={20} />}
              onClick={() => navigate(action.route)}
              sx={{ px: 4, py: 1.5 }}
            >
              {action.label}
            </Button>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}
