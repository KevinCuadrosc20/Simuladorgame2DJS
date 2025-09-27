const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'running';

const backgroundSound = new Audio('sounds/fondo.mp3');
const jumpSound = new Audio('sounds/salto.mp3');
const collisionSound = new Audio('sounds/efectocolision.mp3');
const gameOverSound = new Audio('sounds/gameover.mp3'); 
backgroundSound.loop = true;

let isColliding = false;

const jugador = {
    x: 100, y: 500, width: 40, height: 40, color: '#007bff',
    velocidadX: 4, vy: 0, gravedad: 0.5, fuerzaSalto: -13, enElSuelo: true     
};
const enemigo = {
    x: 700, y: 500, radius: 20, color: '#e74c3c', velocidad: 1.2
};
const decoracionRotativa = {
    x: canvas.width / 2, y: 150, width: 50, height: 50,
    color: '#f1c40f', angulo: 0, velocidadRotacion: 0.02
};

const sueloY = 540;

const teclasPulsadas = {};

document.addEventListener('keydown', function startMusic() {
    backgroundSound.play();
    document.removeEventListener('keydown', startMusic);
});

document.addEventListener('keydown', (e) => {
    if (gameState === 'gameOver' && e.key === 'Enter') {
        reiniciarJuego();
        return;
    }
    if (gameState === 'running') {
        teclasPulsadas[e.key] = true;
        if ((e.key === ' ' || e.key === 'ArrowUp') && jugador.enElSuelo) {
            jugador.vy = jugador.fuerzaSalto;
            jugador.enElSuelo = false;
            jumpSound.currentTime = 0;
            jumpSound.play();
        }
    }
});

document.addEventListener('keyup', (e) => {
    teclasPulsadas[e.key] = false;
});


function reiniciarJuego() {
    jugador.x = 100;
    jugador.y = 500;
    jugador.vy = 0;
    jugador.enElSuelo = true;
    enemigo.x = 700;
    enemigo.y = 500;
    decoracionRotativa.angulo = 0;
    isColliding = false;
    
    backgroundSound.currentTime = 0;
    backgroundSound.play();

    gameState = 'running';
}

function moverIA(entidad, destino){
    const dx = destino.x + destino.width / 2 - entidad.x;
    const dy = destino.y + destino.height / 2 - entidad.y;
    const distancia = Math.sqrt(dx * dx + dy * dy);
    if(distancia > 1){
       entidad.x += (dx / distancia) * entidad.velocidad;
       entidad.y += (dy / distancia) * entidad.velocidad; 
    }
}

function detectarColisionCirculoRectangulo(circulo, rect) {
    const puntoMasCercanoX = Math.max(rect.x, Math.min(circulo.x, rect.x + rect.width));
    const puntoMasCercanoY = Math.max(rect.y, Math.min(circulo.y, rect.y + rect.height));
    const distanciaX = circulo.x - puntoMasCercanoX;
    const distanciaY = circulo.y - puntoMasCercanoY;
    const distanciaCuadrada = (distanciaX * distanciaX) + (distanciaY * distanciaY);
    return distanciaCuadrada < (circulo.radius * circulo.radius);
}

function actualizar() {
    if (teclasPulsadas['ArrowLeft']) jugador.x -= jugador.velocidadX;
    if (teclasPulsadas['ArrowRight']) jugador.x += jugador.velocidadX;
    jugador.vy += jugador.gravedad;
    jugador.y += jugador.vy;
    if (jugador.y + jugador.height >= sueloY) {
        jugador.y = sueloY - jugador.height;
        jugador.vy = 0;
        jugador.enElSuelo = true;
    }
    moverIA(enemigo, jugador);

    const enColisionAhora = detectarColisionCirculoRectangulo(enemigo, jugador);
    if (enColisionAhora && !isColliding) {
        collisionSound.currentTime = 0;
        collisionSound.play();
        
        backgroundSound.pause();
        gameOverSound.play();
        
        isColliding = true;
        gameState = 'gameOver';
    }
    if (!enColisionAhora) isColliding = false;
    
    decoracionRotativa.angulo += decoracionRotativa.velocidadRotacion;
}


function dibujar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#888';
    ctx.fillRect(0, sueloY, canvas.width, canvas.height - sueloY);
    ctx.fillStyle = jugador.color;
    ctx.fillRect(jugador.x, jugador.y, jugador.width, jugador.height);
    dibujarCirculo(enemigo);
    dibujarObjetoRotativo(decoracionRotativa);

    if (gameState === 'gameOver') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = '70px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 40);
        ctx.font = '24px Arial';
        ctx.fillText('Presiona ENTER para reiniciar', canvas.width / 2, canvas.height / 2 + 20);
    }
}

function dibujarCirculo(objeto){ 
    ctx.beginPath(); 
    ctx.arc(objeto.x, objeto.y, objeto.radius, 0, Math.PI * 2); 
    ctx.fillStyle = objeto.color; 
    ctx.fill(); 
    ctx.closePath(); 
}

function dibujarObjetoRotativo(objeto){ 
    ctx.save(); 
    ctx.translate(objeto.x, objeto.y); 
    ctx.rotate(objeto.angulo); 
    ctx.fillStyle = objeto.color; 
    ctx.fillRect(-objeto.width / 2, -objeto.height / 2, objeto.width, objeto.height); 
    ctx.restore(); 
}


function loop() {
    if (gameState === 'running') {
        actualizar();
    }
    dibujar();
    requestAnimationFrame(loop);
}

loop();


