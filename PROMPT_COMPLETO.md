# 🎯 Prompt Completo para Recrear el Juego Slingshot Physics Game

## Descripción General

Crea una Web App completa de un juego 2D de física estilo Angry Birds, donde el jugador utiliza una resortera (slingshot) para lanzar proyectiles y derribar estructuras de bloques. El juego debe ejecutarse completamente en el navegador usando HTML, CSS y JavaScript moderno con Matter.js como motor de física.

## Estructura de Archivos Requerida

El proyecto debe tener los siguientes archivos:
- `index.html` - Estructura HTML principal
- `styles.css` - Estilos CSS modernos y responsivos
- `physics.js` - Motor de física y utilidades Matter.js
- `levels.js` - Sistema de niveles y estructuras
- `game.js` - Lógica principal del juego

## Especificaciones Técnicas Detalladas

### 1. HTML (index.html)

**Estructura:**
- Contenedor principal con clase `game-container`
- Header con título "🎯 Slingshot Physics Game"
- Estadísticas del juego:
  - Contador de disparos con id `shots-count` (inicialmente muestra "0")
  - Botón de reinicio con id `reset-btn` y texto "🔄 Reiniciar Nivel"
- Área de juego (`game-area`) con:
  - Canvas con id `game-canvas`
  - Panel de instrucciones flotante en la esquina superior derecha con instrucciones de juego
- Scripts en orden:
  1. Matter.js desde CDN: `https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js`
  2. `physics.js`
  3. `levels.js`
  4. `game.js`

### 2. CSS (styles.css)

