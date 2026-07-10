import { useState, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { departmentApi } from '../services/management';
import { getStoredDeptInfo } from '../services/auth';
import Icon from '../components/ui/Icon';

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrateur',
  LOGISTIQUE: 'Logistique',
  CHEF_COMMERCIAL: 'Chef Commercial',
  COMMERCIAL: 'Commercial',
};

const PDF_OPTIONS_KEY = 'autotrace_pdf_options';
const SIGNATURE_KEY = 'autotrace_signature';

function loadPdfOptions() {
  try {
    const raw = localStorage.getItem(PDF_OPTIONS_KEY);
    return raw ? JSON.parse(raw) : { showImages: true, showColors: true, showLogo: true };
  } catch {
    return { showImages: true, showColors: true, showLogo: true };
  }
}

function savePdfOptions(options: { showImages: boolean; showColors: boolean; showLogo: boolean }) {
  localStorage.setItem(PDF_OPTIONS_KEY, JSON.stringify(options));
}

function loadSignature(): string | null {
  return localStorage.getItem(SIGNATURE_KEY);
}

function saveSignature(dataUrl: string) {
  localStorage.setItem(SIGNATURE_KEY, dataUrl);
}

function removeSignature() {
  localStorage.removeItem(SIGNATURE_KEY);
}

