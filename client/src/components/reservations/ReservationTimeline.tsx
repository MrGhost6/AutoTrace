import { useState, useMemo, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import Icon from '../ui/Icon';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { TimelineEvent } from '../../types';

const ACTION_CONFIG: Record<string, { label: string; icon: string; color: 'primary' | 'success' | 'error' | 'warning' | 'grey' | 'secondary'; category: string }> = {
  RESERVATION_CREATED: { label: 'Réservation créée', icon: 'description', color: 'primary', category: 'reservation' },
  RESERVATION_APPROUVEE: { label: 'Réservation approuvée', icon: 'check_circle', color: 'success', category: 'reservation' },
  RESERVATION_REFUSEE: { label: 'Réservation refusée', icon: 'cancel', color: 'error', category: 'reservation' },
  RESERVATION_PROLONGEE: { label: 'Réservation prolongée', icon: 'schedule', color: 'warning', category: 'reservation' },
  RESERVATION_EXPIREE: { label: 'Réservation expirée', icon: 'block', color: 'grey', category: 'reservation' },
  PDF_AFFECTATION_UPLOADED: { label: 'PDF téléversé', icon: 'upload', color: 'secondary', category: 'pdf' },
  PDF_AFFECTATION_VALIDE: { label: 'PDF validé', icon: 'check_circle', color: 'success', category: 'pdf' },
  PDF_AFFECTATION_REFUSE: { label: 'PDF refusé', icon: 'cancel', color: 'error', category: 'pdf' },
};

const FILTER_OPTIONS = [
  { value: 'all', label: 'Tout' },
  { value: 'reservation', label: 'Réservation' },
  { value: 'pdf', label: 'PDF' },
];

function formatDate(d: string | null | undefined) {
  if (!d) return '—';
  try {
    return format(new Date(d), 'dd/MM/yyyy HH:mm', { locale: fr });
  } catch {
    return d;
  }
}

interface Props {
  events: TimelineEvent[];
  loading?: boolean;
  reservationId?: number;
}

export default function ReservationTimeline({ events, loading, reservationId }: Props) {
  const [filter, setFilter] = useState('all');

  const filteredEvents = useMemo(() => {
    if (filter === 'all') return events;
    return events.filter((e) => ACTION_CONFIG[e.action]?.category === filter);
  }, [events, filter]);

  const timelineRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const lines = events.map((e) => {
      const cfg = ACTION_CONFIG[e.action];
      return `
        <tr>
          <td style="padding: 8px 12px; border-bottom: 1px solid #c6c6cd; font-size: 14px;">${formatDate(e.created_at)}</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #c6c6cd; font-size: 14px; font-weight: 600;">${cfg?.label || e.action}</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #c6c6cd; font-size: 14px;">${e.employee_name}</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #c6c6cd; font-size: 14px;">${e.department_name}</td>
        </tr>`;
    }).join('');

    printWindow.document.write(`
      <html><head><title>Chronologie Réservation #${reservationId || ''}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        p { color: #515f74; margin-bottom: 24px; }
        table { width: 100%; border-collapse: collapse; }
        th { padding: 8px 12px; border-bottom: 2px solid #1b1b1d; text-align: left; font-size: 13px; text-transform: uppercase; color: #515f74; }
        td { padding: 8px 12px; border-bottom: 1px solid #c6c6cd; font-size: 14px; }
        .footer { margin-top: 32px; font-size: 12px; color: #76777d; text-align: center; }
      </style></head><body>
        <h1>Chronologie — Réservation #${reservationId || ''}</h1>
        <p>${events.length} événement(s) — Généré le ${new Date().toLocaleDateString('fr-FR')}</p>
        <table>
          <thead><tr>
            <th>Date</th><th>Action</th><th>Employé</th><th>Département</th>
          </tr></thead>
          <tbody>${lines}</tbody>
        </table>
        <div class="footer">Généré par Auto Trace</div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#515f74' }}>
          Journal d'audit ({events.length})
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          {FILTER_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              size="small"
              variant={filter === opt.value ? 'filled' : 'outlined'}
              color={filter === opt.value ? 'primary' : 'default'}
              onClick={() => setFilter(opt.value)}
              sx={{ cursor: 'pointer', fontWeight: filter === opt.value ? 600 : 400 }}
            />
          ))}
          <Button
            size="small"
            variant="text"
            startIcon={<Icon name="print" size={14} />}
            onClick={handlePrint}
            disabled={events.length === 0}
            sx={{ ml: 1, whiteSpace: 'nowrap' }}
          >
            Exporter PDF
          </Button>
        </Box>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress size={24} />
        </Box>
      ) : filteredEvents.length === 0 ? (
        <Typography variant="body2" sx={{ color: '#76777d', textAlign: 'center', py: 4 }}>
          {events.length === 0 ? 'Aucun événement enregistré' : 'Aucun événement pour ce filtre'}
        </Typography>
      ) : (
        <Box ref={timelineRef}>
          <Timeline position="right" sx={{ px: 0, py: 0 }}>
            {filteredEvents.map((event, idx) => {
              const cfg = ACTION_CONFIG[event.action];
              const iconName = cfg?.icon || 'description';
              const isLast = idx === filteredEvents.length - 1;
              return (
                <TimelineItem key={event.id} sx={{ '&::before': { display: 'none' } }}>
                  <TimelineSeparator>
                    <TimelineDot color={cfg?.color || 'grey'} sx={{ boxShadow: 'none', m: 0 }}>
                      <Icon name={iconName} size={14} />
                    </TimelineDot>
                    {!isLast && <TimelineConnector sx={{ bgcolor: '#c6c6cd' }} />}
                  </TimelineSeparator>
                  <TimelineContent sx={{ pb: isLast ? 0 : 2.5, pl: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>
                        {cfg?.label || event.action}
                      </Typography>
                      {event.action === 'RESERVATION_APPROUVEE' && (
                        <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 500 }}>
                          ✓
                        </Typography>
                      )}
                    </Box>
                    <Typography variant="caption" sx={{ color: '#76777d', display: 'block' }}>
                      {formatDate(event.created_at)}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#515f74', display: 'block' }}>
                      Par {event.employee_name} ({event.department_name})
                    </Typography>
                    {event.action === 'RESERVATION_REFUSEE' && event.details?.reason && (
                      <Typography variant="caption" sx={{ color: '#DC2626', display: 'block', mt: 0.25 }}>
                        Motif : {event.details.reason as string}
                      </Typography>
                    )}
                    {event.action === 'PDF_AFFECTATION_REFUSE' && event.details?.reason && (
                      <Typography variant="caption" sx={{ color: '#DC2626', display: 'block', mt: 0.25 }}>
                        Motif : {event.details.reason as string}
                      </Typography>
                    )}
                    {event.action === 'RESERVATION_PROLONGEE' && event.details?.new_expiration && (
                      <Typography variant="caption" sx={{ color: '#F59E0B', display: 'block', mt: 0.25 }}>
                        Nouvelle expiration : {formatDate(event.details.new_expiration as string)}
                      </Typography>
                    )}
                    {event.action === 'PDF_AFFECTATION_UPLOADED' && event.details?.filename && (
                      <Typography variant="caption" sx={{ color: '#7C3AED', display: 'block', mt: 0.25 }}>
                        Fichier : {event.details.filename as string}
                      </Typography>
                    )}
                  </TimelineContent>
                </TimelineItem>
              );
            })}
          </Timeline>
        </Box>
      )}
    </Box>
  );
}
