import { create } from 'zustand'

export const useRobotStore = create((set) => ({
    // 1. Fijamos los Grados de Libertad iniciales a 6 (el total de tu brazo físico)
    dof: 6,
    showFrames: true, // Interruptor para mostrar/ocultar marcos de referencia DH

    // --- VARIABLES DEL GRIPPER ---
    gripperAperture: 0.05,
    setGripperAperture: (aperture) => set({ gripperAperture: aperture }),
    // ------------------------------------

    // 2. Agregamos theta inicial en 90° (Home de los servos) y sus límites físicos (0° a 180°)
    // Mantenemos tus parámetros estructurales d, a, y alpha intactos
    dhParameters: [
        { id: 1, theta: 90, minTheta: 0, maxTheta: 180, d: 2, a: 0, alpha: 90 },
        { id: 2, theta: 90, minTheta: 0, maxTheta: 180, d: 0, a: 3, alpha: 0 },
        { id: 3, theta: 90, minTheta: 0, maxTheta: 180, d: 0, a: 2, alpha: 0 },
        { id: 4, theta: 90, minTheta: 0, maxTheta: 180, d: 1, a: 0, alpha: -90 },
        { id: 5, theta: 90, minTheta: 0, maxTheta: 180, d: 1, a: 0, alpha: 90 },
        { id: 6, theta: 63, minTheta: 63, maxTheta: 114, d: 0.5, a: 0, alpha: 0 },
    ],

    // Dejamos esta función por compatibilidad, pero ahora limitamos el rango estrictamente a 6 GDL
    setDof: (newDof) => set({ dof: 6 }),

    toggleFrames: () => set((state) => ({ showFrames: !state.showFrames })),

    // Función para actualizar un parámetro específico de una junta específica
    updateParam: (id, paramName, value) => set((state) => ({
        dhParameters: state.dhParameters.map((param) =>
            param.id === id ? { ...param, [paramName]: parseFloat(value) || 0 } : param
        )
    }))
}))