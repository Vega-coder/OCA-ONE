export const PEDIDO_ETAPAS = [
  { id: 'Pedido', num: 1, title: 'Pedido', desc: 'Productos, cantidades y fecha', badgeClass: 'bg-secondary' },
  { id: 'Validación', num: 2, title: 'Validación', desc: 'Existencias, lotes y vencimientos', badgeClass: 'bg-info text-dark' },
  { id: 'Alistamiento', num: 3, title: 'Alistamiento', desc: 'Selección por lote', badgeClass: 'bg-primary' },
  { id: 'Verificación', num: 4, title: 'Verificación', desc: 'Cantidades, empaque y condiciones', badgeClass: 'bg-warning text-dark' },
  { id: 'Despacho', num: 5, title: 'Despacho', desc: 'Vehículo, conductor y responsable', badgeClass: 'bg-danger' },
  { id: 'Entregado', num: 6, title: 'Entregado', desc: 'Confirmación y evidencia', badgeClass: 'bg-success' }
];

export const REGISTRO_TIPOS = ['Despacho', 'Traslado', 'Recepción'];
export const REGISTRO_ESTADOS = ['Programado', 'En tránsito', 'Entregado'];

export const INSUMO_CATEGORIAS = [
  'Materia prima',
  'Bebidas',
  'Empaque',
  'Desechables',
  'Limpieza',
  'Otro'
];

export const INSUMO_UNIDADES = ['kg', 'g', 'L', 'mL', 'unidad', 'caja', 'paquete'];

export const EMPTY_PEDIDO_FORM = () => ({
  id: null,
  cliente: '',
  fechaSolicitada: new Date().toISOString().split('T')[0],
  productosSolicitados: [],
  inventarioValidado: false,
  observacionesValidacion: '',
  alistamientoItems: [],
  cantidadesCorrectas: false,
  empaqueCorrecto: false,
  loteCorrecto: false,
  condicionesDespacho: false,
  observacionesVerificacion: '',
  vehiculo: '',
  conductor: '',
  responsable: '',
  clienteConfirmaRecibido: false,
  fechaEntrega: new Date().toISOString().split('T')[0],
  horaEntrega: '12:30',
  evidenciaNombre: '',
  observacionesEntrega: '',
  etapaActual: 'Pedido',
  notasGenerales: ''
});

export const EMPTY_REGISTRO_FORM = () => ({
  id: null,
  tipo: 'Despacho',
  producto: '',
  lote: '',
  cantidad: 1,
  unidad: 'unidad',
  fecha: new Date().toISOString().split('T')[0],
  origen: '',
  destino: '',
  transportador: '',
  estado: 'Programado',
  observaciones: ''
});

export const EMPTY_INSUMO_FORM = () => ({
  id: null,
  nombre: '',
  codigo: '',
  categoria: 'Materia prima',
  unidad: 'kg',
  existencias: 0,
  minimo: 0,
  costoUnitario: 0,
  proveedor: '',
  ubicacion: '',
  notas: '',
  documentos: []
});

export const INITIAL_PEDIDOS = [
  {
    id: 1001,
    cliente: 'DolarCity',
    fechaSolicitada: '2026-12-16',
    productosSolicitados: [],
    inventarioValidado: true,
    observacionesValidacion: 'Existencias verificadas en bodega principal.',
    alistamientoItems: [],
    cantidadesCorrectas: true,
    empaqueCorrecto: true,
    loteCorrecto: true,
    condicionesDespacho: true,
    observacionesVerificacion: '',
    vehiculo: 'KJL-421',
    conductor: 'Carlos Mendoza',
    responsable: 'Ana Martínez',
    clienteConfirmaRecibido: true,
    fechaEntrega: '2026-12-16',
    horaEntrega: '12:30',
    evidenciaNombre: '',
    observacionesEntrega: '',
    etapaActual: 'Despacho',
    notasGenerales: ''
  }
];

export const INITIAL_REGISTROS = [
  {
    id: 2001,
    fecha: '2026-11-27',
    tipo: 'Despacho',
    producto: 'fresa',
    lote: '234',
    cantidad: 3,
    unidad: 'cajas',
    origen: 'Bodega',
    destino: 'Bogota',
    transportador: 'Jose',
    estado: 'Entregado',
    observaciones: ''
  }
];

export const INITIAL_INSUMOS = [
  {
    id: 3001,
    nombre: 'Azúcar',
    codigo: 'MP-004',
    categoria: 'Materia prima',
    unidad: 'kg',
    existencias: 6,
    minimo: 10,
    costoUnitario: 4800,
    proveedor: 'Molinos del Sur',
    ubicacion: 'Estante A-1',
    notas: '',
    documentos: []
  },
  {
    id: 3002,
    nombre: 'Bolsas de plástico',
    codigo: 'EM-002',
    categoria: 'Empaque',
    unidad: 'unidad',
    existencias: 480,
    minimo: 200,
    costoUnitario: 90,
    proveedor: 'Empaques Ya',
    ubicacion: 'Estante B-3',
    notas: '',
    documentos: []
  }
];

export function formatCurrencyCOP(value) {
  const num = Number(value) || 0;
  return `$ ${num.toLocaleString('es-CO')}`;
}

export function formatDateDisplay(isoDate) {
  if (!isoDate) return '-';
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Parsea un CSV simple de pedido (Producto, Cantidad, Unidad opcional)
 * o con encabezado Cliente / Fecha si vienen presentes.
 */
export function parsePedidoCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const delimiter = lines[0].includes(';') ? ';' : ',';
  const rows = lines.map(line => line.split(delimiter).map(cell => cell.trim().replace(/^"|"$/g, '')));

  const firstLower = rows[0].map(c => c.toLowerCase());
  const hasHeader = firstLower.some(c => c.includes('producto') || c.includes('item') || c.includes('cantidad'));
  const dataRows = hasHeader ? rows.slice(1) : rows;

  return dataRows
    .filter(cols => cols[0])
    .map((cols, idx) => ({
      id: Date.now() + idx,
      producto: cols[0],
      cantidad: Number(cols[1]) || 1,
      unidad: cols[2] || 'unidad'
    }));
}