**Diseño Visual:**
- Fondo del body: gradiente púrpura (`linear-gradient(135deg, #667eea 0%, #764ba2 100%)`)
- Contenedor del juego: fondo blanco, bordes redondeados (20px), sombra pronunciada
- Header: gradiente púrpura igual al fondo, texto blanco, padding 20px 30px
- Título: tamaño 2rem, peso 700
- Estadísticas: fondo semitransparente blanco (rgba(255, 255, 255, 0.2)), bordes redondeados
- Contador de disparos: fondo blanco, color púrpura (#667eea), padding 5px 15px, tamaño 1.2rem
- Botón de reinicio: fondo blanco, color púrpura, hover con transformación y sombra
- Área de juego: gradiente de cielo a tierra (`linear-gradient(to bottom, #87CEEB 0%, #E0F6FF 50%, #90EE90 100%)`)
- Canvas: ancho y alto 100%, cursor crosshair
- Instrucciones: fondo blanco semitransparente (rgba(255, 255, 255, 0.95)), posición absoluta top-right, sombra
- Diseño responsivo para pantallas menores a 768px

### 3. Motor de Física (physics.js)

**Clase PhysicsEngine:**

**Constructor:**
- Crear motor Matter.js: `Matter.Engine.create()`
- Configurar gravedad: `gravity.y = 1`, `gravity.scale = 0.001`
- Contexto de renderizado inicializado como `null`
- Configuración de física:
  - `groundFriction: 0.8`
  - `airFriction: 0.01`
  - `restitution: 0.4`
  - `blockDensity: 0.001`

**Métodos Requeridos:**

1. `initRenderer(ctx)` - Inicializa el contexto 2D del canvas (NO usar Matter.Render)

2. `render()` - Renderizado manual de todos los cuerpos:
   - Obtener todos los cuerpos con `Matter.Composite.allBodies(this.world)`
   - Para círculos: usar `body.circleRadius` y dibujar con `ctx.arc()`
   - Para polígonos: usar `body.vertices` y dibujar polígono
   - Aplicar `fillStyle`, `strokeStyle` y `lineWidth` desde `body.render`

3. `createBox(x, y, width, height, options = {})`:
   - Crear rectángulo con `Matter.Bodies.rectangle()`
   - Aplicar configuraciones por defecto de fricción, restitución, densidad
   - Color por defecto: `#8B4513`, stroke: `#654321`, lineWidth: 2
   - Permitir sobrescribir con `options`

4. `createCircle(x, y, radius, options = {})`:
   - Crear círculo con `Matter.Bodies.circle()`
   - Aplicar configuraciones por defecto
   - Color por defecto: `#FF6B6B`, stroke: `#C92A2A`, lineWidth: 2

5. `createGround(x, y, width, height)`:
   - Crear rectángulo estático (isStatic: true)
   - Color: `#90EE90`, stroke: `#228B22`

6. `createWall(x, y, width, height)`:
   - Crear rectángulo estático
   - Color: `#654321`, stroke: `#3E2723`

7. `update()` - Actualizar motor: `Matter.Engine.update(this.engine)`

8. `addBody(bodies)` - Agregar al mundo: `Matter.World.add(this.world, bodies)`

9. `removeBody(bodies)` - Eliminar del mundo: `Matter.World.remove(this.world, bodies)`

10. `isBodySleeping(body)` - Verificar si está en reposo:
    - Verificar `body.sleeping` o velocidades menores a 0.1

### 4. Sistema de Niveles (levels.js)

**Clase LevelManager:**

**Constructor:**
- Recibir `physicsEngine`, `canvasWidth`, `canvasHeight`
- `currentLevel = 0`
- `blocks = []` (array de bloques)
- `ground = null`
- `leftWall = null`

**Métodos Requeridos:**

1. `createLevel(levelNumber = 0)`:
   - Limpiar nivel anterior con `clearLevel()`
   - Crear suelo: posición `(canvasWidth/2, canvasHeight - 10)`, tamaño `(canvasWidth, 20)`
   - Crear muro izquierdo: posición `(10, canvasHeight/2)`, tamaño `(20, canvasHeight)`
   - Switch para crear niveles según número:
     - case 0: `createLevel1()`
     - case 1: `createLevel2()`
     - case 2: `createLevel3()`
     - default: `createLevel1()`

2. `createLevel1()` - Torre simple:
   - Posición inicial: `startX = canvasWidth * 0.7`, `startY = canvasHeight - 80`
   - Tamaño de bloques: `blockWidth = 40`, `blockHeight = 40`
   - Crear torre de 4 filas x 3 columnas
   - Usar `getBlockColor(row)` para colores

3. `createLevel2()` - Pirámide invertida:
   - Posición inicial: `startX = canvasWidth * 0.65`, `startY = canvasHeight - 80`
   - Tamaño de bloques: 40x40
   - 5 filas, cada fila tiene menos bloques (pirámide invertida)
   - Calcular offsetX para centrar cada fila

4. `createLevel3()` - Múltiples torres:
   - Torre izquierda: `tower1X = canvasWidth * 0.6`, 3 filas x 2 columnas
   - Torre central: `tower2X = canvasWidth * 0.75`, 5 filas x 2 columnas
   - Torre derecha: `tower3X = canvasWidth * 0.9`, 2 filas x 2 columnas

5. `getBlockColor(row)`:
   - Array de colores: `['#8B4513', '#CD853F', '#DEB887', '#D2691E', '#A0522D']`
   - Retornar color según `row % colors.length`

6. `clearLevel()`:
   - Eliminar todos los bloques del array
   - Eliminar suelo y muro izquierdo si existen
   - Limpiar referencias

7. `cleanupFallenBlocks()`:
   - Filtrar bloques que han caído más de 100px fuera del canvas
   - Eliminar del mundo físico

8. `areAllBlocksDestroyed()` - Retornar `blocks.length === 0`

9. `getRemainingBlocks()` - Retornar `blocks.length`

### 5. Lógica Principal del Juego (game.js)

**Clase SlingshotGame:**

**Constructor - Inicialización:**
- Obtener canvas y contexto 2D
- Llamar `setupCanvas()` para configurar dimensiones
- Crear instancias: `PhysicsEngine`, `LevelManager`
- Estado del juego:
  - `shotsCount = 0`
  - `isDragging = false`
  - `isProjectileLaunched = false`
  - `projectile = null`
  - **Posiciones de resortera (IMPORTANTE):**
    - `slingshotBase = { x: 165, y: canvasHeight - 100 }`
    - `slingshotLeft = { x: 135, y: canvasHeight - 80 }`
    - `slingshotRight = { x: 195, y: canvasHeight - 80 }`
  - `dragStart = null`
  - `dragCurrent = null`
- **Configuración de resortera:**
  - `maxPullDistance = 300` (distancia máxima de estiramiento)
  - `powerMultiplier = 0.25` (multiplicador de potencia base)
- Obtener referencias DOM: `shots-count`, `reset-btn`
- Configurar event listeners
- Crear nivel inicial (nivel 0)
- Iniciar `gameLoop()`

**Métodos Requeridos:**

1. `setupCanvas()`:
   - Obtener dimensiones del contenedor padre
   - Establecer ancho y alto del canvas
   - Listener de resize para ajustar dimensiones y posiciones Y de resortera

2. `setupEventListeners()`:
   - `mousedown` en canvas → `onMouseDown()`
   - `mousemove` en canvas → `onMouseMove()`
   - `mouseup` en canvas → `onMouseUp()`
   - `click` en botón reset → `resetLevel()`

3. `onMouseDown(e)`:
   - Si hay proyectil lanzado, retornar
   - Obtener posición del mouse relativa al canvas
   - Calcular distancia desde `slingshotBase`
   - Si distancia < 80px, iniciar arrastre:
     - `isDragging = true`
     - Guardar posición inicial y actual
     - Si no existe proyectil, crear uno con `createProjectile()`

4. `onMouseMove(e)`:
   - Si no está arrastrando o ya fue lanzado, retornar
   - Obtener posición del mouse
   - Calcular distancia desde `slingshotBase`
   - Si distancia > `maxPullDistance`, limitar al máximo manteniendo ángulo
   - Actualizar posición del proyectil con `Matter.Body.setPosition()`

5. `onMouseUp(e)`:
   - Si no está arrastrando o ya fue lanzado, retornar
   - Calcular vector de dirección: `dx = slingshotBase.x - dragCurrent.x`, `dy = slingshotBase.y - dragCurrent.y`
   - Calcular distancia
   - **Cálculo de potencia ajustada:**
     - `powerFactor = Math.min(distance / maxPullDistance, 1)`
     - `adjustedMultiplier = powerMultiplier * (0.7 + powerFactor * 0.6)` (rango 0.7x a 1.3x)
   - Hacer proyectil dinámico: `Matter.Body.setStatic(projectile, false)`
   - Aplicar velocidad: `velocityX = dx * adjustedMultiplier`, `velocityY = dy * adjustedMultiplier`
   - Marcar como lanzado, incrementar contador, actualizar DOM

6. `createProjectile()`:
   - Radio: 15px
   - Crear círculo en posición `slingshotBase` con color `#FF6B6B`
   - Densidad: 0.001, fricción aire: 0.01, restitución: 0.6
   - Hacer estático inicialmente
   - Agregar al mundo físico

7. `drawSlingshot()`:
   - Dibujar poste izquierdo: triángulo desde `slingshotLeft` hasta el suelo
   - Dibujar poste derecho: triángulo desde `slingshotRight` hasta el suelo
   - Color: `#654321`, stroke: `#3E2723`, lineWidth: 3
   - Si hay proyectil y no está lanzado:
     - Dibujar banda izquierda: línea de `slingshotLeft` a posición del proyectil
     - Dibujar banda derecha: línea de `slingshotRight` a posición del proyectil
     - Color bandas: `#8B4513`, lineWidth: 4
     - Si está arrastrando:
       - Calcular potencia (0 a 1)
       - Dibujar línea de dirección punteada desde proyectil
       - Color dinámico: `rgba(255, ${255 - power * 200}, 0, 0.8)` (verde a rojo según potencia)
       - Longitud: `dx * 2, dy * 2`

8. `checkProjectileStopped()`:
   - Verificar si está en reposo con `isBodySleeping()`
   - Verificar si está fuera de límites (más de 100px fuera del canvas)
   - Retornar true si cumple alguna condición

9. `resetProjectile()`:
   - Eliminar proyectil del mundo físico
   - Limpiar referencias y estados

10. `resetLevel()`:
    - Limpiar proyectil
    - Reiniciar contador a 0
    - Recrear nivel actual

11. `updateShotsCount()`:
    - Actualizar texto del elemento `shots-count` en DOM

12. `gameLoop()`:
    - Actualizar física: `physics.update()`
    - Limpiar canvas: `ctx.clearRect(0, 0, canvasWidth, canvasHeight)`
    - Renderizar cuerpos físicos: `physics.render()`
    - Dibujar resortera: `drawSlingshot()`
    - Si proyectil se detuvo, esperar 2 segundos y resetear
    - Limpiar bloques caídos: `levelManager.cleanupFallenBlocks()`
    - Continuar loop con `requestAnimationFrame()`

**Inicialización:**
- Al cargar DOM: `document.addEventListener('DOMContentLoaded', () => { new SlingshotGame(); })`

## Características Específicas Implementadas

### Mecánicas de Física:
- ✅ Gravedad configurada (y: 1, scale: 0.001)
- ✅ Fricción del suelo: 0.8
- ✅ Fricción del aire: 0.01
- ✅ Restitución (rebote): 0.4
- ✅ Densidad de bloques: 0.001

### Sistema de Resortera:
- ✅ Posición base: x: 165, y: canvasHeight - 100
- ✅ Distancia máxima de estiramiento: 300px
- ✅ Multiplicador de potencia base: 0.25
- ✅ Potencia ajustada proporcionalmente (0.7x a 1.3x según distancia)
- ✅ Área de detección para agarrar: 80px de radio
- ✅ Indicador visual de dirección y potencia (línea punteada con color dinámico)

### Sistema de Niveles:
- ✅ 3 niveles diferentes:
  - Nivel 1: Torre simple (4 filas x 3 columnas)
  - Nivel 2: Pirámide invertida (5 filas decrecientes)
  - Nivel 3: Múltiples torres (3 torres de diferentes alturas)
- ✅ Colores variados por fila (5 colores marrones diferentes)
- ✅ Limpieza automática de bloques caídos
- ✅ Sistema de reinicio completo

### Interfaz:
- ✅ Contador de disparos visible
- ✅ Botón de reinicio funcional
- ✅ Instrucciones flotantes
- ✅ Diseño moderno con gradientes
- ✅ Responsive design

### Renderizado:
- ✅ Renderizado manual (NO usar Matter.Render)
- ✅ Soporte para círculos y polígonos
- ✅ Resortera dibujada sobre los cuerpos físicos
- ✅ Limpieza completa del canvas cada frame

## Notas Importantes

1. **NO usar Matter.Render** - Todo el renderizado debe ser manual con Canvas 2D
2. **Posiciones exactas**: La resortera está en x: 165 (no 150) - esto es importante
3. **Potencia ajustada**: El sistema calcula potencia proporcional basada en la distancia de estiramiento
4. **Reinicio automático**: El proyectil se reinicia automáticamente 2 segundos después de detenerse
5. **Limpieza de bloques**: Los bloques que caen fuera del canvas se eliminan automáticamente
6. **Eventos de mouse**: Solo se activan cuando el mouse está sobre el canvas

## Resultado Esperado

Un juego completamente funcional donde:
- El jugador puede hacer clic y arrastrar el proyectil desde la resortera
- Ver indicador visual de dirección y potencia mientras arrastra
- Lanzar proyectiles con física realista
- Derribar estructuras de bloques
- Ver contador de disparos
- Reiniciar el nivel cuando lo desee
- El proyectil se reinicia automáticamente después de cada disparo

---

**Este prompt contiene todos los detalles necesarios para recrear exactamente el juego tal como está implementado actualmente.**
