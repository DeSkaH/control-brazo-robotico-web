import { useState } from 'react' // Importamos la memoria de React
import ControlPanel from './components/ui/ControlPanel'
import SceneCanvas from './components/3d/SceneCanvas'

function App() {
    // 1. CREAMOS EL ESTADO CENTRAL (Aquí guardaremos los ángulos de todos tus ejes)
    const [angulos, setAngulos] = useState({
        eje1: 0,
        eje2: 0,
        // Aquí podrás agregar eje3, eje4, etc. cuando metas las matrices 1x6
    })

    return (
        <div style={{ display: 'flex', width: '100vw', height: '100vh', margin: 0, padding: 0 }}>
            {/* 2. PANEL LATERAL: Le mandamos la memoria y la llave para modificarla */}
            <ControlPanel
                angulos={angulos}
                setAngulos={setAngulos}
            />

            {/* 3. LIENZO 3D: Le mandamos solo los valores para que el robot reaccione */}
            <div style={{ flex: 1, background: '#111' }}>
                <SceneCanvas
                    anguloEje1={angulos.eje1}
                    anguloEje2={angulos.eje2}
                />
            </div>
        </div>
    )
}

export default App