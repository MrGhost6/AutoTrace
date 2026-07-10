import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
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
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import { employeeApi, departmentApi } from '../../services/management';
import Icon from '../../components/ui/Icon';
import type { EmployeeManagement, DepartmentManagement } from '../../types/management';
import EmployeeDialog from '../../components/admin/EmployeeDialog';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

export default function Employees() {
  const [employees, setEmployees] = useState<EmployeeManagement[]>([]);
  const [departments, setDepartments] = useState<DepartmentManagement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState<number | ''>('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [editEmployee, setEditEmployee] = useState<EmployeeManagement | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'activate' | 'deactivate' | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: { search?: string; status?: string; department_id?: number } = {};
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      if (deptFilter !== '') params.department_id = deptFilter as number;

      const [emps, depts] = await Promise.all([
        employeeApi.findAll(params),
        departmentApi.findAll(),
      ]);
      setEmployees(emps);
      setDepartments(depts);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, deptFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreate = async (data: { full_name: string; department_id: number }) => {
    await employeeApi.create(data);
    await fetchData();
  };

  const handleUpdate = async (data: { full_name: string; department_id: number }) => {
    if (!editEmployee) return;
    await employeeApi.update(editEmployee.id, data);
    await fetchData();
  };

  const handleToggleStatus = async () => {
    if (selectedId === null) return;
    if (confirmAction === 'deactivate') {
      await employeeApi.deactivate(selectedId);
    } else {
      await employeeApi.activate(selectedId);
    }
    setConfirmOpen(false);
    await fetchData();
  };

  const openCreate = () => {
    setEditEmployee(null);
    setDialogMode('create');
    setDialogOpen(true);
  };

  const openEdit = (emp: EmployeeManagement) => {
    setEditEmployee(emp);
    setDialogMode('edit');
    setDialogOpen(true);
  };

  const openConfirm = (id: number, action: 'activate' | 'deactivate') => {
    setSelectedId(id);
    setConfirmAction(action);
    setConfirmOpen(true);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Gestion des employés
        </Typography>
        <Button variant="contained" startIcon={<Icon name="add" size={18} />} onClick={openCreate}>
          Ajouter un employé
        </Button>
      </Box>

      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 3, display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          label="Rechercher"
          placeholder="Code, nom, département..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ minWidth: 260, width: { xs: '100%', sm: 'auto' } }}
        />
        <FormControl size="small" sx={{ minWidth: 150, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Statut</InputLabel>
          <Select value={statusFilter} label="Statut" onChange={(e) => setStatusFilter(e.target.value)}>
            <MenuItem value="all">Tous</MenuItem>
            <MenuItem value="active">Actif</MenuItem>
            <MenuItem value="inactive">Inactif</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 180, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Département</InputLabel>
          <Select value={deptFilter} label="Département" onChange={(e) => setDeptFilter(e.target.value as number | '')}>
            <MenuItem value="">Tous</MenuItem>
            {departments.map((d) => (
              <MenuItem key={d.id} value={d.id}>{d.display_name || d.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      {loading ? (
        <Box sx={{ '& > *': { mb: 1 } }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={52} />
          ))}
        </Box>
      ) : employees.length === 0 ? (
        <Alert severity="info">Aucun employé trouvé</Alert>
      ) : (
        <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 800 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Code</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Nom complet</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Département</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Rôle</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Dernière connexion</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employees.map((emp) => (
                <TableRow key={emp.id} hover>
                  <TableCell>
                    <Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.875rem' }}>
                      {emp.code}
                    </Typography>
                  </TableCell>
                  <TableCell>{emp.full_name}</TableCell>
                  <TableCell>{emp.department}</TableCell>
                  <TableCell>
                    <Chip
                      label={emp.role}
                      size="small"
                      color={emp.role === 'ADMIN' ? 'error' : emp.role === 'LOGISTIQUE' ? 'primary' : 'default'}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={emp.is_active ? 'Actif' : 'Inactif'}
                      size="small"
                      color={emp.is_active ? 'success' : 'default'}
                    />
                  </TableCell>
                  <TableCell>
                    {emp.last_login ? new Date(emp.last_login).toLocaleDateString('fr-FR', {
                      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                    }) : '—'}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Modifier">
                      <IconButton size="small" onClick={() => openEdit(emp)}>
                        <Icon name="edit" size={16} />
                      </IconButton>
                    </Tooltip>
                    {emp.is_active ? (
                      <Tooltip title="Désactiver">
                        <IconButton size="small" color="error" onClick={() => openConfirm(emp.id, 'deactivate')}>
                          <Icon name="block" size={16} />
                        </IconButton>
                      </Tooltip>
                    ) : (
                      <Tooltip title="Réactiver">
                        <IconButton size="small" color="success" onClick={() => openConfirm(emp.id, 'activate')}>
                          <Icon name="check_circle" size={16} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <EmployeeDialog
        open={dialogOpen}
        mode={dialogMode}
        initialData={editEmployee ? {
          full_name: editEmployee.full_name,
          department_id: editEmployee.department_id,
          code: editEmployee.code,
        } : undefined}
        departments={departments}
        onSave={dialogMode === 'create' ? handleCreate : handleUpdate}
        onClose={() => setDialogOpen(false)}
      />

      <ConfirmDialog
        open={confirmOpen}
        title={confirmAction === 'deactivate' ? "Désactiver l'employé" : "Réactiver l'employé"}
        message={`Êtes-vous sûr de vouloir ${confirmAction === 'deactivate' ? 'désactiver' : 'réactiver'} cet employé ?`}
        confirmLabel={confirmAction === 'deactivate' ? 'Désactiver' : 'Réactiver'}
        onConfirm={handleToggleStatus}
        onCancel={() => setConfirmOpen(false)}
      />
    </Box>
  );
}
