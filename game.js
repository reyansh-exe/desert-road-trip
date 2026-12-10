const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let carX = 178;
let dashOffset = 0;
const keys = {};
let rocks = [];
let spawnTimer = 0;
let gameOver = false;
let elapsedFrames = 0;
let score = 0;

window.addEventListener('keydown', (e) => {
   keys[e.key.toLowerCase()] = true;
});
window.addEventListener('keyup', (e) => {
   keys[e.key.toLowerCase()] = false;
});

function drawCar(x) {
   ctx.save();

   ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
   ctx.fillRect(x - 3, 512, 34, 34);

   ctx.fillStyle = '#111111';
   ctx.fillRect(x - 5, 509, 6, 12);
   ctx.fillRect(x + 27, 509, 6, 12);
   ctx.fillRect(x - 5, 529, 6, 12);
   ctx.fillRect(x + 27, 529, 6, 12);

   ctx.fillStyle = '#b51e1e';
   ctx.beginPath();
   ctx.moveTo(x + 2, 500);
   ctx.lineTo(x + 26, 500);
   ctx.quadraticCurveTo(x + 30, 500, x + 30, 504);
   ctx.lineTo(x + 30, 536);
   ctx.quadraticCurveTo(x + 30, 540, x + 26, 540);
   ctx.lineTo(x + 2, 540);
   ctx.quadraticCurveTo(x - 2, 540, x - 2, 536);
   ctx.lineTo(x - 2, 504);
   ctx.quadraticCurveTo(x - 2, 500, x + 2, 500);
   ctx.closePath();
   ctx.fill();

   ctx.fillStyle = '#d22d2d';
   ctx.fillRect(x + 1, 503, 26, 4);
   ctx.fillStyle = '#ff5555';
   ctx.fillRect(x + 2, 503, 5, 2);

   ctx.fillStyle = '#7ec8e3';
   ctx.beginPath();
   ctx.moveTo(x + 4, 493);
   ctx.lineTo(x + 24, 493);
   ctx.lineTo(x + 27, 501);
   ctx.lineTo(x + 1, 501);
   ctx.closePath();
   ctx.fill();

   ctx.fillStyle = '#bcecff';
   ctx.fillRect(x + 5, 494, 7, 6);
   ctx.fillStyle = '#4d6f78';
   ctx.fillRect(x + 13, 493, 2, 8);

   ctx.fillStyle = '#ffdd55';
   ctx.fillRect(x + 1, 505, 5, 3);
   ctx.fillRect(x + 22, 505, 5, 3);
   ctx.fillStyle = '#8a1111';
   ctx.fillRect(x + 1, 534, 5, 3);
   ctx.fillRect(x + 22, 534, 5, 3);

   ctx.restore();
}

function loop() {
   if (keys['a'] || keys['d']) {
      carX += keys['d'] ? 5 : -5;
   }

   if (gameOver) return;

   elapsedFrames++;
   score = Math.floor(elapsedFrames / 60);
   const difficultyLevel = Math.floor(elapsedFrames / 600);
   const spawnInterval = Math.max(18, 55 - difficultyLevel * 4);
   const rockSpeed = Math.min(12, 6 + difficultyLevel * 0.6);

   // Rocks appear faster and move quicker as the game progresses.
   spawnTimer++;
   if (spawnTimer > spawnInterval) {
      const rockX = 110 + Math.random() * 150;
      rocks.push({ x: rockX, y: -30, w: 30, h: 24 });
      spawnTimer = 0;
   }

   if (carX < 100) carX = 100;
   if (carX > 294) carX = 294;

   ctx.fillStyle = 'sandybrown';
   ctx.fillRect(0, 0, 400, 600);

   // 1. Gray road
   ctx.fillStyle = '#333333';
   ctx.fillRect(100, 0, 200, 600);

   // 2. White lines
   ctx.fillStyle = 'white';
   ctx.fillRect(100, 0, 6, 600);
   ctx.fillRect(290, 0, 6, 600);

   // 3. Yellow center line (scrolling)
   dashOffset = (dashOffset + 6) % 60;
   ctx.fillStyle = 'gold';
   for (let y = -60 + dashOffset; y < 600; y += 60) {
      ctx.fillRect(197, y, 6, 30);
   }

   ctx.fillStyle = 'white';
   ctx.font = '20px Arial';
   ctx.fillText(`Score: ${score}`, 15, 30);

   // 4. Draw car
   drawCar(carX);

   // 5. Move, draw, and check collision for rocks
   for (let i = rocks.length - 1; i >= 0; i--) {
      const rock = rocks[i];
      rock.y += rockSpeed;

      ctx.fillStyle = 'gray';
      ctx.fillRect(rock.x, rock.y, rock.w, rock.h);
      ctx.fillStyle = 'black';
      ctx.fillRect(rock.x + 5, rock.y + 5, rock.w - 10, rock.h - 10);

      const hit = carX < rock.x + rock.w &&
         carX + 20 > rock.x &&
         500 < rock.y + rock.h &&
         540 > rock.y;

      if (hit) {
         gameOver = true;
         ctx.fillStyle = 'black';
         ctx.font = '30px Arial';
         ctx.fillText('Game Over', 120, 300);
         ctx.font = '20px Arial';
         ctx.fillText(`Final Score: ${score}`, 125, 335);
      }

      if (rock.y > 600) {
         rocks.splice(i, 1);
      }
   }

   if (!gameOver) {
      requestAnimationFrame(loop);
   }
}

loop();

ctx.fillStyle = 'black';
ctx.font = '30px Arial';
ctx.fillText('Press A/D to move', 80, 300);
 ScrollTimeline = new ScrollTimeline({
   source: document.scrollingElement,
   orientation: 'block',
   scrollOffsets: [CSS.percent(0), CSS.percent(100)],
});

