import React, { useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useRobotStore } from '../../store/useRobotStore'

export default function RobotArm() {
    // 1. IMPORTACIONES
    const base = useGLTF('/models/base.glb')
    const link1 = useGLTF('/models/link1.1.glb')
    const link2 = useGLTF('/models/link2.glb')
    const link3 = useGLTF('/models/link3.glb')
    const link4 = useGLTF('/models/link4.glb')
    const gripperBody = useGLTF('/models/gripper_body.glb')
    const gripperLeftArm = useGLTF('/models/gripper_left_arm.glb')
    const gripperRightArm = useGLTF('/models/gripper_right_arm.glb')

    // 2. UNIFICACIÓN VISUAL (Color Industrial)
    useEffect(() => {
        const colorIndustrial = "#8494a8";
        const modelos = [base, link1, link2, link3, link4, gripperBody, gripperLeftArm, gripperRightArm];

        modelos.forEach((model) => {
            if (model && model.scene) {
                model.scene.traverse((child) => {
                    if (child.isMesh) {
                        child.material.color.set(colorIndustrial);
                        child.material.metalness = 0.5;
                        child.material.roughness = 0.3;
                    }
                });
            }
        });
    }, [base, link1, link2, link3, link4, gripperBody, gripperLeftArm, gripperRightArm]);

    // 3. EXTRACCIÓN DE PARÁMETROS DH
    const { dhParameters } = useRobotStore()
    const anguloEje1 = dhParameters[0]?.theta || 0
    const anguloEje2 = dhParameters[1]?.theta || 0
    const anguloEje3 = dhParameters[2]?.theta || 0
    const anguloEje4 = dhParameters[3]?.theta || 0
    const anguloEje5 = dhParameters[4]?.theta || 0
    const rawGrip = dhParameters[5]?.theta || 0

    // 🔽 MAPEO DEL GRIPPER PARA EVITAR COLISIÓN VISUAL
    const minRaw = 63, maxRaw = 114
    const minVis = 78, maxVis = 114
    const clampedRaw = Math.min(maxRaw, Math.max(minRaw, rawGrip))
    const t = (clampedRaw - minRaw) / (maxRaw - minRaw) // 0 → 1
    const gripVisual = minVis + t * (maxVis - minVis)   // 78 → 114

    const degToRad = (degrees) => {
        const anguloCalibrado = degrees - 90;
        return anguloCalibrado * (Math.PI / 180);
    }

    return (
        <group position={[0, 0.78674, 0]}>
            {/* LINK 0 */}
            <primitive object={base.scene} scale={10} />

            {/* ARTICULACIÓN 1 */}
            <group rotation={[0, degToRad(anguloEje1), 0]} dispose={null}>
                <primitive object={link1.scene} scale={10} />

                {/* PUENTE 1 */}
                <group position={[0.3355, 0.15049, -0.10125]}>
                    <group rotation={[degToRad(anguloEje2), 0, 0]}>
                        <primitive object={link2.scene} scale={10} position={[-0.03, 0.031, 0.0]} />

                        {/* PUENTE 2 */}
                        <group position={[0.01184, 1.06992, 0.00021]}>
                            <group rotation={[degToRad(anguloEje3), 0, 0]}>
                                <primitive object={link3.scene} scale={10} rotation={[1.59, 4.69, 1.57]} position={[-.26, 0.012, 0.16]} />

                                {/* PUENTE 3 */}
                                <group position={[0.00199, 0.04201, 1.469]}>
                                    <group rotation={[degToRad(anguloEje4), 0, 0]}>
                                        <group rotation={[1.6, 1.58, 1.56]} position={[0.05, -0.04, 0]}>
                                            <primitive object={link4.scene} scale={0.01} rotation={[0, 0, 0]} position={[0, 0, 0]} />

                                            {/* PUENTE MATEMÁTICO 5 */}
                                            <group position={[0.77234, -0.00317, -0.1975]}>
                                                <group rotation={[degToRad(anguloEje5), 0, 0]}>
                                                    <group rotation={[0, 0, 0]} position={[0, 0, 0]}>

                                                        {/* GRIPPER Y DEDOS */}
                                                        <primitive object={gripperBody.scene} scale={8} rotation={[0, 0, 2.3]} position={[0, 0, 0]} />
                                                        {/* 👇 USAMOS gripVisual EN LUGAR DE anguloEje6 */}
                                                        <group position={[0.30, -0.12, 0.0001]} rotation={[0, degToRad(gripVisual), 0]}>
                                                            <primitive object={gripperLeftArm.scene} scale={8} rotation={[-1, 4.7, -1]} position={[0, 0, 0]} />
                                                        </group>
                                                        <group position={[0.30, -0.12, 0.22]} rotation={[0, -degToRad(gripVisual), 0]}>
                                                            <primitive object={gripperRightArm.scene} scale={8} rotation={[-1, 4.7, -1]} position={[0, 0, 0]} />
                                                        </group>

                                                    </group>
                                                </group>
                                            </group>
                                        </group>
                                    </group>
                                </group>
                            </group>
                        </group>
                    </group>
                </group>
            </group>
        </group>
    )
}