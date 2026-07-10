import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import Icon from '../ui/Icon';
import { notificationsApi } from '../../services/api';
import { format, isToday, isThisWeek, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { NotificationItem } from '../../types';

function formatDate(d: string | null | undefined) {
  if (!d) return '—';
  try {
    const date = parseISO(d);
    if (isToday(date)) return format(date, "'Aujourd'hui' HH:mm", { locale: fr });
    if (isThisWeek(date, { weekStartsOn: 1 })) return format(date, 'EEEE HH:mm', { locale: fr });
    return format(date, 'dd/MM/yyyy', { locale: fr });
  } catch {
    return d;
  }
}

interface Props {
  max?: number;
}

export default function RecentNotifications({ max = 5 }: Props) {
  const navigate = useNavigate();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationsApi.getUnread()
      .then((data) => setItems(data.slice(0, max)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [max]);

  return (
    <Card sx={{ mb: 4 }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="subtitle2" sx={{ color: '#76777d', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon name="notifications" size={16} /> Notifications récentes
          </Typography>
          <Button size="small" endIcon={<Icon name="arrow_forward" size={16} />} onClick={() => navigate('/notifications')} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Voir tout
          </Button>
        </Box>
        <Divider sx={{ mb: 2 }} />
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5 }}>
              <Skeleton variant="circular" width={28} height={28} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="70%" height={14} />
                <Skeleton width="45%" height={12} />
              </Box>
            </Box>
          ))
        ) : items.length === 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 3, gap: 1 }}>
            <Icon name="notifications_off" size={28} color="#c6c6cd" />
            <Typography variant="body2" sx={{ color: '#76777d' }}>Aucune notification</Typography>
          </Box>
        ) : (
          items.map((n, idx) => (
            <Box
              key={n.id}
              sx={{
                display: 'flex', alignItems: 'center', gap: 2, py: 1.5,
                borderBottom: idx < items.length - 1 ? '1px solid #f6f3f5' : 'none',
                cursor: 'pointer', '&:hover': { bgcolor: '#fcf8fa' },
              }}
              onClick={() => { if (n.action_url) navigate(n.action_url); }}
            >
              <Box sx={{ width: 28, height: 28, borderRadius: 1.5, bgcolor: 'rgba(19,27,46,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name="notifications" size={14} color="#131b2e" />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d', lineHeight: 1.3 }}>
                  {n.title}
                </Typography>
                <Typography variant="caption" sx={{ color: '#515f74', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {n.message}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5, flexShrink: 0 }}>
                <Typography variant="caption" sx={{ color: '#76777d', whiteSpace: 'nowrap' }}>
                  {formatDate(n.created_at)}
                </Typography>
                {n.priority === 'high' && (
                  <Chip label="Haute" size="small" color="error" variant="outlined" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 600 }} />
                )}
              </Box>
            </Box>
          ))
        )}
      </CardContent>
    </Card>
  );
}
