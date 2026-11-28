// src/context/InventoryContext.jsx
// Estado del inventario (HU-2). Las páginas no llaman a los servicios
// directamente: usan las acciones de este contexto.

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import * as inventoryService from '../services/inventoryService.js'

const InventoryContext = createContext(null)

// cargarListado = false en la app pública: el visitante solo ve fichas
// públicas y no puede leer el inventario completo (API del encargado)
export function InventoryProvider({ children, cargarListado = true }) {
  const [equipos, setEquipos] = useState([])
  const [unidades, setUnidades] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      const [listaEquipos, listaUnidades] = await Promise.all([
        inventoryService.listEquipos(),
        inventoryService.listUnidades()
      ])
      setEquipos(listaEquipos)
      setUnidades(listaUnidades)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (cargarListado) refresh()
    else setLoading(false)
  }, [refresh, cargarListado])

  // Ejecuta una escritura y vuelve a leer el listado
  const withRefresh = useCallback((fn) => async (...args) => {
    const result = await fn(...args)
    await refresh()
    return result
  }, [refresh])

  const value = useMemo(() => {
    const totales = equipos.reduce((acc, e) => {
      Object.keys(acc).forEach((k) => { acc[k] += e.resumen[k] })
      return acc
    }, { total: 0, disponible: 0, prestada: 0, mantenimiento: 0, baja: 0 })

    return {
      equipos,
      unidades,
      loading,
      error,
      totales,
      refresh,
      getEquipo: inventoryService.getEquipo,
      getFichaPublica: inventoryService.getFichaPublica,
      findUnidadByCodigo: inventoryService.findUnidadByCodigo,
      suggestCodigo: (equipoId, nombre) => inventoryService.suggestCodigo(unidades, equipoId, nombre),
      // El almacén y el encargado de cada cambio los toma el servidor de la sesión
      createEquipo: withRefresh(inventoryService.createEquipo),
      updateEquipo: withRefresh(inventoryService.updateEquipo),
      deleteEquipo: withRefresh(inventoryService.deleteEquipo),
      updateCondiciones: withRefresh(inventoryService.updateCondiciones),
      createUnidad: withRefresh(inventoryService.createUnidad),
      updateUnidad: withRefresh(inventoryService.updateUnidad),
      changeEstadoUnidad: withRefresh(inventoryService.changeEstadoUnidad)
    }
  }, [equipos, unidades, loading, error, refresh, withRefresh])

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>
}

export function useInventory() {
  const context = useContext(InventoryContext)
  if (!context) throw new Error('useInventory debe usarse dentro de <InventoryProvider>')
  return context
}

// Para componentes que también se muestran fuera del panel (p. ej. la cabecera)
export function useInventoryOptional() {
  return useContext(InventoryContext)
}
