import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Icon from '../ui/Icon';
import { reservationsApi } from '../../services/api';
import StatusBadge from '../ui/StatusBadge';
import type { Reservation } from '../../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

function formatDate(d: string | null | undefined) {
  if (!d) return '—';
  try {
    return format(new Date(d), 'dd/MM/yyyy HH:mm', { locale: fr });
  } catch {
    return d;
  }
}

export default function RecentReservations() {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reservationsApi.getAll({ page: 1, limit: 5, sort_by: 'created_at', sort_order: 'DESC' })
      .then((res) => setReservations(res.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card sx={{ mb: 4 }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="subtitle2" sx={{ color: '#76777d', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon name="calendar_today" size={16} /> Réservations récentes
          </Typography>
          <Button size="small" endIcon={<Icon name="arrow_forward" size={16} />} onClick={() => navigate('/admin/reservations')} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Voir tout
          </Button>
        </Box>
        <Divider sx={{ mb: 2 }} />
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5 }}>
              <Box sx={{ flex: 1 }}>
                <Skeleton width="60%" height={14} />
                <Skeleton width="40%" height={12} />
              </Box>
            </Box>
          ))
        ) : reservations.length === 0 ? (
          <Typography variant="body2" sx={{ color: '#76777d', textAlign: 'center', py: 3 }}>
            Aucune réservation
          </Typography>
        ) : (
          reservations.map((r, idx) => (
            <Box
              key={r.id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                py: 1.5,
                borderBottom: idx < reservations.length - 1 ? '1px solid #f6f3f5' : 'none',
                cursor: 'pointer',
                '&:hover': { bgcolor: '#FAFAFA', mx: -1, px: 1, borderRadius: 1 },
              }}
              onClick={() => navigate('/admin/reservations')}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>
                  #{r.id} — {r.employee?.full_name || '—'}
                </Typography>
                <Typography variant="caption" sx={{ color: '#515f74' }}>
                  {r.vehicle?.marque || '—'} {r.vehicle?.modele || '—'} • {formatDate(r.createdAt)}
                </Typography>
              </Box>
              <StatusBadge status={r.status} />
            </Box>
          ))
        )}
      </CardContent>
    </Card>
  );
}