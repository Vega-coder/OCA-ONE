import React, { useState, useEffect } from 'react';
import { canUserWriteInModule } from '../lib/permissions';
import {
  INITIAL_PEDIDOS,
  INITIAL_REGISTROS,
  INITIAL_INSUMOS,
  loadFromStorage
} from './logistica/logisticaConstants';
import PedidosFlowTab from './logistica/PedidosFlowTab';
import RegistrosLogisticaTab from './logistica/RegistrosLogisticaTab';
import InsumosTab from './logistica/InsumosTab';

const TABS = [
  { id: 'flujo-pedidos', label: 'Flujo de pedidos' },
  { id: 'registros-logisticos', label: 'Registros logísticos' },
  { id: 'insumos', label: 'Insumos' }
];

export default function LogisticaDespachos({ tenantId = 'tenant-opt-01', userRole = 'super-admin', tabInicial = 'flujo-pedidos' }) {
  const [activeTab, setActiveTab] = useState(tabInicial);
  const canWrite = canUserWriteInModule(userRole, 'logistica-modulo');

  const pedidosKey = `OCA-logistica-pedidos-v1-${tenantId}`;
  const registrosKey = `OCA-logistica-registros-v1-${tenantId}`;
  const insumosKey = `OCA-logistica-insumos-v1-${tenantId}`;
  const movsInsumosKey = `OCA-logistica-insumos-movs-v1-${tenantId}`;

  const [pedidos, setPedidos] = useState(() => loadFromStorage(pedidosKey, INITIAL_PEDIDOS));
  const [registros, setRegistros] = useState(() => loadFromStorage(registrosKey, INITIAL_REGISTROS));
  const [insumos, setInsumos] = useState(() => loadFromStorage(insumosKey, INITIAL_INSUMOS));
  const [movsInsumos, setMovsInsumos] = useState(() => loadFromStorage(movsInsumosKey, []));

  useEffect(() => {
    setPedidos(loadFromStorage(pedidosKey, INITIAL_PEDIDOS));
    setRegistros(loadFromStorage(registrosKey, INITIAL_REGISTROS));
    setInsumos(loadFromStorage(insumosKey, INITIAL_INSUMOS));
    setMovsInsumos(loadFromStorage(movsInsumosKey, []));
  }, [pedidosKey, registrosKey, insumosKey, movsInsumosKey]);

  useEffect(() => {
    localStorage.setItem(pedidosKey, JSON.stringify(pedidos));
  }, [pedidosKey, pedidos]);

  useEffect(() => {
    localStorage.setItem(registrosKey, JSON.stringify(registros));
  }, [registrosKey, registros]);

  useEffect(() => {
    localStorage.setItem(insumosKey, JSON.stringify(insumos));
  }, [insumosKey, insumos]);

  useEffect(() => {
    localStorage.setItem(movsInsumosKey, JSON.stringify(movsInsumos));
  }, [movsInsumosKey, movsInsumos]);

  const handleAjustarExistencias = (insumoId, tipo, cantidad, motivo) => {
    const targetItem = insumos.find(item => item.id === insumoId);
    if (!targetItem) return;

    const actual = Number(targetItem.existencias) || 0;
    const nuevaExistencia = tipo === 'entrada' ? actual + cantidad : Math.max(0, actual - cantidad);

    setInsumos(prev =>
      prev.map(item => (item.id === insumoId ? { ...item, existencias: nuevaExistencia } : item))
    );

    const nuevoMov = {
      id: Date.now(),
      fecha: new Date().toISOString(),
      insumoId,
      insumoNombre: targetItem.nombre,
      unidad: targetItem.unidad,
      tipo,
      cantidad,
      existenciaResultante: nuevaExistencia,
      motivo: motivo || (tipo === 'entrada' ? 'Ingreso a almacén' : 'Consumo / Descuento')
    };
    setMovsInsumos(prev => [nuevoMov, ...prev].slice(0, 50));
  };

  const upsertItem = (setter, item) => {
    setter(prev => {
      if (item.id) {
        return prev.map(existing => (existing.id === item.id ? item : existing));
      }
      return [{ ...item, id: Date.now() }, ...prev];
    });
  };

  const removeItem = (setter, id) => {
    setter(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="fade-in-view">
      {/* Banner superior con navegación por pestañas */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div className="d-inline-flex flex-wrap gap-1 p-1 rounded-pill border bg-body-tertiary shadow-sm">
          {TABS.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`btn btn-sm rounded-pill px-3 py-1.5 fw-semibold border-0 ${isActive ? 'bg-body text-body shadow-sm' : 'text-muted bg-transparent'}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {!canWrite && (
          <span className="badge bg-info-subtle text-primary">
            <i className="bi bi-eye me-1"></i> Modo Consulta (Solo lectura)
          </span>
        )}
      </div>

      {activeTab === 'flujo-pedidos' && (
        <PedidosFlowTab
          pedidos={pedidos}
          onSavePedido={(item) => upsertItem(setPedidos, item)}
          onDeletePedido={(id) => removeItem(setPedidos, id)}
          canWrite={canWrite}
        />
      )}

      {activeTab === 'registros-logisticos' && (
        <RegistrosLogisticaTab
          registros={registros}
          onSaveRegistro={(item) => upsertItem(setRegistros, item)}
          onDeleteRegistro={(id) => removeItem(setRegistros, id)}
          canWrite={canWrite}
        />
      )}

      {activeTab === 'insumos' && (
        <InsumosTab
          insumos={insumos}
          onSaveInsumo={(item) => upsertItem(setInsumos, item)}
          onDeleteInsumo={(id) => removeItem(setInsumos, id)}
          onAjustarExistencias={handleAjustarExistencias}
          canWrite={canWrite}
        />
      )}
    </div>
  );
}
