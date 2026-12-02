export type Role = 'ADMIN' | 'HR_MANAGER' | 'RECRUITER' | 'EMPLOYEE';

export interface RouteConfig {
  path: string;
  allowedRoles: Role[];
  label: string;
}

export const APP_ROUTES: RouteConfig[] = [
  // Admin Context
  { path: '/admin/dashboard', allowedRoles: ['ADMIN'], label: 'Tableau de bord' },
  { path: '/admin/users', allowedRoles: ['ADMIN'], label: 'Utilisateurs' },
  { path: '/admin/candidates', allowedRoles: ['ADMIN'], label: 'Tous les candidats' },
  { path: '/admin/jobs', allowedRoles: ['ADMIN'], label: 'File de travaux' },
  { path: '/admin/audit', allowedRoles: ['ADMIN'], label: 'Journal d\'audit' },
  { path: '/admin/settings', allowedRoles: ['ADMIN'], label: 'Paramètres' },

  // HR Manager Context
  { path: '/hr/dashboard', allowedRoles: ['HR_MANAGER'], label: 'Tableau de bord RH' },
  { path: '/hr/approvals', allowedRoles: ['HR_MANAGER'], label: 'Approbations' },
  { path: '/hr/onboarding', allowedRoles: ['HR_MANAGER'], label: 'Intégration' },
  { path: '/hr/talent', allowedRoles: ['HR_MANAGER'], label: 'Matrice des Talents' },
  { path: '/hr/turnover', allowedRoles: ['HR_MANAGER'], label: 'Prévision de Turnover' },
  { path: '/hr/documents', allowedRoles: ['HR_MANAGER'], label: 'Documents' },

  // Recruiter Context
  { path: '/recruiter/pipeline', allowedRoles: ['RECRUITER'], label: 'Pipeline' },
  { path: '/recruiter/evaluations', allowedRoles: ['RECRUITER'], label: 'Évaluations' },
  { path: '/recruiter/candidates', allowedRoles: ['RECRUITER'], label: 'Candidats' },

  // Employee Context
  { path: '/employee/profile', allowedRoles: ['EMPLOYEE'], label: 'Mon Profil' },
  { path: '/employee/onboarding', allowedRoles: ['EMPLOYEE'], label: 'Mon Intégration' },
  { path: '/employee/documents', allowedRoles: ['EMPLOYEE'], label: 'Mes Documents' },

  // Shared
  { path: '/notifications', allowedRoles: ['ADMIN', 'HR_MANAGER', 'RECRUITER', 'EMPLOYEE'], label: 'Notifications' },
];

export const isRouteAllowed = (path: string, role: Role): boolean => {
  const route = APP_ROUTES.find(r => r.path === path);
  if (!route) return true; 
  return route.allowedRoles.includes(role);
};
