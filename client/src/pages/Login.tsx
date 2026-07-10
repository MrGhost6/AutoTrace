import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import { authApi, storeDeptInfo } from '../services/auth';
import Icon from '../components/ui/Icon';

export default function Login() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authApi.login(name, password);
      storeDeptInfo(data);
      navigate('/employee-code', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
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
          Département
        </Typography>
        <TextField
          fullWidth
          placeholder="Administration, Logistique, ..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          variant="outlined"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Icon name="business" size={20} color="#76777d" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>

      <Box sx={{ mb: 3 }}>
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
          Mot de passe
        </Typography>
        <TextField
          fullWidth
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          variant="outlined"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Icon name="lock" size={20} color="#76777d" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <FormControlLabel
          control={<Checkbox size="small" sx={{ color: '#c6c6cd' }} />}
          label={
            <Typography sx={{ fontSize: '0.8125rem', color: '#45464d' }}>
              Se souvenir de moi
            </Typography>
          }
        />
        <Typography
          component="a"
          href="#"
          sx={{
            fontSize: '0.75rem',
            fontWeight: 600,
            letterSpacing: '0.05em',
            color: '#000000',
            textDecoration: 'none',
            '&:hover': { textDecoration: 'underline' },
          }}
        >
          Mot de passe oublié ?
        </Typography>
      </Box>

      <Button
        fullWidth
        type="submit"
        variant="contained"
        size="large"
        disabled={loading}
        sx={{
          py: 1.5,
          fontSize: '1rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
        }}
      >
        {loading ? (
          <CircularProgress size={22} color="inherit" />
        ) : (
          <>
            Se connecter
            <Icon name="arrow_forward" size={20} />
          </>
        )}
      </Button>

      <Box
        sx={{
          mt: 3,
          pt: 2.5,
          borderTop: '1px solid #c6c6cd',
          textAlign: 'center',
        }}
      >
        <Typography sx={{ fontSize: '0.8125rem', color: '#45464d' }}>
          Problème d'accès ?{' '}
          <Typography
            component="a"
            href="#"
            sx={{
              fontSize: '0.8125rem',
              color: '#000000',
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            Contacter le support
          </Typography>
        </Typography>
      </Box>
    </Box>
  );
}
