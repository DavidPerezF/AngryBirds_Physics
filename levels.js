class LevelManager {
    constructor(physicsEngine, canvasWidth, canvasHeight) {
        this.physics = physicsEngine;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.currentLevel = 0;
        this.blocks = [];
        this.ground = null;
        this.leftWall = null;
    }
    
    /**
     * Crea un nivel específico
     * @param {number} levelNumber - Número del nivel (0, 1, 2)
     */
    createLevel(levelNumber = 0) {
        this.currentLevel = levelNumber;
        this.clearLevel();
        
        // Crear suelo
        this.ground = this.physics.createGround(
            this.canvasWidth / 2,
            this.canvasHeight - 10,
            this.canvasWidth,
            20
        );
        this.physics.addBody(this.ground);
        
        // Crear muro izquierdo
        this.leftWall = this.physics.createWall(
            10,
            this.canvasHeight / 2,
            20,
            this.canvasHeight
        );
        this.physics.addBody(this.leftWall);
        
        // Crear nivel según número
        switch (levelNumber) {
            case 0:
                this.createLevel1();
                break;
            case 1:
                this.createLevel2();
                break;
            case 2:
                this.createLevel3();
                break;
            default:
                this.createLevel1();
        }
    }
    
    /**
     * Crea el nivel 1: Torre simple
     */
    createLevel1() {
        const startX = this.canvasWidth * 0.7;
        const startY = this.canvasHeight - 80;
        const blockWidth = 40;
        const blockHeight = 40;
        
        // Crear torre de 4 filas x 3 columnas
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 3; col++) {
                const x = startX + col * blockWidth;
                const y = startY - row * blockHeight;
                const color = this.getBlockColor(row);
                
                const block = this.physics.createBox(x, y, blockWidth, blockHeight, {
                    render: {
                        fillStyle: color,
                        strokeStyle: '#654321',
                        lineWidth: 2
                    }
                });
                
                this.blocks.push(block);
                this.physics.addBody(block);
            }
        }
    }
    
    /**
     * Crea el nivel 2: Pirámide invertida
     */
    createLevel2() {
        const startX = this.canvasWidth * 0.65;
        const startY = this.canvasHeight - 80;
        const blockWidth = 40;
        const blockHeight = 40;
        const numRows = 5;
        
        // Crear pirámide invertida (5 filas, cada fila tiene menos bloques)
        for (let row = 0; row < numRows; row++) {
            const blocksInRow = numRows - row;
            const offsetX = (blocksInRow - 1) * blockWidth / 2;
            
            for (let col = 0; col < blocksInRow; col++) {
                const x = startX - offsetX + col * blockWidth;
                const y = startY - row * blockHeight;
                const color = this.getBlockColor(row);
                
                const block = this.physics.createBox(x, y, blockWidth, blockHeight, {
                    render: {
                        fillStyle: color,
                        strokeStyle: '#654321',
                        lineWidth: 2
                    }
                });
                
                this.blocks.push(block);
                this.physics.addBody(block);
            }
        }
    }
    
    /**
     * Crea el nivel 3: Múltiples torres
     */
    createLevel3() {
        const startY = this.canvasHeight - 80;
        const blockWidth = 40;
        const blockHeight = 40;
        
        // Torre izquierda: 3 filas x 2 columnas
        const tower1X = this.canvasWidth * 0.6;
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 2; col++) {
                const x = tower1X + col * blockWidth;
                const y = startY - row * blockHeight;
                const color = this.getBlockColor(row);
                
                const block = this.physics.createBox(x, y, blockWidth, blockHeight, {
                    render: {
                        fillStyle: color,
                        strokeStyle: '#654321',
                        lineWidth: 2
                    }
                });
                
                this.blocks.push(block);
                this.physics.addBody(block);
            }
        }
        
        // Torre central: 5 filas x 2 columnas
        const tower2X = this.canvasWidth * 0.75;
        for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 2; col++) {
                const x = tower2X + col * blockWidth;
                const y = startY - row * blockHeight;
                const color = this.getBlockColor(row);
                
                const block = this.physics.createBox(x, y, blockWidth, blockHeight, {
                    render: {
                        fillStyle: color,
                        strokeStyle: '#654321',
                        lineWidth: 2
                    }
                });
                
                this.blocks.push(block);
                this.physics.addBody(block);
            }
        }
        
        // Torre derecha: 2 filas x 2 columnas
        const tower3X = this.canvasWidth * 0.9;
        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 2; col++) {
                const x = tower3X + col * blockWidth;
                const y = startY - row * blockHeight;
                const color = this.getBlockColor(row);
                
                const block = this.physics.createBox(x, y, blockWidth, blockHeight, {
                    render: {
                        fillStyle: color,
                        strokeStyle: '#654321',
                        lineWidth: 2
                    }
                });
                
                this.blocks.push(block);
                this.physics.addBody(block);
            }
        }
    }
    
    /**
     * Obtiene el color de un bloque según su fila
     * @param {number} row - Número de fila
     * @returns {string} Color hexadecimal
     */
    getBlockColor(row) {
        const colors = ['#8B4513', '#CD853F', '#DEB887', '#D2691E', '#A0522D'];
        return colors[row % colors.length];
    }
    
    /**
     * Limpia el nivel anterior
     */
    clearLevel() {
        // Eliminar todos los bloques
        this.blocks.forEach(block => {
            this.physics.removeBody(block);
        });
        this.blocks = [];
        
        // Eliminar suelo y muro si existen
        if (this.ground) {
            this.physics.removeBody(this.ground);
            this.ground = null;
        }
        
        if (this.leftWall) {
            this.physics.removeBody(this.leftWall);
            this.leftWall = null;
        }
    }
    
    /**
     * Limpia bloques que han caído fuera del canvas
     */
    cleanupFallenBlocks() {
        const blocksToRemove = [];
        
        this.blocks.forEach((block, index) => {
            // Verificar si el bloque está fuera del canvas (más de 100px)
            if (block.position.y > this.canvasHeight + 100) {
                blocksToRemove.push(block);
            }
        });
        
        // Eliminar bloques caídos
        blocksToRemove.forEach(block => {
            this.physics.removeBody(block);
            const index = this.blocks.indexOf(block);
            if (index > -1) {
                this.blocks.splice(index, 1);
            }
        });
    }
    
    /**
     * Verifica si todos los bloques han sido destruidos
     * @returns {boolean} True si no quedan bloques
     */
    areAllBlocksDestroyed() {
        return this.blocks.length === 0;
    }
    
    /**
     * Obtiene el número de bloques restantes
     * @returns {number} Cantidad de bloques restantes
     */
    getRemainingBlocks() {
        return this.blocks.length;
    }
}
