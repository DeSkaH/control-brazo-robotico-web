import { useState, useEffect, useRef } from 'react'
import { useRobotStore } from '../../store/useRobotStore'
import MatrixDisplay from './MatrixDisplay'

export default function ControlPanel() {
    // 1. Extraemos todas las variables del store global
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

    // 2. Estados de la interfaz
    const [activeTab, setActiveTab] = useState('joints')

    // ==========================================
    // 3. LÓGICA DE COMUNICACIÓN USB
    // ==========================================
    const portRef = useRef(null)
    const writerRef = useRef(null)
    const [conectado, setConectado] = useState(false)

    const conectarSerial = async () => {
        try {
            const port = await navigator.serial.requestPort()
            await port.open({ baudRate: 115200 })
            portRef.current = port
            writerRef.current = port.writable.getWriter()
            setConectado(true)
        } catch (error) {
            console.error("Error al abrir puerto:", error)
        }
    }

    useEffect(() => {
        if (writerRef.current && conectado) {
            const enviarDatos = async () => {
                // 1. Obtener los ángulos de las 6 articulaciones (0 a 5)
                let angulos = [0, 1, 2, 3, 4, 5].map(i =>
                    Math.round(dhParameters[i]?.theta || 0)
                );

                // 2. Invertir el valor del gripper (índice 5)
                const MIN_GRIP = 63;
                const MAX_GRIP = 114;
                let gripVal = angulos[5];
                // Asegurar que está dentro del rango por si acaso
                gripVal = Math.min(MAX_GRIP, Math.max(MIN_GRIP, gripVal));
                // Inversión: si virtual es 63 (cerrado) → enviamos 114
                //           si virtual es 114 (abierto) → enviamos 63
                angulos[5] = MIN_GRIP + MAX_GRIP - gripVal;

                // 3. Armar la trama y enviar
                const trama = `${angulos.join(',')}\n`;
                try {
                    const encoder = new TextEncoder();
                    await writerRef.current.write(encoder.encode(trama));
                } catch (error) {
                    console.error("Error transmitiendo:", error);
                }
            };
            enviarDatos();
        }
    }, [dhParameters, conectado]);

    // ==========================================
    // BOTÓN HOME (0,0,0,0,0,0)
    // ==========================================
    const irAHome = () => {
        dhParameters.slice(0, 6).forEach((param) => {
            updateParam(param.id, 'theta', 90);
        });
        setGripperAperture(0);
    }



    // ==========================================
    // 4. SISTEMA AVANZADO DE SECUENCIAS
    // ==========================================
    const [secuencias, setSecuencias] = useState([])
    const [reproduciendo, setReproduciendo] = useState(false)
    const [matrizManual, setMatrizManual] = useState("")
    const [retardo, setRetardo] = useState(1.0)

    // Referencias para control de flujo y archivos
    const stopPlaybackRef = useRef(false)
    const fileInputRef = useRef(null)

    // Ingreso por teclado
    const aplicarMatrizManual = () => {
        // Convierte el string "10,20,30,0,0,0" en un arreglo de números
        const valores = matrizManual.split(',').map(v => parseFloat(v.trim()));

        if (valores.length === 6 && !valores.some(isNaN)) {
            valores.forEach((val, idx) => {
                if (dhParameters[idx]) updateParam(dhParameters[idx].id, 'theta', val);
            });
            setMatrizManual(""); // Limpiar input tras aplicar
        } else {
            alert("Formato inválido. Deben ser 6 números separados por coma. Ejemplo: 90,45,0,10,20,0");
        }
    }

    // Controles de lista
    const grabarPaso = () => {
        const nuevaMatriz = [0, 1, 2, 3, 4, 5].map(i => Math.round(dhParameters[i]?.theta || 0));
        setSecuencias([...secuencias, nuevaMatriz]);
    }

    const eliminarUltimo = () => {
        if (secuencias.length > 0) {
            setSecuencias(secuencias.slice(0, -1));
        }
    }

    const limpiarSecuencias = () => setSecuencias([])

    // Guardar y Cargar (Archivos JSON)
    const guardarJSON = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(secuencias));
        const anchor = document.createElement('a');
        anchor.href = dataStr;
        anchor.download = "secuencia_brazo.json";
        anchor.click();
    }

    const cargarJSON = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target.result);
                if (Array.isArray(json)) setSecuencias(json);
            } catch (err) {
                alert("Error leyendo el archivo JSON.");
            }
        };
        reader.readAsText(file);
    }

    // Reproducción
    const reproducirSecuencias = async () => {
        if (secuencias.length === 0) return;
        setReproduciendo(true);
        stopPlaybackRef.current = false;

        for (let i = 0; i < secuencias.length; i++) {
            if (stopPlaybackRef.current) break; // Paro de emergencia

            const paso = secuencias[i];
            paso.forEach((angulo, idx) => {
                if (dhParameters[idx]) updateParam(dhParameters[idx].id, 'theta', angulo);
            });

            // Retardo en milisegundos
            await new Promise(resolve => setTimeout(resolve, retardo * 1000));
        }

        setReproduciendo(false);
    }

    const detenerReproduccion = () => {
        stopPlaybackRef.current = true;
    }

    // Valor actual visual
    const posicionActual = [0, 1, 2, 3, 4, 5].map(i => Math.round(dhParameters[i]?.theta || 0));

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
                .mc-header-row { display: flex; align-items: center; justify-content: space-between; }
                .mc-title-group { display: flex; align-items: center; gap: 8px; }
                .mc-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 6px var(--accent); }
                .mc-title { margin: 0; font-size: 17px; font-weight: 600; letter-spacing: 0.02em; }
                .mc-subtitle { margin: 4px 0 0; font-size: 11px; color: var(--text-muted); font-family: var(--font-mono); letter-spacing: 0.04em; text-transform: uppercase; }

                /* Botones Globales */
                .mc-btn { width: 100%; padding: 10px 14px; border: none; border-radius: 6px; font-family: var(--font-sans); font-weight: 600; font-size: 13px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px; }
                .mc-btn-usb { background: #0277bd; color: white; margin-bottom: 8px; }
                .mc-btn-usb.connected { background: #2e7d32; }
                .mc-btn-home { background: transparent; border: 1px solid var(--border-strong); color: var(--text-primary); margin-bottom: 15px;}
                .mc-btn-home:hover { border-color: var(--accent); color: var(--accent); background: rgba(45, 212, 200, 0.05); }
                .mc-btn:disabled { opacity: 0.5; cursor: not-allowed; }

                /* Estilos para el sistema de pestañas */
                .mc-tabs { display: flex; gap: 4px; background: var(--bg-card); padding: 4px; border-radius: 8px; margin-bottom: 20px; border: 1px solid var(--border); }
                .mc-tab { flex: 1; text-align: center; padding: 8px 6px; font-size: 11px; font-weight: 500; color: var(--text-secondary); background: transparent; border: none; border-radius: 6px; cursor: pointer; transition: all 0.2s; white-space: nowrap;}
                .mc-tab:hover { color: var(--text-primary); }
                .mc-tab.active { background: var(--bg-inset); color: var(--accent); border: 1px solid var(--border-strong); box-shadow: 0 2px 4px rgba(0,0,0,0.2); }

                /* Contenedores UI (Articulaciones) */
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

                /* =========================================
                   NUEVOS ESTILOS - PANEL DE SECUENCIAS
                   ========================================= */
                .seq-title { color: #5cb8ff; text-align: center; font-size: 13px; letter-spacing: 1px; font-weight: 600; margin-bottom: 15px; }
                .seq-input-group { display: flex; gap: 8px; margin-bottom: 20px; align-items: center; justify-content: center; }
                .seq-input { background: #fff; color: #000; border: none; padding: 6px 10px; border-radius: 2px; width: 180px; font-family: var(--font-mono); font-size: 12px; }
                .seq-btn-aplicar { background: #fbc02d; color: #000; border: none; padding: 6px 12px; border-radius: 2px; font-weight: bold; cursor: pointer; }
                
                .seq-monitor { margin-bottom: 20px; }
                .seq-monitor-row { display: flex; justify-content: space-between; padding: 8px 12px; background: #1a222f; margin-bottom: 4px; font-family: var(--font-mono); font-size: 12px; border: 1px solid #232c3b; }
                .seq-monitor-row:nth-child(odd) { background: #1f2937; }
                .seq-monitor-row.highlight { background: #29b6f6; color: #000; font-weight: bold; }
                
                .seq-current-array { text-align: center; font-family: var(--font-mono); font-size: 18px; font-weight: bold; color: #fbc02d; margin: 15px 0; }
                
                .seq-box { background: var(--bg-inset); border: 1px solid var(--border-strong); height: 120px; overflow-y: auto; padding: 10px; font-family: var(--font-mono); font-size: 12px; margin-bottom: 15px; border-radius: 4px; }
                
                .seq-btn-grid { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 15px; }
                .seq-btn-mini { flex: 1 1 calc(33% - 6px); padding: 8px 4px; font-size: 11px; font-weight: bold; border: none; border-radius: 2px; cursor: pointer; color: white; display: flex; align-items: center; justify-content: center; gap: 4px; }
                .btn-add { background: #fbc02d; color: #000; }
                .btn-del { background: #ef5350; }
                .btn-clr { background: #ec407a; }
                .btn-save { background: #00e676; color: #000; }
                .btn-load { background: #42a5f5; }

                .seq-controls { display: flex; gap: 8px; align-items: center; }
                .seq-delay { width: 50px; background: #fff; color: #000; border: none; padding: 6px; font-family: var(--font-mono); text-align: center; }
                .btn-play { flex: 1; background: #ab47bc; color: white; border: none; padding: 8px; font-weight: bold; cursor: pointer; border-radius: 2px; }
                .btn-play:disabled { opacity: 0.5; cursor: not-allowed; }
                .btn-stop { background: #ef5350; color: white; border: none; padding: 8px; font-weight: bold; cursor: pointer; border-radius: 2px; }
            `}</style>

            <div className="mc-header">
                <div className="mc-header-row">
                    <div className="mc-title-group">
                        <span className="mc-dot" />
                        <h2 className="mc-title">Master Control DH</h2>
                    </div>
                </div>
                <p className="mc-subtitle">Configuración cinemática · Denavit–Hartenberg</p>
            </div>

            {/* BOTONES GLOBALES (Conexión y Home) */}
            <button
                className={`mc-btn mc-btn-usb ${conectado ? 'connected' : ''}`}
                onClick={conectarSerial}
            >
                {conectado ? "🟢 Brazo Enlazado a ESP32" : "🔌 Conectar Hardware USB"}
            </button>
            <button className="mc-btn mc-btn-home" onClick={irAHome}>
                ⌂ Ir a Home (90,90,90,90,90,90)
            </button>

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
                <button
                    className={`mc-tab ${activeTab === 'sequences' ? 'active' : ''}`}
                    onClick={() => setActiveTab('sequences')}
                >
                    Secuencias
                </button>
            </div>

            {/* ================================================================= */}
            {/* CONTENIDO: ARTICULACIONES (Sin cambios, se mantiene tu diseño) */}
            {/* ================================================================= */}
            {activeTab === 'joints' && (
                <div style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
                    <div className="mc-card">
                        <div className="mc-field">
                            <div className="mc-field-label">
                                <span>Grados de libertad</span>
                                <span className="mc-field-value">{dof} GDL</span>
                            </div>
                            <input type="range" min="2" max="6" step="1" value={dof} className="mc-range" onChange={(e) => setDof(parseInt(e.target.value))} />
                        </div>
                        <label className="mc-switch">
                            <input type="checkbox" checked={showFrames} onChange={toggleFrames} />
                            <span className="mc-switch-track"><span className="mc-switch-thumb" /></span>
                            Mostrar marcos de referencia (DH)
                        </label>
                    </div>

                    {dhParameters.slice(0, dof).map((param, index) => {
                        const range = param.maxTheta - param.minTheta;
                        const pct = range === 0 ? 0 : Math.min(1, Math.max(0, (param.theta - param.minTheta) / range));
                        const gaugeStyle = { background: `conic-gradient(var(--accent) ${pct * 360}deg, var(--border-strong) 0deg)` };

                        return (
                            <div key={param.id} className="mc-joint-card">
                                <div className="mc-joint-header">
                                    <div className="mc-gauge" style={gaugeStyle}><span className="mc-gauge-value">{Math.round(param.theta)}°</span></div>
                                    <div>
                                        <div className="mc-joint-id">Articulación {index + 1}</div>
                                        <div className="mc-joint-type">Revoluta · θ{index + 1}</div>
                                    </div>
                                </div>
                                <div className="mc-field">
                                    <div className="mc-field-label"><span>θ_i — rotación en Z</span></div>
                                    <div className="mc-readout-row">
                                        <input type="range" className="mc-range" min={param.minTheta} max={param.maxTheta} value={param.theta} onChange={(e) => updateParam(param.id, 'theta', e.target.value)} style={{ flex: 1 }} />
                                        <div className="mc-readout">
                                            <input type="number" value={Math.round(param.theta)} onChange={(e) => updateParam(param.id, 'theta', Number(e.target.value))} />
                                            <span className="mc-readout-unit">°</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* ================================================================= */}
            {/* CONTENIDO: MATRICES */}
            {/* ================================================================= */}
            {activeTab === 'matrices' && (
                <div style={{ animation: 'fadeIn 0.3s ease-in-out' }}>
                    <MatrixDisplay />
                </div>
            )}

            {/* ================================================================= */}
            {/* CONTENIDO: SECUENCIAS (Nuevo Panel Estilo Industrial) */}
            {/* ================================================================= */}
            {activeTab === 'sequences' && (
                <div style={{ animation: 'fadeIn 0.3s ease-in-out' }}>

                    <h3 className="seq-title">SISTEMA DE MAPEO POR TECLADO</h3>

                    {/* Entrada Manual */}
                    <div style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '5px' }}>Entrar Matriz (J1,J2...):</div>
                    <div className="seq-input-group">
                        <input
                            type="text"
                            className="seq-input"
                            placeholder="0, 45, 90, 0, 0, 0"
                            value={matrizManual}
                            onChange={(e) => setMatrizManual(e.target.value)}
                        />
                        <button className="seq-btn-aplicar" onClick={aplicarMatrizManual}>Aplicar</button>
                    </div>

                    {/* Monitor de Ejes */}
                    <div className="seq-monitor">
                        <div className="seq-monitor-row"><span>[1] J1 (Base)</span><span>{posicionActual[0]}°</span></div>
                        <div className="seq-monitor-row"><span>[2] J2 (Hombro)</span><span>{posicionActual[1]}°</span></div>
                        <div className="seq-monitor-row"><span>[3] J3 (Codo)</span><span>{posicionActual[2]}°</span></div>
                        <div className="seq-monitor-row"><span>[4] J4 (Muñeca Rot)</span><span>{posicionActual[3]}°</span></div>
                        <div className="seq-monitor-row"><span>[5] J5 (Muñeca Inc)</span><span>{posicionActual[4]}°</span></div>
                        <div className="seq-monitor-row"><span>[6] J6 (Gripper)</span><span>{posicionActual[5]}°</span></div>
                    </div>

                    <div className="seq-current-array">
                        [ {posicionActual.join(', ')} ]
                    </div>

                    {/* Lista Textarea Simulada */}
                    <fieldset style={{ border: '1px solid var(--border-strong)', padding: '0', margin: '0 0 10px 0', borderRadius: '2px' }}>
                        <legend style={{ fontSize: '10px', color: '#5cb8ff', marginLeft: '10px', padding: '0 5px' }}>SECUENCIA DE MOVIMIENTOS</legend>
                        <div className="seq-box">
                            {secuencias.map((seq, i) => (
                                <div key={i} style={{ padding: '2px 0', color: i % 2 === 0 ? '#eaeff5' : '#8494a8' }}>
                                    Línea {i+1}: [{seq.join(', ')}]
                                </div>
                            ))}
                        </div>
                    </fieldset>

                    {/* Botonera de Gestión */}
                    <div className="seq-btn-grid">
                        <button className="seq-btn-mini btn-add" onClick={grabarPaso}>+ Añadir Pose</button>
                        <button className="seq-btn-mini btn-del" onClick={eliminarUltimo}>× Eliminar</button>
                        <button className="seq-btn-mini btn-clr" onClick={limpiarSecuencias}>🗑 Limpiar</button>
                        <button className="seq-btn-mini btn-save" onClick={guardarJSON}>💾 Guardar</button>

                        {/* Input oculto para cargar archivos */}
                        <input
                            type="file"
                            accept=".json"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            onChange={cargarJSON}
                        />
                        <button className="seq-btn-mini btn-load" onClick={() => fileInputRef.current.click()}>📂 Cargar</button>
                    </div>

                    {/* Controles de Reproducción */}
                    <div className="seq-controls">
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Retardo (s):</span>
                        <input
                            type="number"
                            step="0.1"
                            min="0.1"
                            className="seq-delay"
                            value={retardo}
                            onChange={(e) => setRetardo(Number(e.target.value))}
                        />
                        <button
                            className="btn-play"
                            onClick={reproducirSecuencias}
                            disabled={reproduciendo || secuencias.length === 0}
                        >
                            {reproduciendo ? "▶ Reproduciendo..." : "▶ Reproducir"}
                        </button>
                        <button className="btn-stop" onClick={detenerReproduccion}>
                            ◼ Detener
                        </button>
                    </div>

                </div>
            )}

            <style>{`
                @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
            `}</style>
        </div>
    )
}