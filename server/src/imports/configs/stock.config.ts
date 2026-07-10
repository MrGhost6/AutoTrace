import { FileTypeConfig } from './types';

export const stockConfig: FileTypeConfig = {
  fileType: 'STOCK',
  sheets: [
    {
      matchSheet: () => true,
      headerRow: 1,
      vinHeader: 'N_SERIE',
      vehicleFields: {
        vin: { header: 'N_SERIE' },
        current_emplacement: { header: 'SITE' },
        statut: { header: 'STATUT' },
        entree_stock: { header: 'ENTREE_STOCK' },
        registration: { header: 'IMMATRICULATION' },
        owner: { header: 'PROPRIETAIRE' },
        comment: { header: 'COMMENTAIRE' },
        marque: { header: 'MARQUE' },
        modele: { header: 'MODELE' },
        version: { header: 'VERSION' },
        code_couleur_ext: { header: 'CODE_COL_EXT' },
        couleur_ext: { headers: ['COL_EXT', 'COULEUR_EXT', 'COULEUR_EXTERIEURE', 'COLORIS_EXT'] },
      },
    },
  ],
};
