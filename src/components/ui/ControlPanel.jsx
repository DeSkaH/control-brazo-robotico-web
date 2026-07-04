import { useState } from 'react'
import { useRobotStore } from '../../store/useRobotStore'
import MatrixDisplay from './MatrixDisplay'

export default function ControlPanel() {
    // Extraemos todas las variables del store global (incluyendo el gripper)
    const {
        dof,
        setDof,
        dhParameters,
        updateParam,
        showFrames,
        toggleFrames,
        gripperAperture,
        setGripperAperture
    } = useRobotStore()

    // Estado para controlar qué pestaña está activa
    const [activeTab, setActiveTab] = useState('joints')

    return (
        <div className="mc-panel">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

                .mc-panel {
                    --bg-void: #0c1117;
                    --bg-card: #151c26;
                    --bg-inset: #0f151d;
                    --border: #262f3c;
                    --border-strong: #37475a;
                    --text-primary: #eaeff5;
                    --text-secondary: #8494a8;
                    --text-muted: #55647a;
                    --accent: #2dd4c8;
                    --accent-dim: rgba(45, 212, 200, 0.14);
                    --font-sans: 'IBM Plex Sans', system-ui, sans-serif;
                    --font-mono: 'IBM Plex Mono', monospace;

                    width: 380px;
                    height: 100vh;
                    overflow-y: auto;
                    box-sizing: border-box;
                    background: var(--bg-void);
                    color: var(--text-primary);
                    font-family: var(--font-sans);
                    padding: 24px 20px 40px;
                }
                .mc-panel *, .mc-panel *::before, .mc-panel *::after { box-sizing: border-box; }
                .mc-panel::-webkit-scrollbar { width: 8px; }
                .mc-panel::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 4px; }
                .mc-panel::-webkit-scrollbar-track { background: transparent; }

                .mc-header { margin-bottom: 15px; padding-bottom: 16px; border-bottom: 1px solid var(--border); }
                .mc-header-row { display: flex; align-items: center; gap: 8px; }
                .mc-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 6px var(--accent); }
                .mc-title { margin: 0; font-size: 17px; font-weight: 600; letter-spacing: 0.02em; }
                .mc-subtitle { margin: 4px 0 0; font-size: 11px; color: var(--text-muted); font-family: var(--font-mono); letter-spacing: 0.04em; text-transform: uppercase; }

                /* Estilos para el sistema de pestañas */
                .mc-tabs { display: flex; gap: 4px; background: var(--bg-card); padding: 4px; border-radius: 8px; margin-bottom: 20px; border: 1px solid var(--border); }
                .mc-tab { flex: 1; text-align: center; padding: 8px 12px; font-size: 12px; font-weight: 500; color: var(--text-secondary); background: transparent; border: none; border-radius: 6px; cursor: pointer; transition: all 0.2s; }
                .mc-tab:hover { color: var(--text-primary); }
                .mc-tab.active { background: var(--bg-inset); color: var(--accent); border: 1px solid var(--border-strong); box-shadow: 0 2px 4px rgba(0,0,0,0.2); }

                .mc-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 10px; padding: 16px; margin-bottom: 14px; }
                .mc-field { margin-bottom: 14px; }
                .mc-field-label { display: flex; justify-content: space-between; align-items: baseline; font-size: 12px; color: var(--text-secondary); margin-bottom: 8px; }
                .mc-field-value { font-family: var(--font-mono); color: var(--accent); font-weight: 500; }

                .mc-range { -webkit-appearance: none; appearance: none; width: 100%; height: 4px; border-radius: 2px; background: var(--border-strong); outline: none; cursor: pointer; }
                .mc-range::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: var(--accent); border: 3px solid var(--bg-void); box-shadow: 0 0 0 1px var(--accent); }
                
                .mc-switch { position: relative; display: inline-flex; align-items: center; gap: 10px; cursor: pointer; font-size: 12.5px; color: var(--text-secondary); }
                .mc-switch input { position: absolute; opacity: 0; width: 0; height: 0; }
                .mc-switch-track { width: 34px; height: 19px; border-radius: 10px; background: var(--bg-inset); border: 1px solid var(--border-strong); flex-shrink: 0; transition: background 0.15s; }
                .mc-switch-thumb { width: 13px; height: 13px; border-radius: 50%; background: var(--text-muted); margin: 2px; transition: transform 0.15s; }
                .mc-switch input:checked ~ .mc-switch-track { background: var(--accent-dim); border-color: var(--accent); }
                .mc-switch input:checked ~ .mc-switch-track .mc-switch-thumb { transform: translateX(15px); background: var(--accent); }

                .mc-joint-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 10px; padding: 16px; margin-bottom: 12px; }
                .mc-joint-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
                .mc-gauge { position: relative; width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0; }
                .mc-gauge::after { content: ''; position: absolute; inset: 5px; border-radius: 50%; background: var(--bg-card); }
                .mc-gauge-value { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 9px; font-weight: 500; color: var(--accent); z-index: 1; }
                .mc-joint-id { font-size: 14px; font-weight: 600; color: var(--text-primary); }
                .mc-joint-type { font-size: 10px; font-weight: 600; letter-spacing: 0.08em; color: var(--text-muted); text-transform: uppercase; }

                .mc-readout-row { display: flex; gap: 10px; align-items: center; }
                .mc-readout { width: 68px; flex-shrink: 0; display: flex; align-items: center; background: var(--bg-inset); border: 1px solid var(--border-strong); border-radius: 6px; padding: 5px 6px; }
                .mc-readout input { width: 100%; background: transparent; border: none; outline: none; color: var(--accent); font-family: var(--font-mono); font-size: 13px; text-align: right; }
                .mc-readout-unit { font-size: 10px; color: var(--text-muted); margin-left: 3px; font-family: var(--font-mono); }
                .mc-limits { display: flex; justify-content: space-between; font-size: 10px; color: var(--text-muted); font-family: var(--font-mono); margin-top: 6px; }

                .mc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
                .mc-mini-field-label { display: block; font-size: 11px; color: var(--text-secondary); margin-bottom: 6px; }
                .mc-mini-input { width: 100%; background: var(--bg-inset); border: 1px solid var(--border-strong); border-radius: 6px; padding: 7px 9px; color: var(--text-primary); font-family: var(--font-mono); font-size: 13px; outline: none; transition: border-color 0.15s; }
                .mc-mini-input:focus { border-color: var(--accent); }
            `}</style>

            <div className="mc-header">
                <div className="mc-header-row">
                    <span className="mc-dot" />
                    <h2 className="mc-title">Master Control DH</h2>
                </div>
                <p className="mc-subtitle">Configuración cinemática · Denavit–Hartenberg</p>
            </div>

            {/* Menú de Pestañas */}
            <div className="mc-tabs">
                <button
                    className={`mc-tab ${activeTab === 'joints' ? 'active' : ''}`}
                    onClick={() => setActiveTab('joints')}
                >
                    Articulaciones
                </button>
                <button
                    className={`mc-tab ${activeTab === 'matrices' ? 'active' : ''}`}
                    onClick={() => setActiveTab('matrices')}
                >
                    Matrices
                </button>
            </div>

            {/* CONTENIDO DE LA PESTAÑA: ARTICULACIONES */}
            {activeTab === 'joints' && (
                <>
                    {/* Configuración global de la escena */}
                    <div className="mc-card">
                        <div className="mc-field">
                            <div className="mc-field-label">
                                <span>Grados de libertad</span>
                                <span className="mc-field-value">{dof} GDL</span>
                            </div>
                            <input
                                type="range" min="2" max="6" step="1" value={dof}
                                className="mc-range"
                                onChange={(e) => setDof(parseInt(e.target.value))}
                            />
                        </div>

                        <label className="mc-switch">
                            <input type="checkbox" checked={showFrames} onChange={toggleFrames} />
                            <span className="mc-switch-track"><span className="mc-switch-thumb" /></span>
                            Mostrar marcos de referencia (DH)
                        </label>
                    </div>

                    {/* Captura de datos cinemáticos por eslabón */}
                    {dhParameters.slice(0, dof).map((param, index) => {
                        const range = param.maxTheta - param.minTheta
                        const pct = range === 0 ? 0 : Math.min(1, Math.max(0, (param.theta - param.minTheta) / range))
                        const gaugeStyle = {
                            background: `conic-gradient(var(--accent) ${pct * 360}deg, var(--border-strong) 0deg)`
                        }

                        return (
                            <div key={param.id} className="mc-joint-card">
                                <div className="mc-joint-header">
                                    <div className="mc-gauge" style={gaugeStyle}>
                                        <span className="mc-gauge-value">{Math.round(param.theta)}°</span>
                                    </div>
                                    <div>
                                        <div className="mc-joint-id">Articulación {index + 1}</div>
                                        <div className="mc-joint-type">Revoluta · θ{index + 1}</div>
                                    </div>
                                </div>

                                <div className="mc-field">
                                    <div className="mc-field-label">
                                        <span>θ_i — rotación en Z</span>
                                    </div>
                                    <div className="mc-readout-row">
                                        <input
                                            type="range"
                                            className="mc-range"
                                            min={param.minTheta}
                                            max={param.maxTheta}
                                            value={param.theta}
                                            onChange={(e) => updateParam(param.id, 'theta', e.target.value)}
                                            style={{ flex: 1 }}
                                        />
                                        <div className="mc-readout">
                                            <input
                                                type="number"
                                                value={param.theta}
                                                onChange={(e) => {
                                                    let val = Number(e.target.value)
                                                    if (val > param.maxTheta) val = param.maxTheta
                                                    if (val < param.minTheta) val = param.minTheta
                                                    updateParam(param.id, 'theta', val)
                                                }}
                                            />
                                            <span className="mc-readout-unit">°</span>
                                        </div>
                                    </div>
                                    <div className="mc-limits">
                                        <span>{param.minTheta}°</span>
                                        <span>{param.maxTheta}°</span>
                                    </div>
                                </div>

                                <div className="mc-grid">
                                    <div>
                                        <label className="mc-mini-field-label">d_i (dist. Z)</label>
                                        <input
                                            type="number" step="0.1" value={param.d}
                                            className="mc-mini-input"
                                            onChange={(e) => updateParam(param.id, 'd', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="mc-mini-field-label">a_i (long. X)</label>
                                        <input
                                            type="number" step="0.1" value={param.a}
                                            className="mc-mini-input"
                                            onChange={(e) => updateParam(param.id, 'a', e.target.value)}
                                        />
                                    </div>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label className="mc-mini-field-label">α_i (torsión X — °)</label>
                                        <input
                                            type="number" value={param.alpha}
                                            className="mc-mini-input"
                                            onChange={(e) => updateParam(param.id, 'alpha', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        )
                    })}

                    {/* CONTROL DEL GRIPPER */}
                    <div className="mc-card" style={{ marginTop: '15px' }}>
                        <div className="mc-field-label">
                            <span>Apertura del Gripper</span>
                            <span className="mc-field-value">{(gripperAperture * 100).toFixed(0)}%</span>
                        </div>
                        <input
                            type="range" min="0.01" max="0.08" step="0.005"
                            value={gripperAperture}
                            className="mc-range"
                            onChange={(e) => setGripperAperture(parseFloat(e.target.value))}
                        />
                    </div>
                </>
            )}

            {/* CONTENIDO DE LA PESTAÑA: MATRICES */}
            {activeTab === 'matrices' && (
                <div style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
                    <style>{`
                        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
                    `}</style>
                    <MatrixDisplay />
                </div>
            )}
        </div>
    )
}