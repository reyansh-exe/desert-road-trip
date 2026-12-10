const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let carX = 178;
let carVelocity = 0;
let steeringAngle = 0;
let dashOffset = 0;
const keys = {};
let rocks = [];
let spawnTimer = 0;
let traffic = [];
let trafficTimer = 0;
let gameOver = false;
let elapsedFrames = 0;
let score = 0;
const roadLeft = 100;
const roadRight = 300;
const carLeftOffset = 10;
const carRightOffset = 38;
const carTop = 493;
const carBottom = 540;
const carMinX = roadLeft + carLeftOffset;
const carMaxX = roadRight - carRightOffset;

window.addEventListener('keydown', (e) => {
   const key = e.key.toLowerCase();
   keys[key] = true;
   if (['a', 'd', 'arrowleft', 'arrowright'].includes(key)) {
      e.preventDefault();
   }
});
window.addEventListener('keyup', (e) => {
   const key = e.key.toLowerCase();
   keys[key] = false;
   if (['a', 'd', 'arrowleft', 'arrowright'].includes(key)) {
      e.preventDefault();
   }
});

function drawCar(x, angle) {
   ctx.save();
   ctx.translate(x + 14, 516);
   ctx.rotate(angle);
   ctx.translate(-(x + 14), -516);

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

function drawTrafficCar(x, y, color) {
   ctx.save();

   ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
   ctx.fillRect(x - 3, y + 6, 34, 36);

   ctx.fillStyle = '#111111';
   ctx.fillRect(x - 5, y + 8, 6, 12);
   ctx.fillRect(x + 27, y + 8, 6, 12);
   ctx.fillRect(x - 5, y + 28, 6, 12);
   ctx.fillRect(x + 27, y + 28, 6, 12);

   ctx.fillStyle = color;
   ctx.beginPath();
   ctx.moveTo(x + 2, y);
   ctx.lineTo(x + 26, y);
   ctx.quadraticCurveTo(x + 30, y, x + 30, y + 4);
   ctx.lineTo(x + 30, y + 44);
   ctx.quadraticCurveTo(x + 30, y + 48, x + 26, y + 48);
   ctx.lineTo(x + 2, y + 48);
   ctx.quadraticCurveTo(x - 2, y + 48, x - 2, y + 44);
   ctx.lineTo(x - 2, y + 4);
   ctx.quadraticCurveTo(x - 2, y, x + 2, y);
   ctx.closePath();
   ctx.fill();

   ctx.fillStyle = '#7ec8e3';
   ctx.fillRect(x + 1, y + 29, 26, 10);
   ctx.fillStyle = '#4d6f78';
   ctx.fillRect(x + 13, y + 29, 2, 10);

   ctx.fillStyle = '#ffdd55';
   ctx.fillRect(x + 1, y + 42, 5, 3);
   ctx.fillRect(x + 22, y + 42, 5, 3);
   ctx.fillStyle = '#8a1111';
   ctx.fillRect(x + 1, y + 3, 5, 3);
   ctx.fillRect(x + 22, y + 3, 5, 3);

   ctx.restore();
}

function loop() {
   const steeringDirection =
      (keys['d'] || keys['arrowright'] ? 1 : 0) -
      (keys['a'] || keys['arrowleft'] ? 1 : 0);

   if (steeringDirection !== 0) {
      carVelocity += steeringDirection * 0.7;
   } else {
      carVelocity *= 0.82;
      if (Math.abs(carVelocity) < 0.05) {
         carVelocity = 0;
      }
   }

   carVelocity = Math.max(-6, Math.min(6, carVelocity));
   carX += carVelocity;
   const targetSteeringAngle = Math.max(-0.08, Math.min(0.08, carVelocity * 0.035));
   steeringAngle += (targetSteeringAngle - steeringAngle) * 0.18;

   if (gameOver) return;

   elapsedFrames++;
   score = Math.floor(elapsedFrames / 60);
   const difficultyLevel = Math.floor(elapsedFrames / 450);
   const spawnInterval = Math.max(12, 45 - difficultyLevel * 5);
   const rockSpeed = Math.min(15, 7 + difficultyLevel * 0.8);
   const trafficInterval = Math.max(70, 170 - difficultyLevel * 12);
   const trafficSpeed = Math.min(11, 5 + difficultyLevel * 0.6);
   const trafficMistakeChance = Math.min(0.8, 0.45 + difficultyLevel * 0.08);

   // Rocks appear faster and move quicker as the game progresses.
   spawnTimer++;
   if (spawnTimer > spawnInterval) {
      const rockX = 110 + Math.random() * 150;
      rocks.push({ x: rockX, y: -30, w: 30, h: 24 });
      spawnTimer = 0;
   }

   trafficTimer++;
   if (trafficTimer > trafficInterval) {
      const lanes = [110, 175, 240];
      const colors = ['#2468d8', '#f0b323', '#35a66f', '#9b57d0'];
      const laneX = lanes[Math.floor(Math.random() * lanes.length)];
      traffic.push({
         x: laneX,
         y: -60,
         color: colors[Math.floor(Math.random() * colors.length)],
         laneX,
         targetX: laneX,
         driftVelocity: 0,
         mistakeTimer: 40 + Math.random() * 100,
         mistakeCount: 0,
         makesMistakes: Math.random() < trafficMistakeChance
      });
      trafficTimer = 0;
   }

   const previousX = carX;
   carX = Math.max(carMinX, Math.min(carMaxX, carX));
   if (carX !== previousX) {
      carVelocity = 0;
   }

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
   drawCar(carX, steeringAngle);

   // 5. Move, draw, and check collision for traffic
   for (let i = traffic.length - 1; i >= 0; i--) {
      const vehicle = traffic[i];
      vehicle.y += trafficSpeed;

      if (vehicle.makesMistakes) {
         vehicle.mistakeTimer--;
         if (vehicle.mistakeTimer <= 0 && vehicle.mistakeCount < 3) {
            if (vehicle.targetX === vehicle.laneX) {
               const possibleTargets = [
                  vehicle.laneX - 45,
                  vehicle.laneX + 45
               ].filter((target) => target >= carMinX && target <= carMaxX);
               vehicle.targetX = possibleTargets[
                  Math.floor(Math.random() * possibleTargets.length)
               ];
            } else {
               vehicle.targetX = vehicle.laneX;
            }

            vehicle.mistakeCount++;
            vehicle.mistakeTimer = 70 + Math.random() * 100;
         }
      }

      vehicle.driftVelocity += (vehicle.targetX - vehicle.x) * 0.025;
      vehicle.driftVelocity *= 0.88;
      vehicle.driftVelocity = Math.max(-1.4, Math.min(1.4, vehicle.driftVelocity));
      vehicle.x += vehicle.driftVelocity;
      drawTrafficCar(vehicle.x, vehicle.y, vehicle.color);

      const hit = carX - carLeftOffset < vehicle.x + carRightOffset &&
         carX + carRightOffset > vehicle.x - carLeftOffset &&
         carTop < vehicle.y + 48 &&
         carBottom > vehicle.y;

      if (hit) {
         gameOver = true;
      }

      if (vehicle.y > 600) {
         traffic.splice(i, 1);
      }
   }

   // 6. Move, draw, and check collision for rocks
   for (let i = rocks.length - 1; i >= 0; i--) {
      const rock = rocks[i];
      rock.y += rockSpeed;

      ctx.fillStyle = 'gray';
      ctx.fillRect(rock.x, rock.y, rock.w, rock.h);
      ctx.fillStyle = 'black';
      ctx.fillRect(rock.x + 5, rock.y + 5, rock.w - 10, rock.h - 10);

      const hit = carX - carLeftOffset < rock.x + rock.w &&
         carX + carRightOffset > rock.x &&
         carTop < rock.y + rock.h &&
         carBottom > rock.y;

      if (hit) {
         gameOver = true;
      }

      if (rock.y > 600) {
         rocks.splice(i, 1);
      }
   }

   if (gameOver) {
      ctx.fillStyle = 'black';
      ctx.font = '30px Arial';
      ctx.fillText('Game Over', 120, 300);
      ctx.font = '20px Arial';
      ctx.fillText(`Final Score: ${score}`, 125, 335);
   }

   if (!gameOver) {
      requestAnimationFrame(loop);
   }
}

loop();
