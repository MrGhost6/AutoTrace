import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import { authApi, getStoredDeptInfo } from '../services/auth';
import { useAuth } from '../hooks/useAuth';
import Icon from '../components/ui/Icon';

type Step = 'input' | 'success';

export default function EmployeeCode() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<Step>('input');
  const [confirmed, setConfirmed] = useState<{ token: string; fullName: string; employeeCode: string } | null>(null);

  const deptInfo = getStoredDeptInfo();

  if (!deptInfo) {
    return <Navigate to="/login" replace />;
  }

  const displayName = deptInfo.displayName || deptInfo.name;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setError('');
    setLoading(true);
    try {
      const data = await authApi.verifyEmployee({ employeeCode: code.trim() });
      setConfirmed({
        token: data.token,
        fullName: data.employee.full_name,
        employeeCode: data.employee.code,
      });
      setStep('success');
      setTimeout(() => {
        login(data.token, data.employee);
        navigate('/', { replace: true });
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'success' && confirmed) {
    return (
      <Box sx={{ textAlign: 'center', width: '100%' }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            bgcolor: '#F0FDF4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <Icon name="check_circle" size={32} color="#10B981" fill />
        </Box>
        <Typography sx={{ fontWeight: 600, fontSize: '1.125rem', mb: 0.5, color: '#1b1b1d' }}>
          Bienvenue {confirmed.fullName}
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: '#45464d', fontFamily: 'monospace', fontWeight: 700, mb: 0.5 }}>
          Code employé : {confirmed.employeeCode}
        </Typography>
        <Typography sx={{ fontSize: '0.875rem', color: '#45464d' }}>
          Connexion réussie.
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <CircularProgress size={22} />
        </Box>
      </Box>
    );
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
      <Typography sx={{ fontWeight: 600, fontSize: '1.125rem', mb: 0.5, color: '#1b1b1d' }}>
        Bienvenue
      </Typography>
      <Typography sx={{ fontSize: '0.875rem', color: '#45464d', mb: 0.5 }}>
        Département connecté : {displayName}
      </Typography>
      <Typography sx={{ fontSize: '0.875rem', color: '#45464d', mb: 3 }}>
        Veuillez saisir votre code employé pour continuer.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 0.5, fontSize: '0.875rem' }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 2.5 }}>
        <Typography
          sx={{
            fontSize: '0.75rem',
            fontWeight: 600,
            letterSpacing: '0.05em',
            color: '#45464d',
            mb: 0.5,
            textTransform: 'uppercase',
          }}
        >
          Code employé
        </Typography>
        <TextField
          fullWidth
          placeholder="L001"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          required
          disabled={loading}
          autoComplete="off"
          variant="outlined"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Icon name="badge" size={20} color="#76777d" />
                </InputAdornment>
              ),
              sx: { fontFamily: 'monospace', fontWeight: 700, letterSpacing: 1 },
            },
          }}
        />
      </Box>

      <Button
        fullWidth
        type="submit"
        variant="contained"
        size="large"
        disabled={loading || !code.trim()}
        sx={{ py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}
      >
        {loading ? (
          <CircularProgress size={22} color="inherit" />
        ) : (
          <>
            Continuer
            <Icon name="arrow_forward" size={20} />
          </>
        )}
      </Button>

      <Button
        fullWidth
        variant="text"
        sx={{ mt: 2, color: '#45464d' }}
        onClick={() => navigate('/login', { replace: true })}
        disabled={loading}
      >
        Changer de département
      </Button>
    </Box>
  );
}
