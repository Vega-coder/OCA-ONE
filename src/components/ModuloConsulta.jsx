import React, { useState, useEffect } from 'react';
import {
  INSUMO_CATEGORIAS,
  INITIAL_INSUMOS,
  formatCurrencyCOP,
  loadFromStorage
} from './logistica/logisticaConstants';

export default function ModuloConsulta({ tenantId = 'tenant-opt-01' }) {
  const insumosKey = `OCA-logistica-insumos-v1-${tenantId}`;
  const movsInsumosKey = `OCA-logistica-insumos-movs-v1-${tenantId}`;
  const [insumos, setInsumos] = useState(() => loadFromStorage(insumosKey, INITIAL_INSUMOS));
  const [movimientos, setMovimientos] = useState(() => loadFromStorage(movsInsumosKey, []));
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [soloBajoMinimo, setSoloBajoMinimo] = useState(false);

  // Recargar insumos al cambiar de empresa/inquilino o cuando otra pestaña actualice localStorage
  useEffect(() => {
    setInsumos(loadFromStorage(insumosKey, INITIAL_INSUMOS));
    setMovimientos(loadFromStorage(movsInsumosKey, []));
    const handleStorage = (e) => {
      if (e.key === insumosKey) {
        setInsumos(loadFromStorage(insumosKey, INITIAL_INSUMOS));
      }
      if (e.key === movsInsumosKey) {
        setMovimientos(loadFromStorage(movsInsumosKey, []));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [insumosKey, movsInsumosKey]);

  const insumosFiltrados = insumos.filter(item => {
    const matchCategoria = categoriaFiltro === 'Todas' || item.categoria === categoriaFiltro;
    const bajoMinimo = Number(item.existencias) <= Number(item.minimo);
    const matchMinimo = !soloBajoMinimo || bajoMinimo;
    const term = busqueda.trim().toLowerCase();
    const matchTexto = !term ||
      item.nombre.toLowerCase().includes(term) ||
      (item.codigo || '').toLowerCase().includes(term) ||
      (item.proveedor || '').toLowerCase().includes(term) ||
      (item.ubicacion || '').toLowerCase().includes(term);
    return matchCategoria && matchMinimo && matchTexto;
  });

  const totalBajoMinimo = insumos.filter(i => Number(i.existencias) <= Number(i.minimo)).length;
  const totalDisponibles = insumos.length - totalBajoMinimo;
  const valorTotalInventario = insumosFiltrados.reduce(
    (acc, item) => acc + (Number(item.existencias) || 0) * (Number(item.costoUnitario) || 0),
    0
  );

  return (
    <div className="fade-in-view">
      {/* Cabecera */}
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
        <div>
          <span className="text-uppercase text-muted fw-bold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.08em' }}>
            CONSULTA GERENCIAL DE INVENTARIO
          </span>
          <h2 className="h4 font-heading fw-bold mb-1">Existencias de insumos y materiales</h2>
          <p className="text-muted small mb-0">
            Vista de solo consulta para verificar existencias actuales, mínimos de reposición, costos y valor total en almacén.
          </p>
        </div>
        <span className="badge bg-info-subtle text-primary px-3 py-2">
          <i className="bi bi-eye-fill me-1"></i> Solo Consulta
        </span>
      </div>

      {/* Tarjetas Resumen */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="OCA-card p-3 h-100">
            <div className="small text-muted fw-semibold mb-1">Total insumos</div>
            <div className="fs-3 fw-bold font-heading">{insumos.length}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="OCA-card p-3 h-100">
            <div className="small text-muted fw-semibold mb-1">Disponibles</div>
            <div className="fs-3 fw-bold font-heading text-success">{totalDisponibles}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="OCA-card p-3 h-100">
            <div className="small text-muted fw-semibold mb-1">Bajo mínimo</div>
            <div className={`fs-3 fw-bold font-heading ${totalBajoMinimo > 0 ? 'text-warning' : 'text-body'}`}>
              {totalBajoMinimo}
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="OCA-card p-3 h-100">
            <div className="small text-muted fw-semibold mb-1">Valor del inventario</div>
            <div className="fs-4 fw-bold font-heading text-primary">{formatCurrencyCOP(valorTotalInventario)}</div>
          </div>
        </div>
      </div>

      {/* Filtros de consulta */}
      <div className="row g-2 align-items-center mb-3">
        <div className="col-12 col-md-6">
          <div className="input-group input-group-sm">
            <span className="input-group-text bg-body border-end-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Buscar por nombre, código, proveedor o ubicación"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>
        <div className="col-7 col-md-3">
          <select
            className="form-select form-select-sm"
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
          >
            <option value="Todas">Todas las categorías</option>
            {INSUMO_CATEGORIAS.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="col-5 col-md-3">
          <div className="form-check form-switch mb-0">
            <input
              className="form-check-input"
              type="checkbox"
              id="switchSoloBajoMinimo"
              checked={soloBajoMinimo}
              onChange={(e) => setSoloBajoMinimo(e.target.checked)}
            />
            <label className="form-check-label small fw-semibold" htmlFor="switchSoloBajoMinimo">
              Solo bajo mínimo
            </label>
          </div>
        </div>
      </div>

      {/* Contador */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-2 small text-muted">
        <span>Mostrando {insumosFiltrados.length} insumo{insumosFiltrados.length === 1 ? '' : 's'}</span>
        <span>
          Valor filtrado <strong className="text-body">{formatCurrencyCOP(valorTotalInventario)}</strong>
        </span>
      </div>

      {/* Tabla de Solo Consulta */}
      <div className="OCA-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead>
              <tr>
                <th className="ps-3">INSUMO</th>
                <th>CATEGORÍA</th>
                <th>EXISTENCIAS</th>
                <th>MÍNIMO</th>
                <th>COSTO</th>
                <th className="pe-3">VALOR</th>
              </tr>
            </thead>
            <tbody>
              {insumosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No hay insumos que coincidan con la consulta.
                  </td>
                </tr>
              ) : (
                insumosFiltrados.map(item => {
                  const bajoMinimo = Number(item.existencias) <= Number(item.minimo);
                  const valor = (Number(item.existencias) || 0) * (Number(item.costoUnitario) || 0);
                  return (
                    <tr key={item.id}>
                      <td className="ps-3">
                        <div className="fw-semibold">{item.nombre}</div>
                        <small className="text-muted">
                          {[item.codigo, item.proveedor, item.ubicacion].filter(Boolean).join(' · ') || 'Sin código / proveedor'}
                        </small>
                      </td>
                      <td>{item.categoria}</td>
                      <td>
                        <div className="d-flex flex-wrap align-items-center gap-2">
                          <span>{item.existencias} {item.unidad}</span>
                          <span className={`badge ${bajoMinimo ? 'bg-warning text-dark' : 'bg-success'}`}>
                            {bajoMinimo ? 'Bajo mínimo' : 'Disponible'}
                          </span>
                        </div>
                      </td>
                      <td>{item.minimo} {item.unidad}</td>
                      <td>{formatCurrencyCOP(item.costoUnitario)}</td>
                      <td className="fw-semibold pe-3">{formatCurrencyCOP(valor)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Movimientos recientes de consumo / reposición */}
      {movimientos.length > 0 && (
        <div className="mt-4">
          <h6 className="font-heading fw-bold mb-2">Últimos consumos y reposiciones registrados por Logística</h6>
          <div className="OCA-card overflow-hidden">
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0 small">
                <thead>
                  <tr>
                    <th className="ps-3">FECHA</th>
                    <th>INSUMO</th>
                    <th>MOVIMIENTO</th>
                    <th>CANTIDAD</th>
                    <th>EXISTENCIA FINAL</th>
                    <th className="pe-3">MOTIVO</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientos.slice(0, 15).map(m => (
                    <tr key={m.id}>
                      <td className="ps-3 text-muted">{new Date(m.fecha).toLocaleString('es-CO')}</td>
                      <td className="fw-semibold">{m.insumoNombre}</td>
                      <td>
                        <span className={`badge ${m.tipo === 'entrada' ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {m.tipo === 'entrada' ? 'Ingreso (+)' : 'Descuento (-)'}
                        </span>
                      </td>
                      <td>{m.tipo === 'entrada' ? '+' : '-'}{m.cantidad} {m.unidad}</td>
                      <td className="fw-semibold">{m.existenciaResultante} {m.unidad}</td>
                      <td className="pe-3 text-muted">{m.motivo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
