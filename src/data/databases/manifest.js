// Registry of practice databases. Data only: read by the app (with Vite)
// and by the Node scripts (scripts/verify-content.mjs), which is why it does not import .sql files.
// Each database is a list of scripts that run in order on an empty database.

export const DATABASES = {
  northwind: {
    id: 'northwind',
    label: 'Northwind simplificada',
    description: 'Clientes, empleados, proveedores, categorías y productos de una distribuidora de alimentos.',
    files: ['northwindSchema.sql', 'northwindData.sql'],
  },
  sales: {
    id: 'sales',
    label: 'Northwind con ventas 2026',
    description: 'La base anterior más transportistas, pedidos y detalle de pedidos de 2026.',
    files: ['northwindSchema.sql', 'northwindData.sql', 'salesSchema.sql', 'salesData.sql'],
  },
  analytics: {
    id: 'analytics',
    label: 'Tienda online (analítica)',
    description: 'Usuarios, eventos del embudo y compras de una tienda online.',
    files: ['analyticsSchema.sql', 'analyticsData.sql'],
  },
};
