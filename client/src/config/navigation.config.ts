import type { Role } from '../types/auth';

export interface NavItem {
  id: string;
  label: string;
  route: string;
  icon: string;
  allowedRoles: Role[];
  action?: 'logout';
}

export const NAVIGATION_CONFIG: NavItem[] = [
  { id: 'dashboard', label: 'Tableau de bord', route: '/', icon: 'home', allowedRoles: ['ADMIN', 'LOGISTIQUE'] },
  { id: 'dashboard-cc', label: 'Tableau de bord', route: '/catalogue-reservation', icon: 'home', allowedRoles: ['CHEF_COMMERCIAL'] },
  { id: 'dashboard-c', label: 'Tableau de bord', route: '/commercial', icon: 'home', allowedRoles: ['COMMERCIAL'] },
  { id: 'search', label: 'Recherche', route: '/recherche', icon: 'search', allowedRoles: ['ADMIN', 'LOGISTIQUE'] },
  { id: 'import', label: 'Importer', route: '/importer', icon: 'upload', allowedRoles: ['ADMIN', 'LOGISTIQUE'] },
  { id: 'employees', label: 'Gestion des employés', route: '/admin/employes', icon: 'group', allowedRoles: ['ADMIN'] },
  { id: 'departments', label: 'Gestion des départements', route: '/admin/departements', icon: 'business', allowedRoles: ['ADMIN'] },
  { id: 'activity', label: "Journal d'activité", route: '/journal-activite', icon: 'checklist', allowedRoles: ['ADMIN'] },
  { id: 'catalog-images', label: 'Images Catalogue', route: '/admin/catalog-images', icon: 'image', allowedRoles: ['ADMIN'] },
  { id: 'reservations-management', label: 'Réservations', route: '/reservations', icon: 'calendar_month', allowedRoles: ['LOGISTIQUE'] },
  { id: 'reservations-supervision', label: 'Réservations', route: '/admin/reservations', icon: 'calendar_month', allowedRoles: ['ADMIN'] },
  { id: 'reservations', label: 'Mes réservations', route: '/chef-commercial', icon: 'calendar_month', allowedRoles: ['CHEF_COMMERCIAL'] },
  { id: 'catalogue', label: 'Catalogue', route: '/catalogue', icon: 'warehouse', allowedRoles: ['ADMIN', 'LOGISTIQUE'] },
  { id: 'catalogue-pdf', label: 'Catalogue PDF', route: '/catalogue-pdf', icon: 'description', allowedRoles: ['ADMIN', 'LOGISTIQUE'] },
  { id: 'catalogue-reservation', label: 'Catalogue', route: '/catalogue-reservation', icon: 'shopping_cart', allowedRoles: ['CHEF_COMMERCIAL'] },
  { id: 'coming-soon', label: 'À venir', route: '/commercial', icon: 'schedule', allowedRoles: ['COMMERCIAL'] },
  { id: 'notifications', label: 'Notifications', route: '/notifications', icon: 'notifications', allowedRoles: ['ADMIN', 'LOGISTIQUE', 'CHEF_COMMERCIAL', 'COMMERCIAL'] },
  { id: 'profile', label: 'Profil', route: '/parametres', icon: 'person', allowedRoles: ['ADMIN', 'LOGISTIQUE', 'CHEF_COMMERCIAL', 'COMMERCIAL'] },
  { id: 'logout', label: 'Déconnexion', route: '', icon: 'logout', allowedRoles: ['ADMIN', 'LOGISTIQUE', 'CHEF_COMMERCIAL', 'COMMERCIAL'], action: 'logout' },
];