export default function Parametres() {
  const { employee } = useAuth();
  const deptInfo = getStoredDeptInfo();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [pdfOptions, setPdfOptions] = useState(loadPdfOptions);
  const [signature, setSignature] = useState<string | null>(loadSignature);
  const [uploadingSignature, setUploadingSignature] = useState(false);
  const sigInputRef = useRef<HTMLInputElement>(null);

  const handlePasswordChange = async () => {
    if (!password) { toast.error('Veuillez saisir un nouveau mot de passe'); return; }
    if (password.length < 6) { toast.error('Le mot de passe doit faire au moins 6 caractères'); return; }
    if (password !== confirmPassword) { toast.error('Les mots de passe ne correspondent pas'); return; }

    const deptId = deptInfo?.id;
    if (!deptId) { toast.error('Impossible de récupérer votre département'); return; }

    setChangingPassword(true);
    try {
      await departmentApi.changePassword(deptId, { password });
      toast.success('Mot de passe modifié avec succès');
      setPassword('');
      setConfirmPassword('');
    } catch {
      toast.error('Erreur lors de la modification du mot de passe');
    } finally {
      setChangingPassword(false);
    }
  };

  const handlePdfOptionChange = (key: string, value: boolean) => {
    const updated = { ...pdfOptions, [key]: value };
    setPdfOptions(updated);
    savePdfOptions(updated);
    toast.success('Préférences PDF mises à jour');
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Veuillez sélectionner une image'); return; }

    setUploadingSignature(true);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setSignature(dataUrl);
      saveSignature(dataUrl);
      toast.success('Signature ajoutée');
      setUploadingSignature(false);
    };
    reader.onerror = () => {
      toast.error('Erreur lors du chargement de l\'image');
      setUploadingSignature(false);
    };
    reader.readAsDataURL(file);
    if (sigInputRef.current) sigInputRef.current.value = '';
  };

  const handleRemoveSignature = () => {
    setSignature(null);
    removeSignature();
    toast.success('Signature supprimée');
  };

  const roleLabel = employee ? ROLE_LABELS[employee.role] || employee.role : '—';

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, color: '#1b1b1d', mb: 0.5 }}>
        Paramètres
      </Typography>
      <Typography variant="body1" sx={{ color: '#45464d', mb: 4 }}>
        Gérez votre profil et vos préférences.
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 }, '&:last-child': { pb: { xs: 2, sm: 3 } } }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon name="person" size={20} /> Profil
          </Typography>

          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ width: 72, height: 72, bgcolor: '#131b2e', fontSize: 28, fontWeight: 700 }}>
                {employee?.full_name?.charAt(0)?.toUpperCase() || 'U'}
              </Avatar>
              <Chip label={employee?.code || '—'} size="small" sx={{ fontFamily: 'monospace', fontWeight: 700 }} />
            </Box>

            <Box sx={{ flex: 1, minWidth: 200 }}>
              <Typography variant="body2" sx={{ color: '#45464d', fontWeight: 500, mb: 0.5 }}>Nom complet</Typography>
              <Typography variant="body1" sx={{ fontWeight: 600, mb: 2 }}>{employee?.full_name || '—'}</Typography>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#45464d', fontWeight: 500, mb: 0.5 }}>Département</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{employee?.department || '—'}</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ color: '#45464d', fontWeight: 500, mb: 0.5 }}>Rôle</Typography>
                  <Chip label={roleLabel} size="small" color="primary" variant="outlined" />
                </Box>
              </Box>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Typography sx={{ fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center', gap: 1, fontSize: '0.875rem' }}>
            <Icon name="key" size={18} /> Changer le mot de passe
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 400 }}>
            <TextField
              label="Nouveau mot de passe"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              size="small"
              slotProps={{
                input: {
                  endAdornment: (
                    <IconButton size="small" onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <Icon name="visibility_off" size={18} /> : <Icon name="visibility" size={18} />}
                    </IconButton>
                  ),
                },
              }}
            />
            <TextField
              label="Confirmer le mot de passe"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              size="small"
            />
            <Box>
              <Button
                variant="contained"
                onClick={handlePasswordChange}
                disabled={changingPassword || !password || !confirmPassword}
                startIcon={changingPassword ? <CircularProgress size={18} /> : <Icon name="save" size={18} />}
                sx={{ mt: 1 }}
              >
                {changingPassword ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 3 }, '&:last-child': { pb: { xs: 2, sm: 3 } } }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon name="image" size={20} /> Documents et téléchargements
          </Typography>

          <Typography sx={{ fontWeight: 600, mb: 1.5, fontSize: '0.875rem' }}>Options par défaut du PDF catalogue</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 3 }}>
            <FormControlLabel
              control={<Switch checked={pdfOptions.showImages} onChange={(e) => handlePdfOptionChange('showImages', e.target.checked)} />}
              label="Afficher les images des véhicules"
            />
            <FormControlLabel
              control={<Switch checked={pdfOptions.showColors} onChange={(e) => handlePdfOptionChange('showColors', e.target.checked)} />}
              label="Afficher les couleurs"
            />
            <FormControlLabel
              control={<Switch checked={pdfOptions.showLogo} onChange={(e) => handlePdfOptionChange('showLogo', e.target.checked)} />}
              label="Afficher le logo AutoTrace"
            />
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Typography sx={{ fontWeight: 600, mb: 1.5, fontSize: '0.875rem' }}>Signature ou cachet</Typography>
          <Typography variant="body2" sx={{ color: '#45464d', mb: 2 }}>
            Téléversez une image de votre signature ou du cachet de votre service pour l'ajouter aux documents générés.
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="file"
              hidden
              ref={sigInputRef}
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleSignatureUpload}
            />
            <Button
              variant="outlined"
              size="small"
              startIcon={uploadingSignature ? <CircularProgress size={16} /> : <Icon name="upload" size={16} />}
              disabled={uploadingSignature}
              onClick={() => sigInputRef.current?.click()}
            >
              {uploadingSignature ? 'Chargement...' : signature ? 'Remplacer' : 'Ajouter une signature'}
            </Button>
            {signature && (
              <Tooltip title="Supprimer la signature">
                <IconButton size="small" color="error" onClick={handleRemoveSignature}>
                  <Icon name="delete" size={18} />
                </IconButton>
              </Tooltip>
            )}
          </Box>

          {signature && (
            <Box sx={{ mt: 2, p: 2, border: '1px solid #c6c6cd', borderRadius: 1, display: 'inline-block' }}>
              <img src={signature} alt="Signature" style={{ maxWidth: 200, maxHeight: 80, display: 'block' }} />
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
