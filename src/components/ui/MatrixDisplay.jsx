import React, { useMemo } from 'react'
import { useRobotStore } from '../../store/useRobotStore'
import { computeForwardKinematics, DHParameter, degToRad } from '../../math/kinematics'

export default function MatrixDisplay() {
    const { dhParameters, dof } = useRobotStore()

    // Ejecución del motor matemático para obtener todas las transformaciones
    const { matrices = [], localMatrices = [] } = useMemo(() => {
        const activeParams = dhParameters.slice(0, dof)
        if (activeParams.length === 0) return { matrices: [], localMatrices: [] }

        const paramsForMath = activeParams.map(
            (p) => new DHParameter(0, p.d, p.a, degToRad(p.alpha))
        )

        const jointAngles = activeParams.map((p, index) => {
            let angle = p.theta;
            if (index === 2) angle = -angle;
            if (index === 3) angle = angle + 180;
            if (index === 4) angle = angle + 180;
            return degToRad(angle);
        })

        const result = computeForwardKinematics(paramsForMath, jointAngles)
        return {
            matrices: result.matrices || [],
            localMatrices: result.localMatrices || []
        }
    }, [dhParameters, dof])

    if (matrices.length === 0 || localMatrices.length === 0) return null

    const activeParams = dhParameters.slice(0, dof)

    // Extraemos la última matriz del arreglo global, que representa el extremo del gripper (T_n^0)
    const finalGlobalMatrix = matrices[matrices.length - 1]
    const elFinalGlobal = finalGlobalMatrix.elements

    const f = (num) => (Math.abs(num) < 0.001 ? '0.00' : num.toFixed(2))

    // Función genérica para renderizar matrices indexadas de 5x5 con sus proyecciones vectoriales
    const renderIdentifiedGrid = (el, title, symbol, linkIdx, isGlobal) => {
        const targetFrame = isGlobal ? `0` : `${linkIdx - 1}`;
        const currentFrame = `${linkIdx}`;

        return (
            <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '11px', color: '#8494a8', marginBottom: '6px', fontWeight: '500' }}>
                    {title} <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>({symbol})</span>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '40px repeat(4, 1fr)',
                    gap: '5px',
                    background: '#0f151d',
                    padding: '10px',
                    borderRadius: '8px',
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: '11px',
                    border: '1px solid #262f3c',
                    alignItems: 'center'
                }}>
                    {/* Fila de Encabezados de Columna */}
                    <div style={{ color: '#55647a', fontSize: '9px', textAlign: 'center' }}>DH</div>
                    <div style={{ color: '#8494a8', fontWeight: '600', textAlign: 'right', paddingRight: '2px' }}>X_{currentFrame}</div>
                    <div style={{ color: '#8494a8', fontWeight: '600', textAlign: 'right', paddingRight: '2px' }}>Y_{currentFrame}</div>
                    <div style={{ color: '#8494a8', fontWeight: '600', textAlign: 'right', paddingRight: '2px' }}>Z_{currentFrame}</div>
                    <div style={{ color: 'var(--accent)', fontWeight: '600', textAlign: 'right', paddingRight: '2px' }}>Pos P</div>

                    {/* Fila Proyección X */}
                    <div style={{ color: '#8494a8', fontWeight: '600', fontSize: '10px' }}>X_{targetFrame}</div>
                    <div style={{ color: '#eaeff5', textAlign: 'right' }}>{f(el[0])}</div>
                    <div style={{ color: '#eaeff5', textAlign: 'right' }}>{f(el[4])}</div>
                    <div style={{ color: '#eaeff5', textAlign: 'right' }}>{f(el[8])}</div>
                    <div style={{ color: 'var(--accent)', fontWeight: '600', textAlign: 'right' }}>{f(el[12])}</div>

                    {/* Fila Proyección Y */}
                    <div style={{ color: '#8494a8', fontWeight: '600', fontSize: '10px' }}>Y_{targetFrame}</div>
                    <div style={{ color: '#eaeff5', textAlign: 'right' }}>{f(el[1])}</div>
                    <div style={{ color: '#eaeff5', textAlign: 'right' }}>{f(el[5])}</div>
                    <div style={{ color: '#eaeff5', textAlign: 'right' }}>{f(el[9])}</div>
                    <div style={{ color: 'var(--accent)', fontWeight: '600', textAlign: 'right' }}>{f(el[13])}</div>

                    {/* Fila Proyección Z */}
                    <div style={{ color: '#8494a8', fontWeight: '600', fontSize: '10px' }}>Z_{targetFrame}</div>
                    <div style={{ color: '#eaeff5', textAlign: 'right' }}>{f(el[2])}</div>
                    <div style={{ color: '#eaeff5', textAlign: 'right' }}>{f(el[6])}</div>
                    <div style={{ color: '#eaeff5', textAlign: 'right' }}>{f(el[10])}</div>
                    <div style={{ color: 'var(--accent)', fontWeight: '600', textAlign: 'right' }}>{f(el[14])}</div>

                    {/* Fila de Coordenadas Homogéneas */}
                    <div style={{ color: '#55647a', fontSize: '9px' }}>Homo</div>
                    <div style={{ color: '#55647a', textAlign: 'right' }}>{f(el[3])}</div>
                    <div style={{ color: '#55647a', textAlign: 'right' }}>{f(el[7])}</div>
                    <div style={{ color: '#55647a', textAlign: 'right' }}>{f(el[11])}</div>
                    <div style={{ color: '#55647a', textAlign: 'right' }}>{f(el[15])}</div>
                </div>
            </div>
        )
    }

    return (
        <div className="mc-card" style={{ border: 'none', padding: 0, background: 'transparent' }}>

            {/* TABLA DE PARÁMETROS DH */}
            <div style={{ marginBottom: '20px', background: '#0f151d', padding: '12px', borderRadius: '8px', border: '1px solid #262f3c' }}>
                <div style={{ fontSize: '13px', color: '#eaeff5', marginBottom: '10px', fontWeight: '600' }}>Tabla de Parámetros DH</div>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px' }}>
                    <thead>
                    <tr style={{ borderBottom: '1px solid #37475a', color: '#8494a8' }}>
                        <th style={{ padding: '6px', fontWeight: '600' }}>Link (i)</th>
                        <th style={{ padding: '6px', fontWeight: '600' }}>a_i</th>
                        <th style={{ padding: '6px', fontWeight: '600' }}>α_i</th>
                        <th style={{ padding: '6px', fontWeight: '600' }}>d_i</th>
                        <th style={{ padding: '6px', fontWeight: '600' }}>θ_i</th>
                    </tr>
                    </thead>
                    <tbody>
                    {activeParams.map((p, index) => (
                        <tr key={p.id} style={{ borderBottom: '1px solid #262f3c', color: '#eaeff5' }}>
                            <td style={{ padding: '6px' }}>{index + 1}</td>
                            <td style={{ padding: '6px' }}>{p.a}</td>
                            <td style={{ padding: '6px' }}>{p.alpha}°</td>
                            <td style={{ padding: '6px' }}>{p.d}</td>
                            <td style={{ padding: '6px' }}>{p.theta}°*</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* SECCIÓN DE MATRICES LOCALES */}
            <div style={{ borderTop: '1px solid #262f3c', paddingTop: '15px', marginBottom: '15px' }}>
        <span style={{ fontSize: '11px', color: '#8494a8', fontFamily: "'IBM Plex Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block' }}>
          Matrices de Transformación Local ($A_i$)
        </span>
            </div>

            {/* Renderizado en cascada de todas las matrices locales activas */}
            {localMatrices.map((matrix, index) => {
                const linkNum = index + 1
                return (
                    <div key={matrix.id || index}>
                        {renderIdentifiedGrid(matrix.elements, `Matriz Local del Eslabón ${linkNum}`, `A_${linkNum}`, linkNum, false)}
                    </div>
                )
            })}

            {/* SECCIÓN DE MATRIZ RESULTANTE FINAL */}
            <div style={{ borderTop: '1px solid #262f3c', paddingTop: '15px', marginTop: '25px', marginBottom: '15px' }}>
        <span style={{ fontSize: '11px', color: '#8494a8', fontFamily: "'IBM Plex Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block' }}>
          Transformación Total Acumulada ($T_n^0$)
        </span>
            </div>

            {/* Matriz final de orientación y posición cartesianas */}
            {renderIdentifiedGrid(elFinalGlobal, `Ecuación Cinemática del Efector Final`, `T_${dof}^0 = A_1 · ... · A_${dof}`, dof, true)}

        </div>
    )
}