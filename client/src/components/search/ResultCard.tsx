import { useState, useEffect, useCallback } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Icon from '../ui/Icon';
import toast from 'react-hot-toast';
import StatusBadge from '../ui/StatusBadge';
import ReservationDialog from './ReservationDialog';
import ReservationTimeline from '../reservations/ReservationTimeline';
import { useAuth } from '../../hooks/useAuth';
import { reservationsApi } from '../../services/api';
import type { SearchResult, Reservation, TimelineEvent } from '../../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface ResultCardProps {
  result: SearchResult;
  onNewSearch: () => void;
}

function formatDate(dateStr: string | null): string {
  if (dateStr) {
    try {
      return format(new Date(dateStr), 'dd/MM/yyyy', { locale: fr });
    } catch {
      return dateStr;
    }
  }
  return '-';
}

export default function ResultCard({ result, onNewSearch }: ResultCardProps) {
  const { vehicle, latest, status, movements, chassis } = result;
  const { employee, hasRole } = useAuth();
  const [activeReservation, setActiveReservation] = useState<Reservation | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reserving, setReserving] = useState(false);

  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(false);

  const fetchReservation = useCallback(async () => {
    try {
      const res = await reservationsApi.findByVehicle(vehicle.id);
      setActiveReservation(res);
    } catch {
      setActiveReservation(null);
    }
  }, [vehicle.id]);

  useEffect(() => {
    if (hasRole('CHEF_COMMERCIAL')) {
      fetchReservation();
    }
  }, [fetchReservation, hasRole]);

  useEffect(() => {
    if (timelineOpen && activeReservation) {
      setTimelineLoading(true);
      reservationsApi.getTimeline(activeReservation.id)
        .then(setTimelineEvents)
        .catch(() => setTimelineEvents([]))
        .finally(() => setTimelineLoading(false));
    }
  }, [timelineOpen, activeReservation]);

  const isChefCommercial = hasRole('CHEF_COMMERCIAL');
  const alreadyReserved = activeReservation?.status === 'PENDING' || activeReservation?.status === 'APPROVED';

  const handleReserve = async (remarks: string) => {
    setReserving(true);
    try {
      await reservationsApi.create(vehicle.id, remarks || undefined);
      toast.success('Réservation créée avec succès.');
      setDialogOpen(false);
      await fetchReservation();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la création');
    } finally {
      setReserving(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copié`);
  };

  const detailRow = (label: string, value: string | null, iconName: string) => {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          p: 1.5,
          borderRadius: 2,
          bgcolor: '#fcf8fa',
          border: '1px solid #c6c6cd',
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            bgcolor: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon name={iconName} size={18} color="#64748B" />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" sx={{ color: '#76777d', fontWeight: 500, display: 'block' }}>
            {label}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: '#1F2937',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {value || '-'}
          </Typography>
        </Box>
      </Box>
    );
  };

  return (
    <Card sx={{ mt: 3, overflow: 'visible' }}>
      <CardContent sx={{ p: { xs: 2, md: 3 } }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            mb: 3,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#1b1b1d' }}>
              Véhicule trouvé
            </Typography>
            <StatusBadge status={status} />
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {isChefCommercial && (
              <Button
                size="small"
                variant={alreadyReserved ? 'outlined' : 'contained'}
                color={alreadyReserved ? 'inherit' : 'primary'}
                disabled={alreadyReserved || reserving}
                startIcon={<Icon name="calendar_check" size={16} />}
                onClick={() => setDialogOpen(true)}
                sx={{ fontSize: '0.8125rem' }}
              >
                {alreadyReserved ? 'Déjà réservé' : 'Réserver'}
              </Button>
            )}
            <Button
              size="small"
              variant="outlined"
              startIcon={<Icon name="content_copy" size={16} />}
              onClick={() => copyToClipboard(vehicle.vin, 'VIN')}
              sx={{ fontSize: '0.8125rem' }}
            >
              VIN
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Icon name="search" size={16} />}
              onClick={onNewSearch}
              sx={{ fontSize: '0.8125rem' }}
            >
              Nouvelle recherche
            </Button>
          </Box>
        </Box>

        {latest && (
          <Box
            sx={{
              p: 2.5,
              borderRadius: 3,
              bgcolor: '#EEF2FF',
              border: '1px solid #C7D2FE',
              mb: 3,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap',
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2.5,
                bgcolor: '#131b2e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon name="location_on" size={24} color="#FFFFFF" />
            </Box>
            <Box sx={{ flex: 1, minWidth: 200 }}>
              <Typography variant="caption" sx={{ color: '#6366F1', fontWeight: 600 }}>
                DERNIÈRE POSITION CONNUE
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#1b1b1d', mt: 0.25 }}>
                {latest.emplacement}
              </Typography>
              {latest.cause && (
                <Typography variant="body2" sx={{ color: '#515f74', mt: 0.25 }}>
                  {latest.cause}
                </Typography>
              )}
            </Box>
            <Chip
              icon={<Icon name="calendar_today" size={14} />}
              label={formatDate(latest.date)}
              size="small"
              sx={{ bgcolor: '#FFFFFF', fontWeight: 500, fontSize: '0.8125rem' }}
            />
          </Box>
        )}

        <Typography
          variant="subtitle2"
          sx={{ color: '#76777d', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, mb: 2, fontSize: '0.75rem' }}
        >
          Informations véhicule
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
            gap: 1.5,
            mb: 3,
          }}
        >
          {detailRow('VIN', vehicle.vin, 'description')}
          {detailRow('Châssis', chassis, 'description')}
          {detailRow('Marque', vehicle.marque, 'description')}
          {detailRow('Modèle', vehicle.modele, 'description')}
          {detailRow('Version', vehicle.version, 'description')}
          {detailRow('Commande', vehicle.commande, 'description')}
          {detailRow('Stock', vehicle.stock, 'description')}
          {detailRow('Affectation', vehicle.affectation, 'description')}
          {detailRow('Coul. ext.', vehicle.couleur_ext, 'description')}
          {detailRow('Coul. int.', vehicle.couleur_int, 'description')}
        </Box>

        {movements && movements.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography
              variant="subtitle2"
              sx={{
                color: '#76777d',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: 1,
                mb: 2,
                fontSize: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Icon name="swap_horiz" size={16} /> Historique des mouvements ({movements.length})
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {movements.map((m) => (
                <Box
                  key={m.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: '#fcf8fa',
                    border: '1px solid #c6c6cd',
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: '#131b2e',
                      flexShrink: 0,
                    }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#1F2937' }}>
                      {m.emplacement}
                    </Typography>
                    {m.cause && (
                      <Typography variant="caption" sx={{ color: '#76777d', display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                        <Icon name="error" size={12} /> {m.cause}
                      </Typography>
                    )}
                  </Box>
                  <Typography variant="caption" sx={{ color: '#76777d', flexShrink: 0 }}>
                    {formatDate(m.movement_date)}
                  </Typography>
                </Box>
              ))}
            </Box>
          </>
        )}

        {activeReservation && (
          <>
            <Divider sx={{ my: 2 }} />
            <Box>
              <Button
                size="small"
                variant="text"
                startIcon={<Icon name="schedule" size={16} />}
                onClick={() => setTimelineOpen((o) => !o)}
                sx={{ mb: timelineOpen ? 2 : 0, fontWeight: 600, color: '#515f74' }}
              >
                {timelineOpen ? 'Masquer la timeline' : 'Voir la timeline de la réservation'}
              </Button>
              {timelineOpen && (
                <ReservationTimeline
                  events={timelineEvents}
                  loading={timelineLoading}
                  reservationId={activeReservation.id}
                />
              )}
            </Box>
          </>
        )}
      </CardContent>
      <ReservationDialog
        open={dialogOpen}
        vehicle={vehicle}
        employeeName={employee?.full_name || ''}
        onClose={() => setDialogOpen(false)}
        onConfirm={handleReserve}
      />
    </Card>
  );
}
