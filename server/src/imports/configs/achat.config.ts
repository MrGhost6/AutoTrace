import { FileTypeConfig } from './types';

export const achatConfig: FileTypeConfig = {
  fileType: 'ACHAT',
  sheets: [
    {
      matchSheet: () => true,
      headerRow: 1,
      vinHeader: 'VIN',
      vehicleFields: {
        vin: { header: 'VIN' },
        commande: { header: 'COMMANDE' },
        stock: { header: 'STOCK' },
        marque: { header: 'MARQUE' },
        modele: { header: 'MODELE' },
        version: { header: 'VERSION' },
        code_couleur_ext: { header: 'CODE_COL_EXT' },
        couleur_ext: { header: 'COL_EXT' },
        code_couleur_int: { header: 'CODE_COL_INT' },
        couleur_int: { header: 'COL_INT' },
        affectation: { header: 'AFFECTATION' },
        date_affectation: { header: 'DATE_AFFECTATION' },
      },
      movementStartAfter: 'DATE_AFFECTATION',
    },
  ],
};
