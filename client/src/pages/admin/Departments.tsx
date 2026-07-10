import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import { departmentApi } from '../../services/management';
import Icon from '../../components/ui/Icon';
import type { DepartmentManagement } from '../../types/management';
import DepartmentEditDialog from '../../components/admin/DepartmentEditDialog';
import PasswordDialog from '../../components/admin/PasswordDialog';

export default function Departments() {
  const [departments, setDepartments] = useState<DepartmentManagement[]>([]);
  const [loading, setLoading] = useState(true);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editDept, setEditDept] = useState<DepartmentManagement | null>(null);

  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordDept, setPasswordDept] = useState<DepartmentManagement | null>(null);

  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const depts = await departmentApi.findAll();
      setDepartments(depts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpdate = async (data: { name?: string; display_name?: string; is_active?: boolean }) => {
    if (!editDept) return;
    setError('');
    try {
      await departmentApi.update(editDept.id, data);
      setEditDialogOpen(false);
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de modification');
    }
  };

  const handleChangePassword = async (password: string) => {
    if (!passwordDept) return;
    setError('');
    try {
      await departmentApi.changePassword(passwordDept.id, { password });
      setPasswordDialogOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de changement de mot de passe');
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
        Gestion des départements
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ '& > *': { mb: 1 } }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={52} />
          ))}
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 700 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Département</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Nom d'utilisateur</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Rôle</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Employés</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {departments.map((dept) => (
                <TableRow key={dept.id} hover>
                  <TableCell>
                    <Typography sx={{ fontWeight: 600 }}>
                      {dept.display_name || dept.name}
                    </Typography>
                  </TableCell>
                  <TableCell>{dept.name}</TableCell>
                  <TableCell>
                    <Chip
                      label={dept.role}
                      size="small"
                      color={dept.role === 'ADMIN' ? 'error' : dept.role === 'LOGISTIQUE' ? 'primary' : 'default'}
                    />
                  </TableCell>
                  <TableCell>{dept.employee_count}</TableCell>
                  <TableCell>
                    <Chip
                      label={dept.is_active ? 'Actif' : 'Inactif'}
                      size="small"
                      color={dept.is_active ? 'success' : 'default'}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Modifier">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setEditDept(dept);
                          setEditDialogOpen(true);
                        }}
                      >
                        <Icon name="edit" size={16} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Changer le mot de passe">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setPasswordDept(dept);
                          setPasswordDialogOpen(true);
                        }}
                      >
                        <Icon name="key" size={16} />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <DepartmentEditDialog
        open={editDialogOpen}
        department={editDept}
        onSave={handleUpdate}
        onClose={() => setEditDialogOpen(false)}
      />

      <PasswordDialog
        open={passwordDialogOpen}
        departmentName={passwordDept?.display_name || passwordDept?.name || ''}
        onSave={handleChangePassword}
        onClose={() => setPasswordDialogOpen(false)}
      />
    </Box>
  );
}
