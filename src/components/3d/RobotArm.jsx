// components/RobotArm.jsx
import React, { useMemo } from 'react'
import * as THREE from 'three'
import { useRobotStore } from '../../store/useRobotStore'
import { computeForwardKinematics, DHParameter, degToRad } from '../../math/kinematics'

// ------------------------------------------------------------
// Subcomponente: Pinza mejorada conectada al Store
// ------------------------------------------------------------
const Gripper = React.memo(() => {
    // 1. EXTRAEMOS LA APERTURA EN TIEMPO REAL DESDE EL STORE
    const gripperAperture = useRobotStore((state) => state.gripperAperture)

    // Multiplicador visual (para que el movimiento del slider sea notorio en este diseño específico)
    // El slider va de 0.01 a 0.08, lo escalamos a las proporciones de tus dedos
    const apertureOffset = gripperAperture * 3.5

    // Geometrías y materiales memorizados
    const baseGeo = useMemo(() => new THREE.BoxGeometry(0.6, 0.2, 0.8), [])
    const fingerGeo = useMemo(() => new THREE.BoxGeometry(0.1, 0.15, 0.6), [])
    const tipGeo = useMemo(() => new THREE.SphereGeometry(0.08, 12, 12), []) // puntas redondeadas

    // Materiales físicos para aspecto realista
    const baseMat = useMemo(
        () =>
            new THREE.MeshPhysicalMaterial({
                color: '#7f8c8d',
                metalness: 0.6,
                roughness: 0.3,
                clearcoat: 0.1,
                clearcoatRoughness: 0.4,
            }),
        []
    )
    const fingerMat = useMemo(
        () =>
            new THREE.MeshPhysicalMaterial({
                color: '#e74c3c',
                metalness: 0.4,
                roughness: 0.4,
                clearcoat: 0.2,
            }),
        []
    )
    const tipMat = useMemo(
        () =>
            new THREE.MeshPhysicalMaterial({
                color: '#2c3e50',
                metalness: 0.7,
                roughness: 0.2,
            }),
        []
    )

    return (
        <group>
            {/* Base de la pinza (Fija) */}
            <mesh position={[0, 0, 0.4]} geometry={baseGeo} material={baseMat} castShadow receiveShadow />

            {/* DEDO IZQUIERDO Y PUNTA (Dinámicos en X positivo) */}
            <group position={[apertureOffset, 0, 0]}>
                <mesh position={[0.2, 0, 1.0]} geometry={fingerGeo} material={fingerMat} castShadow receiveShadow />
                <mesh position={[0.2, 0, 1.35]} geometry={tipGeo} material={tipMat} castShadow />
            </group>

            {/* DEDO DERECHO Y PUNTA (Dinámicos en X negativo) */}
            <group position={[-apertureOffset, 0, 0]}>
                <mesh position={[-0.2, 0, 1.0]} geometry={fingerGeo} material={fingerMat} castShadow receiveShadow />
                <mesh position={[-0.2, 0, 1.35]} geometry={tipGeo} material={tipMat} castShadow />
            </group>
        </group>
    )
})

// ------------------------------------------------------------
// Subcomponente: Articulación (esfera) con acabado metálico
// ------------------------------------------------------------
const JointSphere = React.memo(({ isBase }) => {
    const radius = isBase ? 0.6 : 0.4
    const color = isBase ? '#2c3e50' : '#f39c12'
    const geometry = useMemo(() => new THREE.SphereGeometry(radius, 48, 48), [radius])
    const material = useMemo(
        () =>
            new THREE.MeshPhysicalMaterial({
                color,
                metalness: isBase ? 0.8 : 0.3,
                roughness: isBase ? 0.2 : 0.4,
                clearcoat: 0.1,
                emissive: isBase ? new THREE.Color(0x000000) : new THREE.Color(0x221100),
                emissiveIntensity: 0.1,
            }),
        [color, isBase]
    )

    return <mesh geometry={geometry} material={material} castShadow receiveShadow />
})

