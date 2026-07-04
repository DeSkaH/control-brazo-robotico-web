// math/kinematics.js

import * as THREE from 'three'

/**
 * Convierte grados a radianes
 */
export const degToRad = (deg) => (deg * Math.PI) / 180

/**
 * Clase DHParameter
 */
export class DHParameter {
    constructor(theta, d, a, alpha) {
        this.theta = theta
        this.d = d
        this.a = a
        this.alpha = alpha
    }

    static fromDegrees(thetaDeg, d, a, alphaDeg) {
        return new DHParameter(degToRad(thetaDeg), d, a, degToRad(alphaDeg))
    }

    isValid() {
        return (
            typeof this.theta === 'number' && isFinite(this.theta) &&
            typeof this.d === 'number' && isFinite(this.d) &&
            typeof this.a === 'number' && isFinite(this.a) &&
            typeof this.alpha === 'number' && isFinite(this.alpha)
        )
    }
}

/**
 * Matriz DH (4x4) usando THREE.Matrix4
 */
export function computeDhMatrix(dh) {
    let theta = dh.theta
    let d = dh.d
    let a = dh.a
    let alpha = dh.alpha

    if (typeof theta !== 'number' || isNaN(theta) ||
        typeof d !== 'number' || isNaN(d) ||
        typeof a !== 'number' || isNaN(a) ||
        typeof alpha !== 'number' || isNaN(alpha)) {
        throw new Error(`Parámetros DH inválidos: theta=${theta}, d=${d}, a=${a}, alpha=${alpha}`)
    }

    const ct = Math.cos(theta)
    const st = Math.sin(theta)
    const ca = Math.cos(alpha)
    const sa = Math.sin(alpha)

    const m = new THREE.Matrix4()
    m.set(
        ct, -st * ca,  st * sa,  a * ct,
        st,  ct * ca, -ct * sa,  a * st,
        0,        sa,       ca,       d,
        0,         0,        0,       1
    )

    return { matrix: m, cosTheta: ct, sinTheta: st, cosAlpha: ca, sinAlpha: sa }
}

/**
 * Cinemática directa (devuelve matrices y posiciones)
 */
export function computeForwardKinematics(dhParams, jointAngles) {
    // Validaciones básicas
    if (!Array.isArray(dhParams)) {
        throw new Error('dhParams debe ser un arreglo')
    }
    if (!Array.isArray(jointAngles)) {
        throw new Error('jointAngles debe ser un arreglo')
    }

    // Validar ángulos
    for (let i = 0; i < jointAngles.length; i++) {
        if (typeof jointAngles[i] !== 'number' || isNaN(jointAngles[i]) || !isFinite(jointAngles[i])) {
            throw new Error(`jointAngles[${i}] inválido: ${jointAngles[i]}`)
        }
    }

    // Usar el mínimo de longitudes
    const numJoints = Math.min(dhParams.length, jointAngles.length)
    if (numJoints === 0) {
        const identity = new THREE.Matrix4().identity()
        const pos = new THREE.Vector3(0, 0, 0)
        return {
            matrices: [identity],
            localMatrices: [],
            positions: [pos],
            endEffectorMatrix: identity,
            endEffectorPosition: pos
        }
    }

    if (dhParams.length !== jointAngles.length) {
        console.warn(
            `⚠️ dhParams (${dhParams.length}) y jointAngles (${jointAngles.length}) difieren. Usando ${numJoints}.`
        )
    }

    // Construir parámetros válidos
    const validParams = []
    for (let i = 0; i < numJoints; i++) {
        const param = dhParams[i]
        const dh = new DHParameter(
            jointAngles[i],
            param.d !== undefined ? param.d : 0,
            param.a !== undefined ? param.a : 0,
            param.alpha !== undefined ? param.alpha : 0
        )
        if (!dh.isValid()) {
            throw new Error(`Parámetro DH[${i}] inválido: ${JSON.stringify(dh)}`)
        }
        validParams.push(dh)
    }

    // Multiplicación acumulativa
    // Multiplicación acumulativa
    const matrices = []
    const localMatrices = []
    const positions = []

    // CORRECCIÓN LITERAL: Volvemos a la identidad pura de DH.
    // Ahora Z_0 apunta hacia arriba matemáticamente, alineado con la teoría.
    let T = new THREE.Matrix4().identity()

    matrices.push(T.clone())
    positions.push(new THREE.Vector3(0, 0, 0))

    for (let i = 0; i < validParams.length; i++) {
        const { matrix: Ai } = computeDhMatrix(validParams[i])

        // Guardamos la matriz local individual (A_i)
        localMatrices.push(Ai.clone())

        if (!(Ai instanceof THREE.Matrix4)) {
            throw new Error(`Ai[${i}] no es THREE.Matrix4`)
        }
        T = T.clone().multiply(Ai)
        matrices.push(T.clone())

        // Extraer posición
        const pos = new THREE.Vector3()
        pos.setFromMatrixPosition(T)
        positions.push(pos)
    }

    // Exportamos todas las variables correctamente
    return {
        matrices,
        localMatrices,
        positions,
        endEffectorMatrix: matrices[matrices.length - 1],
        endEffectorPosition: positions[positions.length - 1]
    }
}

/**
 * Versión legacy (solo matrices)
 */
export function computeForwardKinematicsLegacy(dhParams, activeDof) {
    const jointAngles = Array.isArray(activeDof) ? activeDof : []
    const result = computeForwardKinematics(dhParams, jointAngles)
    return result.matrices
}