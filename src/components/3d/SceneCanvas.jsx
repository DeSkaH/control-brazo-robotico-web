import { Canvas } from '@react-three/fiber'
import { OrbitControls, Grid } from '@react-three/drei'
import RobotArm from './RobotArm'

export default function SceneCanvas() {
    return (
        <Canvas camera={{ position: [10, 10, 15], fov: 45 }}>
            {/* Iluminación básica */}
            <ambientLight intensity={0.6} />
            <directionalLight position={[10, 20, 10]} intensity={1.5} />

            {/* Entorno: Cuadrícula y controles de cámara */}
            <Grid infiniteGrid fadeDistance={40} sectionColor="#666" cellColor="#222" />
            <OrbitControls makeDefault />

            {/* Nuestro Brazo Robótico */}
            <RobotArm />
        </Canvas>
    )
}