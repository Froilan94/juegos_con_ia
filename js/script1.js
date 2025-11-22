// Juego de Plataforma tipo Mario
const MarioGame = (() => {
  let canvas, ctx;
  let animationId;
  let player, platforms, keys, gravity, coins, score;

  function init(container) {
    // Crear canvas
    canvas = document.createElement('canvas');
    canvas.id = 'mario-canvas';
    canvas.width = 800;
    canvas.height = 600;
    container.appendChild(canvas);
    ctx = canvas.getContext('2d');

    // Reiniciar variables
    score = 0;
    gravity = 0.5;
    keys = {};
    
    // Jugador
    player = {
      x: 50,
      y: 100,
      w: 30,
      h: 40,
      vx: 0,
      vy: 0,
      speed: 5,
      jumpPower: -12,
      grounded: false,
      color: '#e74c3c'
    };

    // Plataformas
    platforms = [
      { x: 0, y: 550, w: 800, h: 50, color: '#27ae60' },
      { x: 150, y: 450, w: 150, h: 20, color: '#8b4513' },
      { x: 400, y: 350, w: 150, h: 20, color: '#8b4513' },
      { x: 600, y: 250, w: 150, h: 20, color: '#8b4513' },
      { x: 300, y: 200, w: 100, h: 20, color: '#8b4513' }
    ];

    // Monedas
    coins = [
      { x: 200, y: 400, r: 10, collected: false },
      { x: 450, y: 300, r: 10, collected: false },
      { x: 650, y: 200, r: 10, collected: false },
      { x: 350, y: 150, r: 10, collected: false }
    ];

    // Event listeners
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Iniciar loop
    gameLoop();
  }

  function handleKeyDown(e) {
    keys[e.key] = true;
    if (e.key === ' ' && player.grounded) {
      player.vy = player.jumpPower;
      player.grounded = false;
    }
  }

  function handleKeyUp(e) {
    keys[e.key] = false;
  }

  function update() {
    // Movimiento horizontal
    if (keys['ArrowLeft'] || keys['a']) {
      player.vx = -player.speed;
    } else if (keys['ArrowRight'] || keys['d']) {
      player.vx = player.speed;
    } else {
      player.vx = 0;
    }

    // Aplicar gravedad
    player.vy += gravity;
    
    // Actualizar posición
    player.x += player.vx;
    player.y += player.vy;

    // Colisión con plataformas
    player.grounded = false;
    platforms.forEach(platform => {
      if (player.x + player.w > platform.x &&
          player.x < platform.x + platform.w &&
          player.y + player.h > platform.y &&
          player.y + player.h < platform.y + platform.h + player.vy) {
        player.y = platform.y - player.h;
        player.vy = 0;
        player.grounded = true;
      }
    });

    // Colisión con monedas
    coins.forEach(coin => {
      if (!coin.collected) {
        const dx = (player.x + player.w / 2) - coin.x;
        const dy = (player.y + player.h / 2) - coin.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < player.w / 2 + coin.r) {
          coin.collected = true;
          score += 10;
        }
      }
    });

    // Límites del canvas
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;
    if (player.y > canvas.height) {
      player.y = 100;
      player.x = 50;
      player.vy = 0;
    }
  }

  function draw() {
    // Fondo
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Nubes decorativas
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(100, 80, 30, 0, Math.PI * 2);
    ctx.arc(130, 80, 40, 0, Math.PI * 2);
    ctx.arc(160, 80, 30, 0, Math.PI * 2);
    ctx.fill();

    // Plataformas
    platforms.forEach(platform => {
      ctx.fillStyle = platform.color;
      ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.strokeRect(platform.x, platform.y, platform.w, platform.h);
    });

    // Monedas
    coins.forEach(coin => {
      if (!coin.collected) {
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, coin.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff8c00';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    // Jugador
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x, player.y, player.w, player.h);

    // Ojos del jugador
    ctx.fillStyle = '#fff';
    ctx.fillRect(player.x + 5, player.y + 10, 8, 8);
    ctx.fillRect(player.x + 17, player.y + 10, 8, 8);
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x + 8, player.y + 13, 3, 3);
    ctx.fillRect(player.x + 20, player.y + 13, 3, 3);

    // Score
    ctx.fillStyle = '#000';
    ctx.font = 'bold 24px Arial';
    ctx.fillText(`Puntos: ${score}`, 20, 40);
    
    // Instrucciones
    ctx.font = '16px Arial';
    ctx.fillText('Controles: Flechas o A/D + Espacio para saltar', 20, canvas.height - 20);
  }

  function gameLoop() {
    update();
    draw();
    animationId = requestAnimationFrame(gameLoop);
  }

  function destroy() {
    if (animationId) {
      cancelAnimationFrame(animationId);
    }
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
  }

  return { init, destroy };
})();