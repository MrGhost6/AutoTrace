import { DataGrid, type GridColDef, type GridSortModel } from '@mui/x-data-grid';
import type { CatalogItem } from '../../types/catalog';

interface CatalogTableProps {
  items: CatalogItem[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC';
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onSortChange: (sortBy: string, sortOrder: 'ASC' | 'DESC') => void;
}

const columns: GridColDef<CatalogItem>[] = [
  { field: 'brand', headerName: 'Marque', flex: 1, minWidth: 140 },
  { field: 'model', headerName: 'Modèle', flex: 1, minWidth: 140 },
  { field: 'version', headerName: 'Version', flex: 1, minWidth: 160 },
  { field: 'quantity', headerName: 'Quantité disponible', width: 180, type: 'number' },
];

export default function CatalogTable({
  items, total, page, pageSize, loading, sortBy, sortOrder,
  onPageChange, onPageSizeChange, onSortChange,
}: CatalogTableProps) {
  const handleSortModelChange = (model: GridSortModel) => {
    if (model.length > 0) {
      onSortChange(model[0].field, (model[0].sort ?? 'asc').toUpperCase() as 'ASC' | 'DESC');
    } else {
      onSortChange('brand', 'ASC');
    }
  };

  return (
    <DataGrid
      rows={items}
      columns={columns}
      rowCount={total}
      loading={loading}
      pageSizeOptions={[10, 25, 50]}
      paginationMode="server"
      sortingMode="server"
      paginationModel={{ page, pageSize }}
      onPaginationModelChange={(m) => {
        onPageChange(m.page);
        onPageSizeChange(m.pageSize);
      }}
      sortModel={[{ field: sortBy, sort: sortOrder.toLowerCase() as 'asc' | 'desc' }]}
      onSortModelChange={handleSortModelChange}
      disableRowSelectionOnClick
      autoHeight
      getRowId={(row) => row.id}
      localeText={{
        noRowsLabel: 'Aucun véhicule trouvé.',
        footerRowSelected: () => '',
      }}
      sx={{
        '& .MuiDataGrid-columnHeaders': {
          bgcolor: '#F8FAFC',
          borderRadius: 1,
        },
        '& .MuiDataGrid-cell': {
          py: 1.5,
        },
      }}
    />
  );
}
