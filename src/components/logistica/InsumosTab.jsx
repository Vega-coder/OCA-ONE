import React, { useState } from 'react';
import {
  INSUMO_CATEGORIAS,
  INSUMO_UNIDADES,
  EMPTY_INSUMO_FORM,
  formatCurrencyCOP
} from './logisticaConstants';

export default function InsumosTab({ insumos, onSaveInsumo, onDeleteInsumo, onAjustarExistencias, canWrite }) {
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [mostrarModal, setMostrarModal] = useState(false);
  const [form, setForm] = useState(EMPTY_INSUMO_FORM);
  const [errorValidacion, setErrorValidacion] = useState('');
  const [ajusteItem, setAjusteItem] = useState(null);
  const [ajusteTipo, setAjusteTipo] = useState('salida');
  const [ajusteCantidad, setAjusteCantidad] = useState(1);
  const [ajusteMotivo, setAjusteMotivo] = useState('');

  const insumosFiltrados = insumos.filter(item => {
    const matchCategoria = categoriaFiltro === 'Todas' || item.categoria === categoriaFiltro;
    const term = busqueda.trim().toLowerCase();
    const matchTexto = !term ||
      item.nombre.toLowerCase().includes(term) ||
      (item.codigo || '').toLowerCase().includes(term) ||
      (item.proveedor || '').toLowerCase().includes(term);
    return matchCategoria && matchTexto;
  });

  const valorTotalInventario = insumosFiltrados.reduce(
    (acc, item) => acc + (Number(item.existencias) || 0) * (Number(item.costoUnitario) || 0),
    0
  );

  const abrirNuevo = () => {
    setForm(EMPTY_INSUMO_FORM());
    setErrorValidacion('');
    setMostrarModal(true);
  };

  const abrirEditar = (item) => {
    setForm({
      ...EMPTY_INSUMO_FORM(),
      ...item,
      documentos: [...(item.documentos || [])]
    });
    setErrorValidacion('');
    setMostrarModal(true);
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    setErrorValidacion('');
  };

  const handleAdjuntarArchivos = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const nuevos = files.map(f => ({
      name: f.name,
      sizeKb: Math.max(1, Math.round(f.size / 1024))
    }));
    setForm(prev => ({
      ...prev,
      documentos: [...(prev.documentos || []), ...nuevos]
    }));
    e.target.value = '';
  };

  const eliminarDocumento = (idx) => {
    setForm(prev => ({
      ...prev,
      documentos: prev.documentos.filter((_, i) => i !== idx)
    }));
  };

  const handleGuardar = (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) {
      setErrorValidacion('Escribe el nombre del insumo.');
      return;
    }
    onSaveInsumo({
      ...form,
      nombre: form.nombre.trim()
    });
    cerrarModal();
  };

  const abrirAjuste = (item, tipo) => {
    setAjusteItem(item);
    setAjusteTipo(tipo);
    setAjusteCantidad(1);
    setAjusteMotivo('');
  };

  const handleConfirmarAjuste = (e) => {
    e.preventDefault();
    if (!ajusteItem || !onAjustarExistencias) return;
    const qty = Math.max(0, Number(ajusteCantidad) || 0);
    if (qty <= 0) return;
    onAjustarExistencias(ajusteItem.id, ajusteTipo, qty, ajusteMotivo.trim());
    setAjusteItem(null);
  };

  return (
    <div className="fade-in-view">
      {/* Cabecera */}
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
        <div>
          <span className="text-uppercase text-muted fw-bold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.08em' }}>
            ALMACÉN
          </span>
          <h2 className="h4 font-heading fw-bold mb-1">Insumos y materiales</h2>
          <p className="text-muted small mb-0">
            Cuánto tienes de cada insumo, cuándo reponerlo y cuánto cuesta.
          </p>
        </div>
        {canWrite && (
          <button className="btn btn-primary btn-sm px-3 py-2 fw-semibold" onClick={abrirNuevo}>
            <i className="bi bi-plus-lg me-1"></i> Nuevo insumo
          </button>
        )}
      </div>

      {/* Buscador y filtro de categoría */}
      <div className="row g-2 mb-3">
        <div className="col-12 col-md-8">
          <div className="input-group input-group-sm">
            <span className="input-group-text bg-body border-end-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Buscar por nombre, código o proveedor"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>
        <div className="col-12 col-md-4">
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
      </div>

      {/* Resumen de cantidad y valor total */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-2 small text-muted">
        <span>{insumosFiltrados.length} insumo{insumosFiltrados.length === 1 ? '' : 's'}</span>
        <span>
          Valor del inventario <strong className="text-body">{formatCurrencyCOP(valorTotalInventario)}</strong>
        </span>
      </div>

      {/* Tabla de Insumos */}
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
                <th>VALOR</th>
                <th className="text-end pe-3">ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {insumosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-4">
                    No se encontraron insumos.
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
                          {[item.codigo, item.proveedor].filter(Boolean).join(' · ') || 'Sin código / proveedor'}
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
                      <td className="fw-semibold">{formatCurrencyCOP(valor)}</td>
                      <td className="text-end pe-3 text-nowrap">
                        {canWrite && onAjustarExistencias && (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success border-0 me-1"
                              onClick={() => abrirAjuste(item, 'entrada')}
                              title="Sumar / Ingresar existencias"
                            >
                              <i className="bi bi-plus-circle"></i>
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-warning border-0 me-1"
                              onClick={() => abrirAjuste(item, 'salida')}
                              title="Descontar / Registrar gasto"
                            >
                              <i className="bi bi-dash-circle"></i>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary border-0 me-1"
                          onClick={() => abrirEditar(item)}
                          title={canWrite ? 'Editar insumo' : 'Ver insumo'}
                        >
                          <i className={`bi ${canWrite ? 'bi-pencil' : 'bi-eye'}`}></i>
                        </button>
                        {canWrite && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger border-0"
                            onClick={() => onDeleteInsumo(item.id)}
                            title="Eliminar insumo"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Ajuste Rápido de Existencias (Entrada / Salida) */}
      {ajusteItem && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)' }}>
          <div className="modal-dialog modal-sm modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
              <div className="modal-header border-bottom">
                <h6 className="modal-title font-heading fw-bold mb-0">
                  {ajusteTipo === 'entrada' ? 'Ingresar existencias' : 'Descontar / Consumo'}
                </h6>
                <button type="button" className="btn-close" onClick={() => setAjusteItem(null)}></button>
              </div>
              <form onSubmit={handleConfirmarAjuste}>
                <div className="modal-body p-3">
                  <div className="fw-semibold small mb-1">{ajusteItem.nombre}</div>
                  <div className="text-muted mb-3" style={{ fontSize: '12px' }}>
                    Existencia actual: <strong>{ajusteItem.existencias} {ajusteItem.unidad}</strong>
                  </div>
                  <div className="mb-2">
                    <label className="form-label small fw-semibold mb-1">
                      Cantidad ({ajusteItem.unidad})
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      className="form-control form-control-sm"
                      value={ajusteCantidad}
                      onChange={(e) => setAjusteCantidad(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold mb-1">Motivo / Nota</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder={ajusteTipo === 'entrada' ? 'Ej: Compra / Reposición' : 'Ej: Consumo en producción'}
                      value={ajusteMotivo}
                      onChange={(e) => setAjusteMotivo(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer border-top py-2">
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setAjusteItem(null)}>
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={`btn btn-sm px-3 ${ajusteTipo === 'entrada' ? 'btn-success' : 'btn-warning text-dark fw-semibold'}`}
                  >
                    {ajusteTipo === 'entrada' ? 'Sumar' : 'Descontar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nuevo / Editar Insumo */}
      {mostrarModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)' }}>
          <div className="modal-dialog modal-dialog-scrollable modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
              <div className="modal-header border-bottom">
                <h5 className="modal-title font-heading fw-bold">
                  {form.id ? `Editar insumo — ${form.nombre}` : 'Nuevo insumo'}
                </h5>
                <button type="button" className="btn-close" onClick={cerrarModal}></button>
              </div>
              <form onSubmit={handleGuardar}>
                <div className="modal-body p-4" style={{ maxHeight: '72vh', overflowY: 'auto' }}>
                  {errorValidacion && (
                    <div className="alert alert-danger py-2 px-3 small mb-3">
                      <i className="bi bi-exclamation-circle me-1"></i> {errorValidacion}
                    </div>
                  )}

                  <div className="mb-2">
                    <label className="form-label small fw-semibold mb-1">Nombre</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Café en grano"
                      value={form.nombre}
                      disabled={!canWrite}
                      onChange={(e) => {
                        setForm(prev => ({ ...prev, nombre: e.target.value }));
                        if (errorValidacion) setErrorValidacion('');
                      }}
                    />
                  </div>

                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Código</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="MP-014"
                        value={form.codigo}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, codigo: e.target.value }))}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Categoría</label>
                      <select
                        className="form-select form-select-sm"
                        value={form.categoria}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, categoria: e.target.value }))}
                      >
                        {INSUMO_CATEGORIAS.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Unidad</label>
                      <select
                        className="form-select form-select-sm"
                        value={form.unidad}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, unidad: e.target.value }))}
                      >
                        {INSUMO_UNIDADES.map(u => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Existencias actuales</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control form-control-sm"
                        value={form.existencias}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, existencias: Number(e.target.value) }))}
                      />
                    </div>
                  </div>

                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Mínimo</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control form-control-sm"
                        value={form.minimo}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, minimo: Number(e.target.value) }))}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Costo unitario</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control form-control-sm"
                        value={form.costoUnitario}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, costoUnitario: Number(e.target.value) }))}
                      />
                    </div>
                  </div>

                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Proveedor</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Proveedor habitual"
                        value={form.proveedor}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, proveedor: e.target.value }))}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Ubicación</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Estante A-2"
                        value={form.ubicacion}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, ubicacion: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold mb-1">Notas</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows="2"
                      placeholder="Observaciones de compra o almacenamiento"
                      value={form.notas}
                      disabled={!canWrite}
                      onChange={(e) => setForm(prev => ({ ...prev, notas: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold mb-1 d-block">Documentos</label>
                    <small className="text-muted d-block mb-2" style={{ fontSize: '11.5px' }}>
                      Fichas técnicas, hojas de seguridad, fotos del producto, etc.
                    </small>
                    {canWrite && (
                      <label className="btn btn-outline-secondary btn-sm mb-2">
                        <i className="bi bi-paperclip me-1"></i> Adjuntar archivos
                        <input type="file" multiple hidden onChange={handleAdjuntarArchivos} />
                      </label>
                    )}
                    {(form.documentos || []).length > 0 && (
                      <ul className="list-group list-group-flush small">
                        {form.documentos.map((doc, idx) => (
                          <li key={`${doc.name}-${idx}`} className="list-group-item px-0 py-1 d-flex justify-content-between align-items-center">
                            <span>
                              <i className="bi bi-file-earmark me-1 text-primary"></i>
                              {doc.name} <span className="text-muted">({doc.sizeKb} KB)</span>
                            </span>
                            {canWrite && (
                              <button type="button" className="btn btn-sm btn-link text-danger p-0" onClick={() => eliminarDocumento(idx)}>
                                <i className="bi bi-x-lg"></i>
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="modal-footer border-top">
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={cerrarModal}>
                    {canWrite ? 'Cancelar' : 'Cerrar'}
                  </button>
                  {canWrite && (
                    <button type="submit" className="btn btn-primary btn-sm px-3">
                      Guardar
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
