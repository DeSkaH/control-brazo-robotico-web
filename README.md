# Master Control DH - Simulador de Cinemática para Brazos Robóticos

Este proyecto es un simulador analítico y visualizador 3D en tiempo real para la configuración cinemática de brazos robóticos interactivos, basado en la teoría de matrices de transformación homogénea utilizando los parámetros de **Denavit-Hartenberg (DH)**.

La herramienta permite modelar robots desde 2 hasta 6 grados de libertad (GDL), ideal para auditar y validar cálculos analíticos universitarios frente a modelos mecánicos virtuales y físicos.

## 🚀 Características Actuales (Fase 1.0)

- **Modelado Dinámico de Componentes:** Configuración fluida de parámetros estructurales ($d_i, a_i, \alpha_i$) y articulares ($\theta_i$) mediante un panel de control avanzado.
- **Auditoría de Matrices en Cascada:** Visualización vertical completa de todas las matrices de transformación local ($A_1, A_2, A_3, \dots$) y cálculo en tiempo real de la transformación total acumulada ($T_n^0$) del efector final.
- **Entorno Gráfico 3D:** Renderizado tridimensional interactivo utilizando mallas físicas con acabados metálicos y vectores de referencia DH integrados.
- **Actuador Final Sincronizado:** Control global centralizado para la apertura y cierre simétrico de las pinzas (gripper) del robot.

## 🛠️ Tecnologías Utilizadas

- **Frontend Core:** React + Vite (Entorno rápido de desarrollo)
- **Gráficos 3D:** Three.js / React Three Fiber / @react-three/drei
- **Administración de Estado:** Zustand (Memoria global reactiva y centralizada)
- **Estilos:** CSS modular optimizado para interfaces de ingeniería
- **Despliegue:** Plataforma Surge

## ⚙️ Estructura del Proyecto

- `src/components/3d/`: Contiene el modelo renderizado del brazo (`RobotArm.jsx`) y las lógicas visuales.
- `src/components/ui/`: Componentes de interfaz como el panel de variables (`ControlPanel.jsx`) y el despliegue analítico (`MatrixDisplay.jsx`).
- `src/math/`: Motor de cálculo matemático para las matrices homogéneas cinemáticas.
- `src/store/`: Estado de Zustand para comunicar la interfaz de usuario con el renderizado 3D de forma síncrona.

## 🔮 Próximos Pasos (Fase 2.0 - Conexión Física)

El mapa de ruta para la siguiente versión del proyecto incluye:
1. **Módulo de Cinemática Inversa:** Resolución geométrica y numérica para el posicionamiento cartesiano del efector final.
2. **Puente de Comunicación Hardware:** Implementación de protocolos a través de **Web Serial API** (USB) o **WebSockets** (Wi-Fi) para transmitir los arreglos de ángulos calculados en tiempo real hacia un microcontrolador ESP32.
3. **Control de Servomotores Reales:** Sincronización del gemelo virtual con los movimientos de los actuadores físicos del brazo robótico.
