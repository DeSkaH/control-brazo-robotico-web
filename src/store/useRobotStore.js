import { create } from 'zustand'

export const useRobotStore = create((set) => ({
    dof: 3, // Grados de libertad iniciales (rango 2 a 6)
    showFrames: true, // Interruptor para mostrar/ocultar marcos de referencia DH

    // --- NUEVAS VARIABLES DEL GRIPPER ---
    gripperAperture: 0.05, // Apertura inicial en metros/unidades virtuales
    setGripperAperture: (aperture) => set({ gripperAperture: aperture }),
    // ------------------------------------

    // Tabla de parámetros DH iniciales para cada junta potencial (hasta 6)
    // Cada fila representa: theta (deg), d, a, alpha (deg)
    dhParameters: [
        { id: 1, theta: 0, d: 2, a: 0, alpha: 90 },
        { id: 2, theta: 0, d: 0, a: 3, alpha: 0 },
        { id: 3, theta: 0, d: 0, a: 2, alpha: 0 },
        { id: 4, theta: 0, d: 1, a: 0, alpha: -90 },
        { id: 5, theta: 0, d: 1, a: 0, alpha: 90 },
        { id: 6, theta: 0, d: 0.5, a: 0, alpha: 0 },
    ],

    setDof: (newDof) => set({ dof: Math.max(2, Math.min(6, newDof)) }),

    toggleFrames: () => set((state) => ({ showFrames: !state.showFrames })),

    // Función para actualizar un parámetro específico de una junta específica
    updateParam: (id, paramName, value) => set((state) => ({
        dhParameters: state.dhParameters.map((param) =>
            param.id === id ? { ...param, [paramName]: parseFloat(value) || 0 } : param
        )
    }))
}))