class SlingshotGame {
    constructor() {
        // Obtener canvas y contexto
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Configurar canvas
        this.setupCanvas();
        
        // Crear instancias
        this.physics = new PhysicsEngine();
        this.physics.initRenderer(this.ctx);
        
        this.levelManager = new LevelManager(
            this.physics,
            this.canvas.width,
            this.canvas.height
        );
        
        // Estado del juego
        this.shotsCount = 0;
        this.isDragging = false;
        this.isProjectileLaunched = false;
        this.projectile = null;
        
        // Posiciones de resortera (IMPORTANTE: x: 165)
        this.slingshotBase = {
            x: 165,
            y: this.canvas.height - 100
        };
        this.slingshotLeft = {
            x: 135,
            y: this.canvas.height - 80
        };
        this.slingshotRight = {
            x: 195,
            y: this.canvas.height - 80
        };
        
        this.dragStart = null;
        this.dragCurrent = null;
        
        // Configuración de resortera
        this.maxPullDistance = 300;
        this.powerMultiplier = 0.25;
        
        // Referencias DOM
        this.shotsCountElement = document.getElementById('shots-count');
        this.resetBtn = document.getElementById('reset-btn');
        
        // Configurar event listeners
        this.setupEventListeners();
        
        // Crear nivel inicial
        this.levelManager.createLevel(0);
        
        // Iniciar loop del juego
        this.projectileStopTimer = null;
        this.gameLoop();
    }
    
