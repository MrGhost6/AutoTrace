import type { ReactElement } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Divider from '@mui/material/Divider';
import Icon from '../ui/Icon';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';

export interface Activity {
  id: number;
  action: string;
  details: Record<string, unknown> | null;
  employee_name: string;
  department_name: string;
  created_at: string;
}

interface RecentActivityCardProps {
  activities: Activity[];
  loading?: boolean;
}

const ACTIVITY_LABELS: Record<string, string> = {
  LOGIN: 'Connexion',
  LOGOUT: 'Déconnexion',
  EMPLOYEE_CREATED: 'Employé créé',
  EMPLOYEE_UPDATED: 'Employé modifié',
  EMPLOYEE_ACTIVATED: 'Employé réactivé',
  EMPLOYEE_DEACTIVATED: 'Employé désactivé',
  DEPARTMENT_UPDATED: 'Département modifié',
  PASSWORD_CHANGED: 'Mot de passe changé',
};

const ACTIVITY_ICONS: Record<string, string> = {
  LOGIN: 'login',
  EMPLOYEE_CREATED: 'person_add',
  EMPLOYEE_UPDATED: 'edit',
  EMPLOYEE_ACTIVATED: 'check_circle',
  EMPLOYEE_DEACTIVATED: 'block',
  DEPARTMENT_UPDATED: 'business',
  PASSWORD_CHANGED: 'settings',
};

function formatActivityDate(dateStr: string): string {
  const date = new Date(dateStr);
  const time = format(date, 'HH:mm', { locale: fr });
  if (isToday(date)) return `Aujourd'hui • ${time}`;
  if (isYesterday(date)) return `Hier • ${time}`;
  return `${format(date, 'dd/MM/yyyy', { locale: fr })} • ${time}`;
}

export default function RecentActivityCard({ activities, loading }: RecentActivityCardProps): ReactElement {
  return (
    <Card sx={{ mb: 4 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="subtitle2" sx={{ color: '#76777d', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, mb: 2, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Icon name="schedule" size={16} /> Dernières activités
        </Typography>
        <Divider sx={{ mb: 2 }} />
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5 }}>
              <Skeleton variant="circular" width={32} height={32} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="60%" height={16} />
                <Skeleton width="40%" height={14} />
              </Box>
            </Box>
          ))
        ) : activities.length === 0 ? (
          <Typography variant="body2" sx={{ color: '#76777d', textAlign: 'center', py: 4 }}>
            Aucune activité
          </Typography>
        ) : (
          activities.map((activity, idx) => {
            const iconName = ACTIVITY_ICONS[activity.action] || 'login';
            const label = ACTIVITY_LABELS[activity.action] || activity.action;
            return (
              <Box
                key={activity.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  py: 1.5,
                  borderBottom: idx < activities.length - 1 ? '1px solid #f6f3f5' : 'none',
                }}
              >
                <Box sx={{ width: 32, height: 32, borderRadius: 1.5, bgcolor: '#f6f3f5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name={iconName} size={16} color="#515f74" />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#1b1b1d' }}>
                    {activity.employee_name}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#515f74' }}>
                    {label}
                  </Typography>
                </Box>
                <Typography variant="caption" sx={{ color: '#76777d', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {formatActivityDate(activity.created_at)}
                </Typography>
              </Box>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
