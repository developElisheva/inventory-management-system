import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Container,
  CssBaseline,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Switch,
  TablePagination,
  TextField,
  Typography,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  changeProductStatus,
  bulkChangeProductStatus,
  bulkDeleteProducts,
  getProductAuditLog,
} from './api/productsApi';
import type {
  ApiError,
  AuditLog,
  Product,
  ProductFormData,
  ProductStatus,
} from './types/product';

const PRODUCT_STATUSES: ProductStatus[] = [
  'IN_STOCK',
  'ASSIGNED_TO_CUSTOMER',
  'IN_CONFIGURATION',
  'READY_FOR_DELIVERY',
  'DELIVERED',
];

const initialFormState: ProductFormData = {
  name: '',
  sku: '',
  macAddress: '',
  imei: '',
  customerId: '',
  status: 'IN_STOCK',
  imageUrl: '',
};

type MessageState = {
  text: string;
  severity: 'success' | 'error' | 'warning';
};

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState<ProductFormData>(initialFormState);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [targetStatus, setTargetStatus] = useState<ProductStatus>('IN_STOCK');
  const [isAdmin, setIsAdmin] = useState(false);
  const [auditLog, setAuditLog] = useState<AuditLog[]>([]);
  const [selectedAuditProductId, setSelectedAuditProductId] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<MessageState | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProductStatus | 'ALL'>('ALL');
  const [productIdSearch, setProductIdSearch] = useState('');
  const [productIdResult, setProductIdResult] = useState<Product | null>(null);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [darkMode, setDarkMode] = useState(false);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? 'dark' : 'light',
        },
      }),
    [darkMode]
  );

  async function loadProducts() {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      showMessage((error as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function showMessage(
    text: string,
    severity: 'success' | 'error' | 'warning' = 'success'
  ) {
    setMessage({ text, severity });
  }

  function handleFormChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent
  ) {
    const { name, value } = event.target;

    setFormData((currentFormData) => ({
      ...currentFormData,
      [name]: value,
    }));
  }

  async function handleSubmitProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      if (editingProductId) {
        await updateProduct(editingProductId, formData);
        showMessage('Product updated successfully');
      } else {
        await createProduct(formData);
        showMessage('Product created successfully');
      }

      setFormData(initialFormState);
      setEditingProductId(null);
      clearProductIdResult();
      await loadProducts();
    } catch (error) {
      showMessage(formatError(error as ApiError), 'error');
    }
  }

  function handleEditProduct(product: Product) {
    setEditingProductId(product.id);
    setFormData({
      name: product.name || '',
      sku: product.sku || '',
      macAddress: product.macAddress || '',
      imei: product.imei || '',
      customerId: product.customerId || '',
      status: product.status || 'IN_STOCK',
      imageUrl: product.imageUrl || '',
    });
  }

  function handleCancelEdit() {
    setEditingProductId(null);
    setFormData(initialFormState);
  }

  async function handleDeleteProduct(id: string) {
    const previousProducts = products;
    const previousSelectedProductIds = selectedProductIds;

    setProducts((currentProducts) =>
      currentProducts.filter((product) => product.id !== id)
    );

    setSelectedProductIds((currentIds) =>
      currentIds.filter((productId) => productId !== id)
    );

    try {
      await deleteProduct(id);
      showMessage('Product deleted successfully');
      clearProductIdResult();
    } catch (error) {
      setProducts(previousProducts);
      setSelectedProductIds(previousSelectedProductIds);
      showMessage(formatError(error as ApiError), 'error');
    }
  }

  async function handleChangeStatus(id: string, status: ProductStatus) {
    try {
      await changeProductStatus(id, status, isAdmin);
      showMessage('Product status changed successfully');
      clearProductIdResult();
      await loadProducts();
    } catch (error) {
      showMessage(formatError(error as ApiError), 'error');
    }
  }

  async function handleBulkStatusChange() {
    try {
      const response = await bulkChangeProductStatus(
        selectedProductIds,
        targetStatus,
        isAdmin
      );

      const successCount = response.results.filter((result) => result.success).length;
      const failureCount = response.results.length - successCount;

      showMessage(
        `Bulk status completed: ${successCount} succeeded, ${failureCount} failed`,
        failureCount > 0 ? 'warning' : 'success'
      );

      setSelectedProductIds([]);
      clearProductIdResult();
      await loadProducts();
    } catch (error) {
      showMessage(formatError(error as ApiError), 'error');
    }
  }

  async function handleBulkDelete() {
    try {
      const response = await bulkDeleteProducts(selectedProductIds);

      const successCount = response.results.filter((result) => result.success).length;
      const failureCount = response.results.length - successCount;

      showMessage(
        `Bulk delete completed: ${successCount} succeeded, ${failureCount} failed`,
        failureCount > 0 ? 'warning' : 'success'
      );

      setSelectedProductIds([]);
      clearProductIdResult();
      await loadProducts();
    } catch (error) {
      showMessage(formatError(error as ApiError), 'error');
    }
  }

  async function handleLoadAuditLog(id: string) {
    try {
      const data = await getProductAuditLog(id);
      setAuditLog(data);
      setSelectedAuditProductId(id);
    } catch (error) {
      showMessage(formatError(error as ApiError), 'error');
    }
  }

  async function handleFindProductById() {
    try {
      const product = await getProductById(productIdSearch.trim());
      setProductIdResult(product);
      setPage(0);
      showMessage('Product found successfully');
    } catch (error) {
      setProductIdResult(null);
      showMessage(formatError(error as ApiError), 'error');
    }
  }

  function clearProductIdResult() {
    setProductIdResult(null);
    setProductIdSearch('');
  }

  function handleClearFilters() {
    setSearchTerm('');
    setStatusFilter('ALL');
    setProductIdSearch('');
    setProductIdResult(null);
    setPage(0);
  }

  function toggleProductSelection(id: string) {
    setSelectedProductIds((currentIds) => {
      if (currentIds.includes(id)) {
        return currentIds.filter((productId) => productId !== id);
      }

      return [...currentIds, id];
    });
  }

  function formatError(error: ApiError) {
    if (error.details && error.details.length > 0) {
      return `${error.message}: ${error.details.join(', ')}`;
    }

    return error.message;
  }

  const visibleProducts = useMemo(() => {
    if (productIdResult) {
      return [productIdResult];
    }

    return products.filter((product) => {
      const normalizedSearchTerm = searchTerm.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(normalizedSearchTerm) ||
        product.sku.toLowerCase().includes(normalizedSearchTerm) ||
        product.status.toLowerCase().includes(normalizedSearchTerm) ||
        product.id.toLowerCase().includes(normalizedSearchTerm) ||
        (product.customerId || '').toLowerCase().includes(normalizedSearchTerm);

      const matchesStatus =
        statusFilter === 'ALL' || product.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [products, searchTerm, statusFilter, productIdResult]);

  const paginatedProducts = visibleProducts.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Stack spacing={3}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
                Inventory Management
              </Typography>
              <Typography component="p" color="text.secondary">
                Manage products, statuses and audit logs.
              </Typography>
            </Box>

            <FormControlLabel
              control={
                <Switch
                  checked={darkMode}
                  onChange={(event) => setDarkMode(event.target.checked)}
                />
              }
              label="Dark mode"
            />
          </Box>

          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                {editingProductId ? 'Edit Product' : 'Create Product'}
              </Typography>

              <Box component="form" onSubmit={handleSubmitProduct}>
                <Stack spacing={2}>
                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <TextField
                      label="Name"
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      fullWidth
                    />

                    <TextField
                      label="SKU"
                      name="sku"
                      value={formData.sku}
                      onChange={handleFormChange}
                      fullWidth
                    />

                    <FormControl fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        label="Status"
                        name="status"
                        value={formData.status}
                        onChange={handleFormChange}
                        disabled={Boolean(editingProductId)}
                      >
                        {PRODUCT_STATUSES.map((status) => (
                          <MenuItem key={status} value={status}>
                            {status}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Stack>

                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <TextField
                      label="MAC Address"
                      name="macAddress"
                      value={formData.macAddress}
                      onChange={handleFormChange}
                      fullWidth
                    />

                    <TextField
                      label="IMEI"
                      name="imei"
                      value={formData.imei}
                      onChange={handleFormChange}
                      fullWidth
                    />

                    <TextField
                      label="Customer ID"
                      name="customerId"
                      value={formData.customerId}
                      onChange={handleFormChange}
                      fullWidth
                    />

                    <TextField
                      label="Image URL"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleFormChange}
                      fullWidth
                    />
                  </Stack>

                  <Stack direction="row" spacing={2}>
                    <Button type="submit" variant="contained">
                      {editingProductId ? 'Update Product' : 'Create Product'}
                    </Button>

                    {editingProductId && (
                      <Button variant="text" onClick={handleCancelEdit}>
                        Cancel Edit
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                Search and Filters
              </Typography>

              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label="Search"
                  value={searchTerm}
                  onChange={(event) => {
                    setSearchTerm(event.target.value);
                    setProductIdResult(null);
                    setPage(0);
                  }}
                  fullWidth
                />

                <FormControl fullWidth>
                  <InputLabel>Status Filter</InputLabel>
                  <Select
                    label="Status Filter"
                    value={statusFilter}
                    onChange={(event) => {
                      setStatusFilter(event.target.value as ProductStatus | 'ALL');
                      setProductIdResult(null);
                      setPage(0);
                    }}
                  >
                    <MenuItem value="ALL">ALL</MenuItem>
                    {PRODUCT_STATUSES.map((status) => (
                      <MenuItem key={status} value={status}>
                        {status}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  label="Find by Product ID"
                  value={productIdSearch}
                  onChange={(event) => setProductIdSearch(event.target.value)}
                  fullWidth
                />

                <Button
                  variant="outlined"
                  disabled={!productIdSearch.trim()}
                  onClick={handleFindProductById}
                >
                  Find by ID
                </Button>

                <Button variant="text" onClick={handleClearFilters}>
                  Clear
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  justifyContent: 'space-between',
                  alignItems: { xs: 'stretch', md: 'center' },
                  gap: 2,
                }}
              >
                <Box>
                  <Typography variant="h6" component="h2">
                    Products
                  </Typography>
                  <Typography component="p" color="text.secondary">
                    {loading
                      ? 'Loading products...'
                      : `${visibleProducts.length} products`}
                  </Typography>
                </Box>

                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={isAdmin}
                        onChange={(event) => setIsAdmin(event.target.checked)}
                      />
                    }
                    label="Admin mode"
                  />

                  <FormControl sx={{ minWidth: 220 }}>
                    <InputLabel>Bulk Status</InputLabel>
                    <Select
                      label="Bulk Status"
                      value={targetStatus}
                      onChange={(event) =>
                        setTargetStatus(event.target.value as ProductStatus)
                      }
                    >
                      {PRODUCT_STATUSES.map((status) => (
                        <MenuItem key={status} value={status}>
                          {status}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Button
                    variant="outlined"
                    disabled={selectedProductIds.length === 0}
                    onClick={handleBulkStatusChange}
                  >
                    Change Selected Status
                  </Button>

                  <Button
                    variant="outlined"
                    color="error"
                    disabled={selectedProductIds.length === 0}
                    onClick={handleBulkDelete}
                  >
                    Delete Selected
                  </Button>
                </Stack>
              </Box>

              <Box sx={{ overflowX: 'auto', mt: 2 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <TableHeader>Select</TableHeader>
                      <TableHeader>Name</TableHeader>
                      <TableHeader>SKU</TableHeader>
                      <TableHeader>Status</TableHeader>
                      <TableHeader>Customer ID</TableHeader>
                      <TableHeader>Image URL</TableHeader>
                      <TableHeader>Actions</TableHeader>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedProducts.map((product) => (
                      <tr key={product.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedProductIds.includes(product.id)}
                            onChange={() => toggleProductSelection(product.id)}
                          />
                        </TableCell>

                        <TableCell>{product.name}</TableCell>
                        <TableCell>{product.sku}</TableCell>
                        <TableCell>{product.status}</TableCell>
                        <TableCell>{product.customerId || '-'}</TableCell>
                        <TableCell>{product.imageUrl || '-'}</TableCell>

                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <FormControl size="small" sx={{ minWidth: 180 }}>
                              <Select
                                value={product.status}
                                onChange={(event) =>
                                  handleChangeStatus(
                                    product.id,
                                    event.target.value as ProductStatus
                                  )
                                }
                              >
                                {PRODUCT_STATUSES.map((status) => (
                                  <MenuItem key={status} value={status}>
                                    {status}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>

                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => handleEditProduct(product)}
                            >
                              Edit
                            </Button>

                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => handleLoadAuditLog(product.id)}
                            >
                              Audit Log
                            </Button>

                            <Button
                              size="small"
                              color="error"
                              variant="outlined"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              Delete
                            </Button>
                          </Stack>
                        </TableCell>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>

              <TablePagination
                component="div"
                count={visibleProducts.length}
                page={page}
                onPageChange={(_event, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(event) => {
                  setRowsPerPage(Number(event.target.value));
                  setPage(0);
                }}
                rowsPerPageOptions={[5, 10, 25]}
              />
            </CardContent>
          </Card>

          {selectedAuditProductId && (
            <Card>
              <CardContent>
                <Typography variant="h6" component="h2" gutterBottom>
                  Audit Log
                </Typography>

                {auditLog.length === 0 ? (
                  <Typography component="p" color="text.secondary">
                    No audit records for this product.
                  </Typography>
                ) : (
                  <Stack spacing={1}>
                    {auditLog.map((log) => (
                      <Box key={log.id} sx={{ borderBottom: '1px solid #ddd', pb: 1 }}>
                        <Typography component="p">
                          {log.fromStatus} → {log.toStatus}
                        </Typography>
                        <Typography component="p" color="text.secondary">
                          Changed by {log.changedBy} at {log.changedAt}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          )}
        </Stack>

        <Snackbar
          open={Boolean(message)}
          autoHideDuration={5000}
          onClose={() => setMessage(null)}
        >
          {message ? (
            <Alert severity={message.severity} onClose={() => setMessage(null)}>
              {message.text}
            </Alert>
          ) : undefined}
        </Snackbar>
      </Container>
    </ThemeProvider>
  );
}

interface TableCellProps {
  children: ReactNode;
}

function TableHeader({ children }: TableCellProps) {
  return (
    <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #ddd' }}>
      {children}
    </th>
  );
}

function TableCell({ children }: TableCellProps) {
  return (
    <td style={{ padding: '12px', borderBottom: '1px solid #eee', verticalAlign: 'top' }}>
      {children}
    </td>
  );
}

export default App;