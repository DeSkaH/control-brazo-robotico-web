import ControlPanel from './components/ui/ControlPanel'
import SceneCanvas from './components/3d/SceneCanvas'

function App() {
    return (
        <div style={{ display: 'flex', width: '100vw', height: '100vh', margin: 0, padding: 0 }}>
            {/* Panel lateral */}
            <ControlPanel />

            {/* Lienzo 3D */}
            <div style={{ flex: 1, background: '#111' }}>
                <SceneCanvas />
            </div>
        </div>
    )
}

export default App