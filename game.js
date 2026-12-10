const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
   let carX = 178;
   let dashOffset = 0;
   const keys ={};
   letrock = [];
   let spwanTimer = 0;
   let gameOver = false;

   window.addEventListener('keydown', (e) => {
      keys[e.key.toLocaleLowerCase()] = true;
   });

   window.addEventListener('keyup', (e) => {
      keys[e.key.toLocaleLowerCase()] = false;
   });

function loop() {
   if (keys['a'] || keys['d']) {
      carX += (keys['d'] ? 5 : -5);
   }

if(gameOver) return
// spwan a new rock every ~55 frames
spwanTimer++;
if (spwanTimer > 55) {
   let rockX = 110 + Math.random() * 150;
   rock.push({ x: rockX, y: -30, w: 30, h: 24});
   spwanTimer = 0;
}

   if (carX < 100) carX = 100;
   if (carX > 294) carX = 294;

ctx.fillStyle = 'sandybrown';
ctx.fillRect(0, 0, 400,600);

// 1.gray Road
ctx.fillStyle = '#333333';
ctx.fillRect(100, 0, 200, 600);

// 2. white lines
ctx.fillStyle = 'white';
ctx.fillRect(100, 0, 6, 600);
ctx.fillRect(290, 0, 6, 600);

// 3. yello center line (scrolling
dashOffset = (dashOffset + 6) % 60;
ctx.strokeStyle = 'gold';
for (let y = -60 + dashOffset; y < 600; y += 60) {
   ctx.fillRect(197, y, 6, 30);
}

// 4. draw car
ctx.fillStyle = 'red';
ctx.fillRect(carX, 500, 20, 40);
ctx.fillStyle = 'lightblue';
ctx.fillRect(carX, 492, 20, 14);

requestAnimationFrame(loop);
}
loop();