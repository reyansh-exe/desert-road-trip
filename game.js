const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let carX = 178;
let dashOffset = 0;
const keys = {};
let rocks = [];
let spawnTimer = 0;
let gameOver = false;

window.addEventListener('keydown', (e) => {
   keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', (e) => {
   keys[e.key.toLowerCase()] = false;
});

function loop() {
   if (keys['a'] || keys['d']) {
      carX += keys['d'] ? 5 : -5;
   }

   if (gameOver) return;

   // Spawn a new rock every ~55 frames.
   spawnTimer++;
   if (spawnTimer > 55) {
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

   // 4. Draw car
   ctx.fillStyle = 'red';
   ctx.fillRect(carX, 500, 20, 40);
   ctx.fillStyle = 'lightblue';
   ctx.fillRect(carX, 492, 20, 14);

   // 5. Move, draw, and check collision for rocks
   for (let i = rocks.length - 1; i >= 0; i--) {
      const rock = rocks[i];
      rock.y += 6;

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