    /**
     * Configura las dimensiones del canvas
     */
    setupCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        
        // Listener para resize
        window.addEventListener('resize', () => {
            this.canvas.width = container.clientWidth;
            this.canvas.height = container.clientHeight;
            
            // Actualizar posiciones Y de la resortera
            this.slingshotBase.y = this.canvas.height - 100;
            this.slingshotLeft.y = this.canvas.height - 80;
            this.slingshotRight.y = this.canvas.height - 80;
            
            // Actualizar dimensiones del level manager
            this.levelManager.canvasWidth = this.canvas.width;
            this.levelManager.canvasHeight = this.canvas.height;
        });
    }
    
    /**
     * Configura los event listeners
     */
    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
        this.resetBtn.addEventListener('click', () => this.resetLevel());
    }
    
    /**
     * Maneja el evento mousedown
     * @param {MouseEvent} e - Evento del mouse
     */
    onMouseDown(e) {
        if (this.isProjectileLaunched) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        // Calcular distancia desde la base de la resortera
        const dx = mouseX - this.slingshotBase.x;
        const dy = mouseY - this.slingshotBase.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Si el clic está cerca de la resortera (80px de radio)
        if (distance < 80) {
            this.isDragging = true;
            this.dragStart = { x: mouseX, y: mouseY };
            this.dragCurrent = { x: mouseX, y: mouseY };
            
            // Crear proyectil si no existe
            if (!this.projectile) {
                this.createProjectile();
            }
        }
    }
    
    /**
     * Maneja el evento mousemove
     * @param {MouseEvent} e - Evento del mouse
     */
    onMouseMove(e) {
        if (!this.isDragging || this.isProjectileLaunched) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        // Calcular distancia desde la base de la resortera
        const dx = mouseX - this.slingshotBase.x;
        const dy = mouseY - this.slingshotBase.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Limitar distancia máxima manteniendo el ángulo
        if (distance > this.maxPullDistance) {
            const angle = Math.atan2(dy, dx);
            this.dragCurrent = {
                x: this.slingshotBase.x + Math.cos(angle) * this.maxPullDistance,
                y: this.slingshotBase.y + Math.sin(angle) * this.maxPullDistance
            };
        } else {
            this.dragCurrent = { x: mouseX, y: mouseY };
        }
        
        // Actualizar posición del proyectil
        if (this.projectile) {
            Matter.Body.setPosition(this.projectile, {
                x: this.dragCurrent.x,
                y: this.dragCurrent.y
            });
        }
    }
    
    /**
     * Maneja el evento mouseup
     * @param {MouseEvent} e - Evento del mouse
     */
    onMouseUp(e) {
        if (!this.isDragging || this.isProjectileLaunched) return;
        
        // Calcular vector de dirección
        const dx = this.slingshotBase.x - this.dragCurrent.x;
        const dy = this.slingshotBase.y - this.dragCurrent.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Calcular potencia ajustada
        const powerFactor = Math.min(distance / this.maxPullDistance, 1);
        const adjustedMultiplier = this.powerMultiplier * (0.7 + powerFactor * 0.6);
        
        // Hacer proyectil dinámico
        Matter.Body.setStatic(this.projectile, false);
        
        // Aplicar velocidad
        const velocityX = dx * adjustedMultiplier;
        const velocityY = dy * adjustedMultiplier;
        Matter.Body.setVelocity(this.projectile, {
            x: velocityX,
            y: velocityY
        });
        
        // Marcar como lanzado
        this.isProjectileLaunched = true;
        this.isDragging = false;
        
        // Incrementar contador
        this.shotsCount++;
        this.updateShotsCount();
    }
    
    /**
     * Crea un nuevo proyectil
     */
    createProjectile() {
        const radius = 15;
        this.projectile = this.physics.createCircle(
            this.slingshotBase.x,
            this.slingshotBase.y,
            radius,
            {
                density: 0.001,
                frictionAir: 0.01,
                restitution: 0.6,
                render: {
                    fillStyle: '#FF6B6B',
                    strokeStyle: '#C92A2A',
                    lineWidth: 2
                }
            }
        );
        
        // Hacer estático inicialmente
        Matter.Body.setStatic(this.projectile, true);
        
        // Agregar al mundo físico
        this.physics.addBody(this.projectile);
    }
    
    /**
     * Dibuja la resortera y las bandas
     */
    drawSlingshot() {
        // Dibujar poste izquierdo (triángulo)
        this.ctx.fillStyle = '#654321';
        this.ctx.strokeStyle = '#3E2723';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(this.slingshotLeft.x, this.slingshotLeft.y);
        this.ctx.lineTo(this.slingshotLeft.x - 10, this.canvas.height);
        this.ctx.lineTo(this.slingshotLeft.x + 10, this.canvas.height);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();
        
        // Dibujar poste derecho (triángulo)
        this.ctx.beginPath();
        this.ctx.moveTo(this.slingshotRight.x, this.slingshotRight.y);
        this.ctx.lineTo(this.slingshotRight.x - 10, this.canvas.height);
        this.ctx.lineTo(this.slingshotRight.x + 10, this.canvas.height);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();
        
        // Si hay proyectil y no está lanzado, dibujar bandas
        if (this.projectile && !this.isProjectileLaunched) {
            const projPos = this.projectile.position;
            
            // Banda izquierda
            this.ctx.strokeStyle = '#8B4513';
            this.ctx.lineWidth = 4;
            this.ctx.beginPath();
            this.ctx.moveTo(this.slingshotLeft.x, this.slingshotLeft.y);
            this.ctx.lineTo(projPos.x, projPos.y);
            this.ctx.stroke();
            
            // Banda derecha
            this.ctx.beginPath();
            this.ctx.moveTo(this.slingshotRight.x, this.slingshotRight.y);
            this.ctx.lineTo(projPos.x, projPos.y);
            this.ctx.stroke();
            
            // Si está arrastrando, dibujar indicador de dirección y potencia
            if (this.isDragging && this.dragCurrent) {
                const dx = this.slingshotBase.x - this.dragCurrent.x;
                const dy = this.slingshotBase.y - this.dragCurrent.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const power = Math.min(distance / this.maxPullDistance, 1);
                
                // Color dinámico: verde a rojo según potencia
                const red = 255;
                const green = 255 - power * 200;
                this.ctx.strokeStyle = `rgba(${red}, ${green}, 0, 0.8)`;
                this.ctx.lineWidth = 3;
                this.ctx.setLineDash([5, 5]);
                this.ctx.beginPath();
                this.ctx.moveTo(projPos.x, projPos.y);
                this.ctx.lineTo(projPos.x + dx * 2, projPos.y + dy * 2);
                this.ctx.stroke();
                this.ctx.setLineDash([]);
            }
        }
    }
    
    /**
     * Verifica si el proyectil se ha detenido
     * @returns {boolean} True si el proyectil está detenido
     */
    checkProjectileStopped() {
        if (!this.projectile || !this.isProjectileLaunched) return false;
        
        // Verificar si está en reposo
        if (this.physics.isBodySleeping(this.projectile)) {
            return true;
        }
        
        // Verificar si está fuera de límites (más de 100px fuera del canvas)
        if (this.projectile.position.x < -100 ||
            this.projectile.position.x > this.canvas.width + 100 ||
            this.projectile.position.y < -100 ||
            this.projectile.position.y > this.canvas.height + 100) {
            return true;
        }
        
        return false;
    }
    
    /**
     * Resetea el proyectil
     */
    resetProjectile() {
        if (this.projectile) {
            this.physics.removeBody(this.projectile);
            this.projectile = null;
        }
        this.isProjectileLaunched = false;
        this.isDragging = false;
        this.dragStart = null;
        this.dragCurrent = null;
        
        if (this.projectileStopTimer) {
            clearTimeout(this.projectileStopTimer);
            this.projectileStopTimer = null;
        }
    }
    
    /**
     * Reinicia el nivel
     */
    resetLevel() {
        this.resetProjectile();
        this.shotsCount = 0;
        this.updateShotsCount();
        this.levelManager.createLevel(this.levelManager.currentLevel);
    }
    
    /**
     * Actualiza el contador de disparos en el DOM
     */
    updateShotsCount() {
        if (this.shotsCountElement) {
            this.shotsCountElement.textContent = this.shotsCount;
        }
    }
    
    /**
     * Loop principal del juego
     */
    gameLoop() {
        // Actualizar física
        this.physics.update();
        
        // Limpiar canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Renderizar cuerpos físicos
        this.physics.render();
        
        // Dibujar resortera
        this.drawSlingshot();
        
        // Verificar si el proyectil se detuvo
        if (this.checkProjectileStopped()) {
            if (!this.projectileStopTimer) {
                this.projectileStopTimer = setTimeout(() => {
                    this.resetProjectile();
                }, 2000);
            }
        }
        
        // Limpiar bloques caídos
        this.levelManager.cleanupFallenBlocks();
        
        // Continuar loop
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Inicializar juego cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new SlingshotGame();
});
