import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import Divider from '@mui/material/Divider';
import Pagination from '@mui/material/Pagination';
import toast from 'react-hot-toast';
import { format, isToday, isThisWeek, isThisMonth, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { notificationsApi } from '../services/api';
import Icon from '../components/ui/Icon';
import type { NotificationItem } from '../types';

const CATEGORIES = [
  { value: '', label: 'Toutes les catégories' },
  { value: 'reservation', label: 'Réservations' },
  { value: 'import', label: 'Importations' },
  { value: 'employee', label: 'Employés' },
  { value: 'department', label: 'Départements' },
  { value: 'general', label: 'Général' },
];

const CATEGORY_LABELS: Record<string, string> = {
  reservation: 'Réservation',
  import: 'Import',
  employee: 'Employé',
  department: 'Département',
  general: 'Général',
};

const CATEGORY_COLORS: Record<string, 'success' | 'error' | 'warning' | 'info' | 'default'> = {
  reservation: 'info',
  import: 'success',
  employee: 'warning',
  department: 'default',
  general: 'default',
};

function formatDate(d: string | null | undefined) {
  if (!d) return '—';
  try {
    const date = parseISO(d);
    if (isToday(date)) return `Aujourd'hui ${format(date, 'HH:mm', { locale: fr })}`;
    if (isThisWeek(date, { weekStartsOn: 1 })) return format(date, 'EEEE HH:mm', { locale: fr });
    if (isThisMonth(date)) return format(date, 'd MMMM', { locale: fr });
    return format(date, 'dd/MM/yyyy', { locale: fr });
  } catch {
    return d;
  }
}

export default function NotificationCenter() {
  const navigate = useNavigate();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [section, setSection] = useState<'all' | 'unread' | 'read'>('all');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const filters: Record<string, any> = { page, limit: 20, search: search || undefined, category: category || undefined };
      if (section === 'unread') filters.is_read = 'false';
      else if (section === 'read') filters.is_read = 'true';
      const result = await notificationsApi.getAll(filters);
      setItems(result.items);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch {
      toast.error('Erreur lors du chargement des notifications');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, section]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationsApi.markAsRead(id);
      setItems((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true, readAt: new Date().toISOString() } : n));
    } catch {
      toast.error("Erreur lors du marquage");
    }
  };

  const handleMarkAllAsRead = async () => {
    setActionLoading(true);
    try {
      const count = await notificationsApi.markAllAsRead();
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true, readAt: new Date().toISOString() })));
      toast.success(`${count} notification(s) marquée(s) comme lue(s)`);
    } catch {
      toast.error("Erreur");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await notificationsApi.remove(id);
      setItems((prev) => prev.filter((n) => n.id !== id));
      setTotal((prev) => prev - 1);
      toast.success('Notification supprimée');
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  };

  const handleNavigate = (url: string | null) => {
    if (url) navigate(url);
  };

  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>Notifications</Typography>
          <Typography variant="body2" sx={{ color: '#45464d', mt: 0.5 }}>{total} notification(s) — {unreadCount} non lue(s)</Typography>
        </Box>
        {unreadCount > 0 && (
          <Button variant="contained" startIcon={<Icon name="checklist" size={18} />} onClick={handleMarkAllAsRead} disabled={actionLoading}>
            Tout marquer comme lu
          </Button>
        )}
      </Box>

      <Paper sx={{ p: 2, mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Chip label="Toutes" color={section === 'all' ? 'primary' : 'default'} onClick={() => { setSection('all'); setPage(1); }} />
          <Chip label="Non lues" color={section === 'unread' ? 'primary' : 'default'} onClick={() => { setSection('unread'); setPage(1); }} />
          <Chip label="Lues" color={section === 'read' ? 'primary' : 'default'} onClick={() => { setSection('read'); setPage(1); }} />
        </Box>
        <TextField
          placeholder="Rechercher..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          size="small"
          sx={{ minWidth: 220, width: { xs: '100%', sm: 'auto' } }}
          slotProps={{ input: { startAdornment: <Icon name="search" size={16} style={{ marginRight: 8, color: '#76777d' }} /> } }}
        />
        <FormControl size="small" sx={{ minWidth: 180, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Catégorie</InputLabel>
          <Select value={category} label="Catégorie" onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
            {CATEGORIES.map((c) => (
              <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      {loading ? (
        <Box sx={{ '& > *': { mb: 1 } }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Paper key={i} sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Skeleton variant="rounded" width={36} height={36} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="40%" />
              </Box>
              <Skeleton variant="text" width={60} />
            </Paper>
          ))}
        </Box>
      ) : items.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Icon name="notifications_off" size={48} color="#76777d" style={{ margin: '0 auto 16px' }} />
          <Typography variant="body1" sx={{ color: '#45464d', fontWeight: 500 }}>Aucune notification</Typography>
        </Paper>
      ) : (
        <Paper sx={{ overflow: 'hidden' }}>
          {items.map((n, idx) => (
            <Box key={n.id}>
              {idx > 0 && <Divider />}
              <Box
                sx={{
                  display: 'flex', gap: 2, p: 2.5, alignItems: 'flex-start',
                  bgcolor: n.is_read ? 'transparent' : '#f6f3f5',
                  transition: 'background 0.2s', '&:hover': { bgcolor: '#f0edef' },
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                    {!n.is_read && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#000000', flexShrink: 0 }} />}
                    <Typography variant="body2" sx={{ fontWeight: n.is_read ? 400 : 700, color: '#1b1b1d', fontSize: '0.9375rem' }}>
                      {n.title}
                    </Typography>
                    <Chip
                      label={CATEGORY_LABELS[n.category] || n.category}
                      size="small"
                      color={CATEGORY_COLORS[n.category] || 'default'}
                      variant="outlined"
                      sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                    />
                    {n.priority === 'high' && (
                      <Chip label="Haute" size="small" color="error" variant="outlined" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }} />
                    )}
                  </Box>
                  <Typography variant="body2" sx={{ color: '#45464d', mb: 0.5, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                    {n.message}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#76777d', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Icon name="schedule" size={12} /> {formatDate(n.created_at)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0, pt: 0.5 }}>
                  {n.action_url && (
                    <Tooltip title="Ouvrir">
                      <IconButton size="small" onClick={() => handleNavigate(n.action_url)} sx={{ color: '#45464d' }}>
                        <Icon name="open_in_new" size={16} />
                      </IconButton>
                    </Tooltip>
                  )}
                  {!n.is_read && (
                    <Tooltip title="Marquer comme lu">
                      <IconButton size="small" onClick={() => handleMarkAsRead(n.id)} sx={{ color: '#45464d' }}>
                        <Icon name="checklist" size={16} />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title="Supprimer">
                    <IconButton size="small" onClick={() => handleDelete(n.id)} sx={{ color: '#76777d', '&:hover': { color: '#ba1a1a' } }}>
                      <Icon name="delete" size={16} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Box>
          ))}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <Pagination count={totalPages} page={page} onChange={(_, p) => setPage(p)} color="primary" />
            </Box>
          )}
        </Paper>
      )}
    </Box>
  );
}
