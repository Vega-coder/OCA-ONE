import React, { useState } from 'react';
import {
  PEDIDO_ETAPAS,
  EMPTY_PEDIDO_FORM,
  formatDateDisplay,
  parsePedidoCsv
} from './logisticaConstants';

export default function PedidosFlowTab({ pedidos, onSavePedido, onDeletePedido, canWrite }) {
  const [etapaFiltro, setEtapaFiltro] = useState('Todas');
  const [mostrarModal, setMostrarModal] = useState(false);
  const [form, setForm] = useState(EMPTY_PEDIDO_FORM);
  const [errorValidacion, setErrorValidacion] = useState('');

  const abrirNuevo = () => {
    setForm(EMPTY_PEDIDO_FORM());
    setErrorValidacion('');
    setMostrarModal(true);
  };

  const abrirEditar = (pedido) => {
    setForm({
      ...EMPTY_PEDIDO_FORM(),
      ...pedido,
      productosSolicitados: [...(pedido.productosSolicitados || [])],
      alistamientoItems: [...(pedido.alistamientoItems || [])]
    });
    setErrorValidacion('');
    setMostrarModal(true);
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    setErrorValidacion('');
  };

  const agregarProducto = () => {
    setForm(prev => ({
      ...prev,
      productosSolicitados: [
        ...prev.productosSolicitados,
        { id: Date.now(), producto: '', cantidad: 1, unidad: 'unidad' }
      ]
    }));
  };

  const actualizarProducto = (id, field, value) => {
    setForm(prev => ({
      ...prev,
      productosSolicitados: prev.productosSolicitados.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const eliminarProducto = (id) => {
    setForm(prev => ({
      ...prev,
      productosSolicitados: prev.productosSolicitados.filter(item => item.id !== id)
    }));
  };

  const handleImportarCsv = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const parsed = parsePedidoCsv(String(evt.target?.result || ''));
      if (parsed.length > 0) {
        setForm(prev => ({
          ...prev,
          productosSolicitados: [...prev.productosSolicitados, ...parsed]
        }));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const agregarAlistamiento = () => {
    setForm(prev => ({
      ...prev,
      alistamientoItems: [
        ...prev.alistamientoItems,
        { id: Date.now(), producto: '', lote: '', cantidad: 0 }
      ]
    }));
  };

  const actualizarAlistamiento = (id, field, value) => {
    setForm(prev => ({
      ...prev,
      alistamientoItems: prev.alistamientoItems.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const eliminarAlistamiento = (id) => {
    setForm(prev => ({
      ...prev,
      alistamientoItems: prev.alistamientoItems.filter(item => item.id !== id)
    }));
  };

  const handleEvidenciaChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm(prev => ({ ...prev, evidenciaNombre: file.name }));
  };

  const idxEtapaActual = PEDIDO_ETAPAS.findIndex(e => e.id === form.etapaActual);
  const siguienteEtapa = idxEtapaActual >= 0 && idxEtapaActual < PEDIDO_ETAPAS.length - 1
    ? PEDIDO_ETAPAS[idxEtapaActual + 1]
    : null;

  const avanzarEtapa = () => {
    if (!siguienteEtapa) return;
    setForm(prev => ({ ...prev, etapaActual: siguienteEtapa.id }));
  };

  const handleGuardar = (e) => {
    e.preventDefault();
    if (!form.cliente.trim()) {
      setErrorValidacion('El cliente es obligatorio');
      return;
    }
    onSavePedido({
      ...form,
      cliente: form.cliente.trim()
    });
    cerrarModal();
  };

  const pedidosFiltrados = etapaFiltro === 'Todas'
    ? pedidos
    : pedidos.filter(p => p.etapaActual === etapaFiltro);

  const getEtapaBadge = (etapaId) => {
    const found = PEDIDO_ETAPAS.find(e => e.id === etapaId);
    return found ? found.badgeClass : 'bg-secondary';
  };

  return (
    <div className="fade-in-view">
      {/* Cabecera */}
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
        <div>
          <span className="text-uppercase text-muted fw-bold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.08em' }}>
            FLUJO DE PEDIDOS
          </span>
          <h2 className="h4 font-heading fw-bold mb-1">Pedidos y despachos</h2>
          <p className="text-muted small mb-0">
            Sigue cada pedido desde la solicitud del cliente hasta la entrega: pedido, validación, alistamiento, verificación, despacho y entrega.
          </p>
        </div>
        {canWrite && (
          <button className="btn btn-primary btn-sm px-3 py-2 fw-semibold" onClick={abrirNuevo}>
            <i className="bi bi-plus-lg me-1"></i> Nuevo pedido
          </button>
        )}
      </div>

      {/* Tarjetas de las 6 etapas */}
      <div className="row g-3 mb-4">
        {PEDIDO_ETAPAS.map(etapa => {
          const count = pedidos.filter(p => p.etapaActual === etapa.id).length;
          const isSelected = etapaFiltro === etapa.id;
          return (
            <div key={etapa.id} className="col-12 col-md-6 col-xl-4">
              <button
                type="button"
                onClick={() => setEtapaFiltro(prev => prev === etapa.id ? 'Todas' : etapa.id)}
                className={`OCA-card w-100 text-start p-3 border ${isSelected ? 'border-primary shadow' : ''}`}
                style={{ cursor: 'pointer' }}
              >
                <div className="d-flex align-items-start justify-content-between gap-2">
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className={`badge rounded-circle d-inline-flex align-items-center justify-content-center ${isSelected ? 'bg-primary text-white' : 'bg-secondary-subtle text-dark'}`}
                      style={{ width: '26px', height: '26px', padding: 0 }}
                    >
                      {etapa.num}
                    </span>
                    <div>
                      <div className="fw-bold font-heading text-body" style={{ fontSize: '14px' }}>{etapa.title}</div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>{etapa.desc}</div>
                    </div>
                  </div>
                  {count > 0 && (
                    <span className="badge bg-info-subtle text-primary">{count}</span>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Contador y Tabla de Pedidos */}
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="text-muted small fw-semibold">
          {pedidosFiltrados.length} pedido{pedidosFiltrados.length === 1 ? '' : 's'}
          {etapaFiltro !== 'Todas' && (
            <button
              type="button"
              className="btn btn-link btn-sm py-0 ms-2 text-decoration-none"
              onClick={() => setEtapaFiltro('Todas')}
            >
              Ver todos
            </button>
          )}
        </span>
      </div>

      <div className="OCA-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead>
              <tr>
                <th className="ps-3">CLIENTE</th>
                <th>FECHA SOLICITADA</th>
                <th>PRODUCTOS</th>
                <th>ETAPA</th>
                <th>ENTREGA</th>
                <th className="text-end pe-3">ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {pedidosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No hay pedidos registrados en esta etapa.
                  </td>
                </tr>
              ) : (
                pedidosFiltrados.map(p => (
                  <tr key={p.id}>
                    <td className="ps-3 fw-semibold">{p.cliente}</td>
                    <td>{formatDateDisplay(p.fechaSolicitada)}</td>
                    <td>{(p.productosSolicitados || []).length} ítem(s)</td>
                    <td>
                      <span className={`badge ${getEtapaBadge(p.etapaActual)}`}>
                        {p.etapaActual}
                      </span>
                    </td>
                    <td>
                      {p.clienteConfirmaRecibido ? (
                        <span className="text-success fw-semibold">
                          <i className="bi bi-check2 me-1"></i>Recibido
                        </span>
                      ) : (
                        <span className="text-muted">Pendiente</span>
                      )}
                    </td>
                    <td className="text-end pe-3">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary border-0 me-1"
                        onClick={() => abrirEditar(p)}
                        title={canWrite ? 'Editar pedido' : 'Ver detalle del pedido'}
                      >
                        <i className={`bi ${canWrite ? 'bi-pencil' : 'bi-eye'}`}></i>
                      </button>
                      {canWrite && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger border-0"
                          onClick={() => onDeletePedido(p.id)}
                          title="Eliminar pedido"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nuevo / Editar Pedido */}
      {mostrarModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)' }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
              <div className="modal-header border-bottom">
                <h5 className="modal-title font-heading fw-bold">
                  {form.id ? `Editar pedido — ${form.cliente}` : 'Nuevo pedido'}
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

                  {/* Sección 1: Pedido del cliente */}
                  <div className="border rounded-3 p-3 mb-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <span className="badge bg-primary rounded-circle" style={{ width: '24px', height: '24px', padding: '5px 0' }}>1</span>
                      <div>
                        <div className="fw-bold small">Pedido del cliente</div>
                        <div className="text-muted" style={{ fontSize: '11.5px' }}>Registro de productos, cantidades y fecha solicitada.</div>
                      </div>
                    </div>
                    <div className="row g-2 mb-3">
                      <div className="col-12 col-md-7">
                        <label className="form-label small fw-semibold mb-1">Cliente</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Nombre del cliente"
                          value={form.cliente}
                          disabled={!canWrite}
                          onChange={(e) => {
                            setForm(prev => ({ ...prev, cliente: e.target.value }));
                            if (errorValidacion) setErrorValidacion('');
                          }}
                        />
                      </div>
                      <div className="col-12 col-md-5">
                        <label className="form-label small fw-semibold mb-1">Fecha solicitada</label>
                        <input
                          type="date"
                          className="form-control form-control-sm"
                          value={form.fechaSolicitada}
                          disabled={!canWrite}
                          onChange={(e) => setForm(prev => ({ ...prev, fechaSolicitada: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                      <span className="small fw-semibold">Productos solicitados</span>
                      {canWrite && (
                        <div className="d-flex gap-2">
                          <label className="btn btn-outline-secondary btn-sm py-0 px-2 mb-0" style={{ fontSize: '12px', cursor: 'pointer' }}>
                            <i className="bi bi-file-earmark-spreadsheet me-1"></i>Importar CSV
                            <input type="file" accept=".csv,.txt" hidden onChange={handleImportarCsv} />
                          </label>
                          <button type="button" className="btn btn-outline-primary btn-sm py-0 px-2" style={{ fontSize: '12px' }} onClick={agregarProducto}>
                            + Agregar
                          </button>
                        </div>
                      )}
                    </div>

                    {form.productosSolicitados.length === 0 ? (
                      <div className="text-muted small">Sin ítems.</div>
                    ) : (
                      <div className="d-flex flex-column gap-2">
                        {form.productosSolicitados.map(item => (
                          <div key={item.id} className="row g-2 align-items-center">
                            <div className="col-6">
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Producto"
                                value={item.producto}
                                disabled={!canWrite}
                                onChange={(e) => actualizarProducto(item.id, 'producto', e.target.value)}
                              />
                            </div>
                            <div className="col-3">
                              <input
                                type="number"
                                min="0"
                                className="form-control form-control-sm"
                                placeholder="Cant."
                                value={item.cantidad}
                                disabled={!canWrite}
                                onChange={(e) => actualizarProducto(item.id, 'cantidad', Number(e.target.value))}
                              />
                            </div>
                            <div className="col-2">
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Unidad"
                                value={item.unidad}
                                disabled={!canWrite}
                                onChange={(e) => actualizarProducto(item.id, 'unidad', e.target.value)}
                              />
                            </div>
                            {canWrite && (
                              <div className="col-1 text-end">
                                <button type="button" className="btn btn-sm btn-outline-danger border-0" onClick={() => eliminarProducto(item.id)}>
                                  <i className="bi bi-trash"></i>
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sección 2: Validación de inventario */}
                  <div className="border rounded-3 p-3 mb-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <span className="badge bg-info text-dark rounded-circle" style={{ width: '24px', height: '24px', padding: '5px 0' }}>2</span>
                      <div>
                        <div className="fw-bold small">Validación de inventario</div>
                        <div className="text-muted" style={{ fontSize: '11.5px' }}>Verificación de existencias, lotes y vencimientos.</div>
                      </div>
                    </div>
                    <div className="form-check form-switch mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="switchInvValidado"
                        checked={form.inventarioValidado}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, inventarioValidado: e.target.checked }))}
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="switchInvValidado">
                        Inventario validado
                      </label>
                    </div>
                    <label className="form-label small text-muted mb-1">Observaciones de validación</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows="2"
                      value={form.observacionesValidacion}
                      disabled={!canWrite}
                      onChange={(e) => setForm(prev => ({ ...prev, observacionesValidacion: e.target.value }))}
                    />
                  </div>

                  {/* Sección 3: Alistamiento */}
                  <div className="border rounded-3 p-3 mb-3">
                    <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-primary rounded-circle" style={{ width: '24px', height: '24px', padding: '5px 0' }}>3</span>
                        <div>
                          <div className="fw-bold small">Alistamiento</div>
                          <div className="text-muted" style={{ fontSize: '11.5px' }}>Selección de productos y cantidades por lote.</div>
                        </div>
                      </div>
                      {canWrite && (
                        <button type="button" className="btn btn-outline-primary btn-sm py-0 px-2" style={{ fontSize: '12px' }} onClick={agregarAlistamiento}>
                          + Agregar
                        </button>
                      )}
                    </div>
                    <div className="small fw-semibold mb-2">Selección por lote</div>
                    {form.alistamientoItems.length === 0 ? (
                      <div className="text-muted small">Sin ítems.</div>
                    ) : (
                      <div className="d-flex flex-column gap-2">
                        {form.alistamientoItems.map(item => (
                          <div key={item.id} className="row g-2 align-items-center">
                            <div className="col-5">
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Producto"
                                value={item.producto}
                                disabled={!canWrite}
                                onChange={(e) => actualizarAlistamiento(item.id, 'producto', e.target.value)}
                              />
                            </div>
                            <div className="col-4">
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Lote"
                                value={item.lote}
                                disabled={!canWrite}
                                onChange={(e) => actualizarAlistamiento(item.id, 'lote', e.target.value)}
                              />
                            </div>
                            <div className="col-2">
                              <input
                                type="number"
                                min="0"
                                className="form-control form-control-sm"
                                value={item.cantidad}
                                disabled={!canWrite}
                                onChange={(e) => actualizarAlistamiento(item.id, 'cantidad', Number(e.target.value))}
                              />
                            </div>
                            {canWrite && (
                              <div className="col-1 text-end">
                                <button type="button" className="btn btn-sm btn-outline-danger border-0" onClick={() => eliminarAlistamiento(item.id)}>
                                  <i className="bi bi-trash"></i>
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sección 4: Verificación */}
                  <div className="border rounded-3 p-3 mb-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <span className="badge bg-warning text-dark rounded-circle" style={{ width: '24px', height: '24px', padding: '5px 0' }}>4</span>
                      <div>
                        <div className="fw-bold small">Verificación</div>
                        <div className="text-muted" style={{ fontSize: '11.5px' }}>Control de cantidades, empaque, lote y condiciones de despacho.</div>
                      </div>
                    </div>
                    <div className="row g-2 mb-2">
                      {[
                        { key: 'cantidadesCorrectas', label: 'Cantidades correctas' },
                        { key: 'empaqueCorrecto', label: 'Empaque correcto' },
                        { key: 'loteCorrecto', label: 'Lote correcto' },
                        { key: 'condicionesDespacho', label: 'Condiciones de despacho' }
                      ].map(chk => (
                        <div key={chk.key} className="col-12 col-sm-6">
                          <div className="form-check form-switch">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`switch-${chk.key}`}
                              checked={!!form[chk.key]}
                              disabled={!canWrite}
                              onChange={(e) => setForm(prev => ({ ...prev, [chk.key]: e.target.checked }))}
                            />
                            <label className="form-check-label small" htmlFor={`switch-${chk.key}`}>
                              {chk.label}
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                    <label className="form-label small text-muted mb-1">Observaciones de verificación</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows="2"
                      value={form.observacionesVerificacion}
                      disabled={!canWrite}
                      onChange={(e) => setForm(prev => ({ ...prev, observacionesVerificacion: e.target.value }))}
                    />
                  </div>

                  {/* Sección 5: Despacho */}
                  <div className="border rounded-3 p-3 mb-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <span className="badge bg-danger rounded-circle" style={{ width: '24px', height: '24px', padding: '5px 0' }}>5</span>
                      <div>
                        <div className="fw-bold small">Despacho</div>
                        <div className="text-muted" style={{ fontSize: '11.5px' }}>Asignación del vehículo, conductor y responsable.</div>
                      </div>
                    </div>
                    <div className="row g-2">
                      <div className="col-12 col-md-4">
                        <label className="form-label small fw-semibold mb-1">Vehículo</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Placa / vehículo"
                          value={form.vehiculo}
                          disabled={!canWrite}
                          onChange={(e) => setForm(prev => ({ ...prev, vehiculo: e.target.value }))}
                        />
                      </div>
                      <div className="col-12 col-md-4">
                        <label className="form-label small fw-semibold mb-1">Conductor</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={form.conductor}
                          disabled={!canWrite}
                          onChange={(e) => setForm(prev => ({ ...prev, conductor: e.target.value }))}
                        />
                      </div>
                      <div className="col-12 col-md-4">
                        <label className="form-label small fw-semibold mb-1">Responsable</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={form.responsable}
                          disabled={!canWrite}
                          onChange={(e) => setForm(prev => ({ ...prev, responsable: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sección 6: Entrega */}
                  <div className="border rounded-3 p-3 mb-3">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <span className="badge bg-success rounded-circle" style={{ width: '24px', height: '24px', padding: '5px 0' }}>6</span>
                      <div>
                        <div className="fw-bold small">Entrega</div>
                        <div className="text-muted" style={{ fontSize: '11.5px' }}>Confirmación del cliente, fecha, hora y evidencia de recibido.</div>
                      </div>
                    </div>
                    <div className="form-check form-switch mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="switchClienteRecibido"
                        checked={form.clienteConfirmaRecibido}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, clienteConfirmaRecibido: e.target.checked }))}
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="switchClienteRecibido">
                        Cliente confirma recibido
                      </label>
                    </div>
                    <div className="row g-2 mb-2">
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">Fecha de entrega</label>
                        <input
                          type="date"
                          className="form-control form-control-sm"
                          value={form.fechaEntrega}
                          disabled={!canWrite}
                          onChange={(e) => setForm(prev => ({ ...prev, fechaEntrega: e.target.value }))}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">Hora de entrega</label>
                        <input
                          type="time"
                          className="form-control form-control-sm"
                          value={form.horaEntrega}
                          disabled={!canWrite}
                          onChange={(e) => setForm(prev => ({ ...prev, horaEntrega: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="mb-2">
                      <label className="form-label small fw-semibold d-block mb-1">Evidencia de recibido</label>
                      {canWrite ? (
                        <label className="btn btn-outline-secondary btn-sm">
                          <i className="bi bi-upload me-1"></i> Subir
                          <input type="file" hidden onChange={handleEvidenciaChange} />
                        </label>
                      ) : null}
                      {form.evidenciaNombre && (
                        <span className="ms-2 small text-success">
                          <i className="bi bi-paperclip me-1"></i>{form.evidenciaNombre}
                        </span>
                      )}
                    </div>
                    <label className="form-label small text-muted mb-1">Observaciones de entrega</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows="2"
                      value={form.observacionesEntrega}
                      disabled={!canWrite}
                      onChange={(e) => setForm(prev => ({ ...prev, observacionesEntrega: e.target.value }))}
                    />
                  </div>

                  {/* Etapa actual y Notas generales */}
                  <div className="row g-2">
                    <div className="col-12 col-md-5">
                      <label className="form-label small fw-semibold mb-1">Etapa actual</label>
                      <select
                        className="form-select form-select-sm"
                        value={form.etapaActual}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, etapaActual: e.target.value }))}
                      >
                        {PEDIDO_ETAPAS.map(e => (
                          <option key={e.id} value={e.id}>{e.title}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-12 col-md-7">
                      <label className="form-label small fw-semibold mb-1">Notas generales</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={form.notasGenerales}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, notasGenerales: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top d-flex flex-wrap justify-content-between gap-2">
                  <div>
                    {canWrite && siguienteEtapa && (
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        onClick={avanzarEtapa}
                      >
                        Avanzar a {siguienteEtapa.title}
                      </button>
                    )}
                  </div>
                  <div className="d-flex gap-2">
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={cerrarModal}>
                      {canWrite ? 'Cancelar' : 'Cerrar'}
                    </button>
                    {canWrite && (
                      <button type="submit" className="btn btn-primary btn-sm px-3">
                        {form.id ? 'Guardar cambios' : 'Crear pedido'}
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
