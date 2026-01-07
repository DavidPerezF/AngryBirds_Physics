class PhysicsEngine {
    constructor() {
        // Crear motor Matter.js
        this.engine = Matter.Engine.create();
        
        // Configurar gravedad
        this.engine.world.gravity.y = 1;
        this.engine.world.gravity.scale = 0.001;
        
        // Contexto de renderizado (se inicializa después)
        this.ctx = null;
        
        // Configuración de física
        this.config = {
            groundFriction: 0.8,
            airFriction: 0.01,
            restitution: 0.4,
            blockDensity: 0.001
        };
    }
    
    /**
     * Inicializa el contexto 2D del canvas
     * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas
     */
    initRenderer(ctx) {
        this.ctx = ctx;
    }
    
    /**
     * Renderiza manualmente todos los cuerpos físicos
     */
    render() {
        if (!this.ctx) return;
        
        const bodies = Matter.Composite.allBodies(this.engine.world);
        
        bodies.forEach(body => {
            if (!body.render || body.render.visible === false) return;
            
            // Configurar estilos desde body.render
            this.ctx.fillStyle = body.render.fillStyle || '#000';
            this.ctx.strokeStyle = body.render.strokeStyle || '#000';
            this.ctx.lineWidth = body.render.lineWidth || 1;
            
            // Dibujar según el tipo de cuerpo
            if (body.circleRadius) {
                // Círculo - usar transformaciones para rotación
                this.ctx.save();
                this.ctx.translate(body.position.x, body.position.y);
                this.ctx.rotate(body.angle);
                this.ctx.beginPath();
                this.ctx.arc(0, 0, body.circleRadius, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.stroke();
                this.ctx.restore();
            } else {
                // Polígono - los vértices ya están en coordenadas globales
                this.ctx.beginPath();
                this.ctx.moveTo(body.vertices[0].x, body.vertices[0].y);
                for (let i = 1; i < body.vertices.length; i++) {
                    this.ctx.lineTo(body.vertices[i].x, body.vertices[i].y);
                }
                this.ctx.closePath();
                this.ctx.fill();
                this.ctx.stroke();
            }
        });
    }
    
    /**
     * Crea un rectángulo (bloque)
     * @param {number} x - Posición X
     * @param {number} y - Posición Y
     * @param {number} width - Ancho
     * @param {number} height - Alto
     * @param {object} options - Opciones adicionales
     * @returns {Matter.Body} Cuerpo físico creado
     */
    createBox(x, y, width, height, options = {}) {
        const defaultOptions = {
            friction: this.config.groundFriction,
            frictionAir: this.config.airFriction,
            restitution: this.config.restitution,
            density: this.config.blockDensity,
            render: {
                fillStyle: '#8B4513',
                strokeStyle: '#654321',
                lineWidth: 2
            }
        };
        
        const finalOptions = Object.assign({}, defaultOptions, options);
        
        // Si se proporcionan opciones de render, combinarlas
        if (options.render) {
            finalOptions.render = Object.assign({}, defaultOptions.render, options.render);
        }
        
        return Matter.Bodies.rectangle(x, y, width, height, finalOptions);
    }
    
    /**
     * Crea un círculo (proyectil)
     * @param {number} x - Posición X
     * @param {number} y - Posición Y
     * @param {number} radius - Radio
     * @param {object} options - Opciones adicionales
     * @returns {Matter.Body} Cuerpo físico creado
     */
    createCircle(x, y, radius, options = {}) {
        const defaultOptions = {
            friction: this.config.groundFriction,
            frictionAir: this.config.airFriction,
            restitution: this.config.restitution,
            density: this.config.blockDensity,
            render: {
                fillStyle: '#FF6B6B',
                strokeStyle: '#C92A2A',
                lineWidth: 2
            }
        };
        
        const finalOptions = Object.assign({}, defaultOptions, options);
        
        // Si se proporcionan opciones de render, combinarlas
        if (options.render) {
            finalOptions.render = Object.assign({}, defaultOptions.render, options.render);
        }
        
        return Matter.Bodies.circle(x, y, radius, finalOptions);
    }
    
    /**
     * Crea el suelo estático
     * @param {number} x - Posición X
     * @param {number} y - Posición Y
     * @param {number} width - Ancho
     * @param {number} height - Alto
     * @returns {Matter.Body} Cuerpo físico del suelo
     */
    createGround(x, y, width, height) {
        return Matter.Bodies.rectangle(x, y, width, height, {
            isStatic: true,
            render: {
                fillStyle: '#90EE90',
                strokeStyle: '#228B22',
                lineWidth: 2
            }
        });
    }
    
    /**
     * Crea un muro estático
     * @param {number} x - Posición X
     * @param {number} y - Posición Y
     * @param {number} width - Ancho
     * @param {number} height - Alto
     * @returns {Matter.Body} Cuerpo físico del muro
     */
    createWall(x, y, width, height) {
        return Matter.Bodies.rectangle(x, y, width, height, {
            isStatic: true,
            render: {
                fillStyle: '#654321',
                strokeStyle: '#3E2723',
                lineWidth: 2
            }
        });
    }
    
    /**
     * Actualiza el motor de física
     */
    update() {
        Matter.Engine.update(this.engine);
    }
    
    /**
     * Agrega cuerpos al mundo físico
     * @param {Matter.Body|Array} bodies - Cuerpo(s) a agregar
     */
    addBody(bodies) {
        Matter.World.add(this.engine.world, bodies);
    }
    
    /**
     * Elimina cuerpos del mundo físico
     * @param {Matter.Body|Array} bodies - Cuerpo(s) a eliminar
     */
    removeBody(bodies) {
        Matter.World.remove(this.engine.world, bodies);
    }
    
    /**
     * Verifica si un cuerpo está en reposo
     * @param {Matter.Body} body - Cuerpo a verificar
     * @returns {boolean} True si está en reposo
     */
    isBodySleeping(body) {
        if (body.sleeping) return true;
        
        const speed = Math.sqrt(body.velocity.x * body.velocity.x + body.velocity.y * body.velocity.y);
        const angularSpeed = Math.abs(body.angularVelocity);
        
        return speed < 0.1 && angularSpeed < 0.1;
    }
    
    /**
     * Obtiene el mundo físico
     * @returns {Matter.World} Mundo físico
     */
    get world() {
        return this.engine.world;
    }
}
