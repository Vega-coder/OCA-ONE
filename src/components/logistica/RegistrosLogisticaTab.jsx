import React, { useState } from 'react';
import {
  REGISTRO_TIPOS,
  REGISTRO_ESTADOS,
  EMPTY_REGISTRO_FORM,
  formatDateDisplay
} from './logisticaConstants';

export default function RegistrosLogisticaTab({ registros, onSaveRegistro, onDeleteRegistro, canWrite }) {
  const [mostrarModal, setMostrarModal] = useState(false);
  const [form, setForm] = useState(EMPTY_REGISTRO_FORM);
  const [errorValidacion, setErrorValidacion] = useState('');

  const mesActual = new Date().toISOString().slice(0, 7);
  const movimientosMes = registros.filter(r => String(r.fecha || '').startsWith(mesActual)).length;
  const enTransito = registros.filter(r => r.estado === 'En tránsito' || r.estado === 'Programado').length;
  const entregados = registros.filter(r => r.estado === 'Entregado').length;

  const abrirNuevo = () => {
    setForm(EMPTY_REGISTRO_FORM());
    setErrorValidacion('');
    setMostrarModal(true);
  };

  const abrirEditar = (reg) => {
    setForm({ ...EMPTY_REGISTRO_FORM(), ...reg });
    setErrorValidacion('');
    setMostrarModal(true);
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    setErrorValidacion('');
  };

  const handleGuardar = (e) => {
    e.preventDefault();
    if (!form.producto.trim()) {
      setErrorValidacion('El producto es obligatorio.');
      return;
    }
    onSaveRegistro({
      ...form,
      producto: form.producto.trim()
    });
    cerrarModal();
  };

  const getTipoBadge = (tipo) => {
    if (tipo === 'Despacho') return 'bg-info text-dark';
    if (tipo === 'Traslado') return 'bg-warning text-dark';
    return 'bg-primary';
  };

  const getEstadoBadge = (estado) => {
    if (estado === 'Entregado') return 'bg-success';
    if (estado === 'En tránsito') return 'bg-warning text-dark';
    return 'bg-secondary';
  };

  return (
    <div className="fade-in-view">
      {/* Cabecera */}
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
        <div>
          <span className="text-uppercase text-muted fw-bold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.08em' }}>
            CADENA Y MOVIMIENTOS
          </span>
          <h2 className="h4 font-heading fw-bold mb-1">Logística</h2>
          <p className="text-muted small mb-0">
            Registra despachos, traslados y recepciones. Consulta el estado de cada movimiento y las entregas del período.
          </p>
        </div>
        {canWrite && (
          <button className="btn btn-primary btn-sm px-3 py-2 fw-semibold" onClick={abrirNuevo}>
            <i className="bi bi-plus-lg me-1"></i> Nuevo registro
          </button>
        )}
      </div>

      {/* Tarjetas KPI */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="OCA-card p-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="small text-muted fw-semibold">Movimientos del mes</span>
              <span className="badge bg-info-subtle text-primary">M</span>
            </div>
            <div className="fs-2 fw-bold font-heading">{movimientosMes}</div>
            <small className="text-muted text-uppercase" style={{ fontSize: '11px' }}>
              DESPACHOS {registros.filter(r => r.tipo === 'Despacho').length}
            </small>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="OCA-card p-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="small text-muted fw-semibold">En tránsito</span>
              <span className="badge bg-info-subtle text-primary">E</span>
            </div>
            <div className="fs-2 fw-bold font-heading">{enTransito}</div>
            <small className="text-muted text-uppercase" style={{ fontSize: '11px' }}>
              ACTIVOS {enTransito}
            </small>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="OCA-card p-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="small text-muted fw-semibold">Entregados</span>
              <span className="badge bg-info-subtle text-primary">E</span>
            </div>
            <div className="fs-2 fw-bold font-heading">{entregados}</div>
            <small className="text-muted text-uppercase" style={{ fontSize: '11px' }}>
              TOTAL {entregados}
            </small>
          </div>
        </div>
      </div>

      {/* Tabla de Registros */}
      <h6 className="font-heading fw-bold mb-2">Registros</h6>
      <div className="OCA-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead>
              <tr>
                <th className="ps-3">FECHA</th>
                <th>TIPO</th>
                <th>PRODUCTO</th>
                <th>LOTE</th>
                <th>CANTIDAD</th>
                <th>ORIGEN</th>
                <th>DESTINO</th>
                <th>TRANSPORTADOR</th>
                <th>ESTADO</th>
                <th className="text-end pe-3">ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {registros.length === 0 ? (
                <tr>
                  <td colSpan="10" className="text-center text-muted py-4">
                    No hay movimientos logísticos registrados.
                  </td>
                </tr>
              ) : (
                registros.map(r => (
                  <tr key={r.id}>
                    <td className="ps-3">{formatDateDisplay(r.fecha)}</td>
                    <td>
                      <span className={`badge ${getTipoBadge(r.tipo)}`}>{r.tipo}</span>
                    </td>
                    <td className="fw-semibold">{r.producto}</td>
                    <td>{r.lote || '-'}</td>
                    <td>{r.cantidad} {r.unidad ? r.unidad : ''}</td>
                    <td>{r.origen || '-'}</td>
                    <td>{r.destino || '-'}</td>
                    <td>{r.transportador || '-'}</td>
                    <td>
                      <span className={`badge ${getEstadoBadge(r.estado)}`}>{r.estado}</span>
                    </td>
                    <td className="text-end pe-3">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary border-0 me-1"
                        onClick={() => abrirEditar(r)}
                        title={canWrite ? 'Editar registro' : 'Ver registro'}
                      >
                        <i className={`bi ${canWrite ? 'bi-pencil' : 'bi-eye'}`}></i>
                      </button>
                      {canWrite && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger border-0"
                          onClick={() => onDeleteRegistro(r.id)}
                          title="Eliminar registro"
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

      {/* Modal Nuevo / Editar Registro */}
      {mostrarModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
              <div className="modal-header border-bottom">
                <h5 className="modal-title font-heading fw-bold">
                  {form.id ? 'Editar registro logístico' : 'Nuevo registro logístico'}
                </h5>
                <button type="button" className="btn-close" onClick={cerrarModal}></button>
              </div>
              <form onSubmit={handleGuardar}>
                <div className="modal-body p-4">
                  {errorValidacion && (
                    <div className="alert alert-danger py-2 px-3 small mb-3">
                      <i className="bi bi-exclamation-circle me-1"></i> {errorValidacion}
                    </div>
                  )}
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Tipo</label>
                      <select
                        className="form-select form-select-sm"
                        value={form.tipo}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, tipo: e.target.value }))}
                      >
                        {REGISTRO_TIPOS.map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Producto</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={form.producto}
                        disabled={!canWrite}
                        onChange={(e) => {
                          setForm(prev => ({ ...prev, producto: e.target.value }));
                          if (errorValidacion) setErrorValidacion('');
                        }}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Lote</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={form.lote}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, lote: e.target.value }))}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Cantidad</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control form-control-sm"
                        value={form.cantidad}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, cantidad: Number(e.target.value) }))}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Unidad</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={form.unidad}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, unidad: e.target.value }))}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Fecha</label>
                      <input
                        type="date"
                        className="form-control form-control-sm"
                        value={form.fecha}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, fecha: e.target.value }))}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Origen</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={form.origen}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, origen: e.target.value }))}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Destino</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={form.destino}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, destino: e.target.value }))}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Transportador</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={form.transportador}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, transportador: e.target.value }))}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">Estado</label>
                      <select
                        className="form-select form-select-sm"
                        value={form.estado}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, estado: e.target.value }))}
                      >
                        {REGISTRO_ESTADOS.map(est => (
                          <option key={est} value={est}>{est}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold mb-1">Observaciones</label>
                      <textarea
                        className="form-control form-control-sm"
                        rows="2"
                        value={form.observaciones}
                        disabled={!canWrite}
                        onChange={(e) => setForm(prev => ({ ...prev, observaciones: e.target.value }))}
                      />
                    </div>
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