// ------------------------------------------------------------
// Subcomponente: Eslabones sólidos con anillos en los extremos
// ------------------------------------------------------------
const SolidLinks = React.memo(({ positions }) => {
    if (positions.length < 2) return null

    const links = []
    const radius = 0.12
    const ringRadius = radius * 1.8
    const ringThickness = 0.04

    // Material del eslabón principal
    const linkMat = useMemo(
        () =>
            new THREE.MeshPhysicalMaterial({
                color: '#3498db',
                metalness: 0.7,
                roughness: 0.2,
                clearcoat: 0.3,
            }),
        []
    )
    const ringMat = useMemo(
        () =>
            new THREE.MeshPhysicalMaterial({
                color: '#2c3e50',
                metalness: 0.9,
                roughness: 0.1,
            }),
        []
    )

    for (let i = 0; i < positions.length - 1; i++) {
        const p1 = positions[i]
        const p2 = positions[i + 1]
        const distance = p1.distanceTo(p2)
        if (distance < 0.001) continue

        const midpoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5)
        const direction = new THREE.Vector3().subVectors(p2, p1).normalize()
        const up = new THREE.Vector3(0, 1, 0)
        const quaternion = new THREE.Quaternion().setFromUnitVectors(up, direction)

        // Cilindro principal
        links.push(
            <mesh
                key={`link-${i}`}
                position={midpoint}
                quaternion={quaternion}
                castShadow
                receiveShadow
            >
                <cylinderGeometry args={[radius, radius, distance, 24]} />
                <primitive object={linkMat} attach="material" />
            </mesh>
        )

        // Anillo en el extremo inicial
        links.push(
            <mesh
                key={`ring-start-${i}`}
                position={p1}
                quaternion={quaternion}
                castShadow
            >
                <torusGeometry args={[ringRadius, ringThickness, 16, 24]} />
                <primitive object={ringMat} attach="material" />
            </mesh>
        )

        // Anillo en el extremo final
        links.push(
            <mesh
                key={`ring-end-${i}`}
                position={p2}
                quaternion={quaternion}
                castShadow
            >
                <torusGeometry args={[ringRadius, ringThickness, 16, 24]} />
                <primitive object={ringMat} attach="material" />
            </mesh>
        )
    }

    return <group>{links}</group>
})

// ------------------------------------------------------------
// Hook Adaptador
// ------------------------------------------------------------
const useKinematics = (dhParameters, dof) => {
    return useMemo(() => {
        const activeParams = dhParameters.slice(0, dof)

        if (activeParams.length === 0) {
            const identity = new THREE.Matrix4().identity()
            const pos = new THREE.Vector3(0, 0, 0)
            return { matrices: [identity], positions: [pos] }
        }

        const paramsForMath = activeParams.map(
            (p) => new DHParameter(0, p.d, p.a, degToRad(p.alpha))
        )

        const jointAngles = activeParams.map((p, index) => {
            let angle = p.theta;

            if (index === 2) {
                angle = -angle;
            }

            if (index === 3) {
                angle = angle + 180;
            }

            if (index === 4) {
                angle = angle + 180;
            }

            return degToRad(angle);
        })

        return computeForwardKinematics(paramsForMath, jointAngles)
    }, [dhParameters, dof])
}

// ------------------------------------------------------------
// Componente Principal
// ------------------------------------------------------------
export default function RobotArm() {
    const { dof, dhParameters, showFrames } = useRobotStore()
    const { matrices, positions } = useKinematics(dhParameters, dof)

    return (
        <group rotation={[-Math.PI / 2, 0, 0]}>

            <SolidLinks positions={positions} />

            {matrices.map((matrix4, index) => {
                const isBase = index === 0
                const isEndEffector = index === matrices.length - 1

                return (
                    <group key={index} matrix={matrix4} matrixAutoUpdate={false}>
                        {isEndEffector ? <Gripper /> : <JointSphere isBase={isBase} />}
                        {showFrames && <axesHelper args={[1.5]} />}
                    </group>
                )
            })}
        </group>
    )
}