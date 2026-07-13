import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Grid } from '@react-three/drei'
import RobotArm from './RobotArm'

export default function SceneCanvas() {
    return (
        <Canvas
            shadows
            camera={{ position: [5, 5, 5], fov: 50 }}
            style={{ background: '#111' }}
        >
            {/* Luces para encender la escena */}
            <ambientLight intensity={1.5} />
            <directionalLight position={[10, 10, 5]} intensity={2} />

            {/* Controles del ratón y la cuadrícula del piso */}
            <OrbitControls />
            <Grid infiniteGrid fadeDistance={20} />

            {/* El componente de tu brazo robótico */}
            <Suspense fallback={null}>
                <RobotArm />
            </Suspense>
        </Canvas>
    );
}