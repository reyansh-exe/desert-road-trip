const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const restartButton = document.getElementById('restart-button');
const mobileControls = document.querySelector('.mobile-controls');
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
ctx.scale(2, 1.5);
let carX = 178;
let carVelocity = 0;
let steeringAngle = 0;
let dashOffset = 0;
const keys = {};
let rocks = [];
let spawnTimer = 0;
let traffic = [];
let trafficTimer = 0;
let pickups = [];
let pickupTimer = 0;
let boostFrames = 0;
let companionFrames = 0;
let blurFrames = 0;
let gunFrames = 0;
let bullets = [];
let shootCooldown = 0;
let shieldFrames = 0;
let slowFrames = 0;
let crazyFrames = 0;
let savageFrames = 0;
let gameOver = false;
let elapsedFrames = 0;
let score = 0;
let explosionParticles = [];
let graceFrames = 180;
let animationFrameId = null;
const roadLeft = 96;
const roadRight = 304;
const carLeftOffset = 5;
const carRightOffset = 33;
const carTop = 493;
const carBottom = 540;
const carMinX = roadLeft + carLeftOffset;
const carMaxX = roadRight - carRightOffset;
function playSound(type) {
   const sounds = {
      shoot: {
         waveform: 'square',
         startFrequency: 440,
         endFrequency: 120,
         duration: 0.13,
         volume: 0.12
      },
      pickup: {
         waveform: 'triangle',
         startFrequency: 320,
         endFrequency: 880,
         duration: 0.2,
         volume: 0.15
      },
      crash: {
         waveform: 'sawtooth',
         startFrequency: 90,
         endFrequency: 35,
         duration: 0.35,
         volume: 0.22
      }
   };
   const sound = sounds[type];
   if (!sound) return;
   if (audioCtx.state === 'suspended') {
      audioCtx.resume();
   }
   const now = audioCtx.currentTime;
   const oscillator = audioCtx.createOscillator();
   const gain = audioCtx.createGain();
   oscillator.type = sound.waveform;
   oscillator.frequency.setValueAtTime(sound.startFrequency, now);
   oscillator.frequency.exponentialRampToValueAtTime(
      sound.endFrequency,
      now + sound.duration
   );
   gain.gain.setValueAtTime(0.0001, now);
   gain.gain.exponentialRampToValueAtTime(sound.volume, now + 0.005);
   gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + sound.duration
   );
   oscillator.connect(gain);
   gain.connect(audioCtx.destination);
   oscillator.start(now);
   oscillator.stop(now + sound.duration + 0.01);
}
const biomes = [
   {
      name: 'Golden Desert',
      ground: '#d79750',
      dune: '#efb768',
      shoulder: '#e8b878',
      road: '#343434',
      cactus: '#2e7938'
   },
   {
      name: 'Red Canyon',
      ground: '#b85f45',
      dune: '#d77a58',
      shoulder: '#cf8a65',
      road: '#30303a',
      cactus: '#5f8b47'
   },
   {
      name: 'Night Oasis',
      ground: '#384e60',
      dune: '#526b78',
      shoulder: '#5d7282',
      road: '#282933',
      cactus: '#58a374'
   }
];
window.addEventListener('keydown', (e) => {
   const key = e.key.toLowerCase();
   if (key === 'r' && gameOver) {
      restartGame();
      e.preventDefault();
      return;
   }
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
document.querySelectorAll('[data-control]').forEach((button) => {
   const controlKey = button.dataset.control;
   const releaseControl = () => {
      keys[controlKey] = false;
   };
   button.addEventListener('pointerdown', (e) => {
      keys[controlKey] = true;
      button.setPointerCapture(e.pointerId);
      e.preventDefault();
   });
   button.addEventListener('pointerup', releaseControl);
   button.addEventListener('pointercancel', releaseControl);
   button.addEventListener('lostpointercapture', releaseControl);
   button.addEventListener('contextmenu', (e) => e.preventDefault());
});
restartButton.addEventListener('click', restartGame);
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
function drawPickup(pickup) {
   ctx.save();
   ctx.translate(pickup.x, pickup.y);
   ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
   ctx.beginPath();
   ctx.arc(13, 15, 18, 0, Math.PI * 2);
   ctx.fill();
   if (pickup.type === 'boost') {
      ctx.fillStyle = '#f6c945';
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(4, 14);
      ctx.lineTo(12, 14);
      ctx.lineTo(8, 28);
      ctx.lineTo(23, 11);
      ctx.lineTo(15, 11);
      ctx.closePath();
      ctx.fill();
   } else if (pickup.type === 'companion') {
      ctx.fillStyle = '#f0b323';
      ctx.fillRect(5, 10, 17, 13);
      ctx.beginPath();
      ctx.arc(11, 8, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(8, 7, 2, 0, Math.PI * 2);
      ctx.arc(14, 7, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5b3219';
      ctx.fillRect(10, 11, 4, 3);
   } else if (pickup.type === 'gun') {
      ctx.fillStyle = '#48d7ff';
      ctx.fillRect(4, 9, 19, 9);
      ctx.fillRect(20, 11, 7, 5);
      ctx.fillRect(9, 18, 8, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(5, 10, 12, 3);
   } else if (pickup.type === 'shield') {
      ctx.fillStyle = '#65e6ff';
      ctx.beginPath();
      ctx.moveTo(13, 1);
      ctx.lineTo(25, 6);
      ctx.lineTo(23, 18);
      ctx.quadraticCurveTo(21, 25, 13, 29);
      ctx.quadraticCurveTo(5, 25, 3, 18);
      ctx.lineTo(1, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(11, 8, 4, 13);
      ctx.fillRect(7, 12, 12, 4);
   } else if (pickup.type === 'slow') {
      ctx.fillStyle = '#c792ff';
      ctx.beginPath();
      ctx.arc(13, 14, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(12, 5, 3, 10);
      ctx.fillRect(12, 14, 8, 3);
   } else if (pickup.type === 'crazy') {
      ctx.fillStyle = '#ff4fd8';
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(17, 9);
      ctx.lineTo(27, 6);
      ctx.lineTo(21, 14);
      ctx.lineTo(27, 22);
      ctx.lineTo(17, 19);
      ctx.lineTo(13, 29);
      ctx.lineTo(9, 19);
      ctx.lineTo(0, 22);
      ctx.lineTo(6, 14);
      ctx.lineTo(0, 6);
      ctx.lineTo(9, 9);
      ctx.closePath();
      ctx.fill();
   } else if (pickup.type === 'savage') {
      ctx.fillStyle = '#ff3b30';
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(18, 8);
      ctx.lineTo(27, 5);
      ctx.lineTo(23, 14);
      ctx.lineTo(27, 23);
      ctx.lineTo(18, 20);
      ctx.lineTo(13, 29);
      ctx.lineTo(8, 20);
      ctx.lineTo(0, 23);
      ctx.lineTo(4, 14);
      ctx.lineTo(0, 5);
      ctx.lineTo(9, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(11, 8, 4, 12);
      ctx.fillRect(8, 11, 10, 4);
   } else {
      ctx.fillStyle = '#8f4a28';
      ctx.fillRect(10, 3, 8, 5);
      ctx.fillStyle = '#d7a064';
      ctx.fillRect(7, 8, 14, 18);
      ctx.fillStyle = '#f5d6a8';
      ctx.fillRect(9, 11, 10, 5);
   }
   ctx.restore();
}
function drawBullet(bullet) {
   ctx.save();
   ctx.fillStyle = '#48d7ff';
   ctx.fillRect(bullet.x - 4, bullet.y, 8, 14);
   ctx.fillStyle = '#ffffff';
   ctx.fillRect(bullet.x - 2, bullet.y, 4, 10);
   ctx.restore();
}
function drawCompanion(x) {
   ctx.save();
   ctx.translate(x + 31, 548);
   ctx.fillStyle = '#f0b323';
   ctx.fillRect(0, 4, 15, 11);
   ctx.beginPath();
   ctx.arc(4, 2, 6, 0, Math.PI * 2);
   ctx.fill();
   ctx.fillStyle = '#5b3219';
   ctx.fillRect(2, 1, 3, 3);
   ctx.fillRect(8, 1, 3, 3);
   ctx.fillRect(5, 6, 4, 2);
   ctx.fillStyle = '#f0b323';
   ctx.fillRect(12, 8, 8, 3);
   ctx.restore();
}
function drawCactus(x, y, scale, color) {
   ctx.save();
   ctx.translate(x, y);
   ctx.scale(scale, scale);
   ctx.fillStyle = color;
   ctx.fillRect(-4, 0, 8, 32);
   ctx.fillRect(-14, 10, 11, 7);
   ctx.fillRect(-14, 10, 5, 15);
   ctx.fillRect(4, 16, 11, 7);
   ctx.fillRect(10, 16, 5, 15);
   ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
   ctx.fillRect(-2, 3, 2, 26);
   ctx.restore();
}
function drawBiomeEnvironment(biome) {
   ctx.fillStyle = biome.ground;
   ctx.fillRect(0, 0, 400, 600);
   ctx.fillStyle = biome.dune;
   for (let y = -80 + (elapsedFrames * 2) % 180; y < 650; y += 180) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(45, y - 28, 90, y);
      ctx.quadraticCurveTo(45, y + 22, 0, y);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(310, y + 65);
      ctx.quadraticCurveTo(355, y + 35, 400, y + 65);
      ctx.quadraticCurveTo(355, y + 92, 310, y + 65);
      ctx.fill();
   }
   const cactusOffset = (elapsedFrames * 2) % 160;
   for (let y = -160 + cactusOffset; y < 650; y += 160) {
      const row = Math.floor((y + 160) / 160);
      drawCactus(40 + (row % 2) * 12, y + 30, 0.9, biome.cactus);
      drawCactus(355 - (row % 2) * 10, y + 85, 1.1, biome.cactus);
   }
}
function drawRoad(biome) {
   ctx.fillStyle = biome.shoulder;
   ctx.fillRect(88, 0, 224, 600);
   const roadGradient = ctx.createLinearGradient(100, 0, 300, 0);
   roadGradient.addColorStop(0, '#2b2b2b');
   roadGradient.addColorStop(0.5, biome.road);
   roadGradient.addColorStop(1, '#2b2b2b');
   ctx.fillStyle = roadGradient;
   ctx.fillRect(96, 0, 208, 600);
   ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
   const textureOffset = dashOffset * 2 % 24;
   for (let y = -24 + textureOffset; y < 600; y += 24) {
      ctx.fillRect(112, y, 2, 9);
      ctx.fillRect(286, y + 12, 2, 9);
   }
   ctx.fillStyle = '#ffffff';
   ctx.fillRect(96, 0, 6, 600);
   ctx.fillRect(298, 0, 6, 600);
   ctx.fillStyle = '#f6c945';
   for (let y = -60 + dashOffset; y < 600; y += 60) {
      ctx.fillRect(197, y, 6, 30);
   }
}
function drawHud(biome) {
   ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
   ctx.fillRect(15, 12, 220, 88);
   ctx.fillStyle = '#ffffff';
   ctx.font = '20px Arial';
   ctx.fillText(`Score: ${score}`, 25, 34);
   ctx.fillStyle = '#f6c945';
   ctx.font = '16px Arial';
   ctx.fillText(biome.name, 25, 56);
   const activeEffects = [];
   if (boostFrames > 0) activeEffects.push('TURBO');
   if (companionFrames > 0) activeEffects.push('PAL');
   if (blurFrames > 0) activeEffects.push('WOBBLY');
   if (gunFrames > 0) activeEffects.push('BLASTER');
   if (shieldFrames > 0) activeEffects.push('SHIELD');
   if (slowFrames > 0) activeEffects.push('SLOW');
   if (crazyFrames > 0) activeEffects.push('CRAZY');
   if (savageFrames > 0) activeEffects.push('SAVAGE');
   if (activeEffects.length > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '14px Arial';
      ctx.fillText(activeEffects.join(' | '), 25, 78);
   }
}
function createExplosion(x, y) {
   explosionParticles = [];
   const colors = ['#ffdd55', '#ff8c00', '#ff3b30', '#ffffff'];
   for (let i = 0; i < 32; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5;
      explosionParticles.push({
         x,
         y,
         vx: Math.cos(angle) * speed,
         vy: Math.sin(angle) * speed,
         radius: 2 + Math.random() * 5,
         color: colors[Math.floor(Math.random() * colors.length)]
      });
   }
}
function drawExplosion() {
   ctx.save();
   for (const particle of explosionParticles) {
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(
         particle.x + particle.vx * 2,
         particle.y + particle.vy * 2,
         particle.radius,
         0,
         Math.PI * 2
      );
      ctx.fill();
   }
   ctx.restore();
}
function drawGameOverScreen() {
   ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
   ctx.fillRect(0, 0, 400, 600);
   ctx.fillStyle = '#222222';
   ctx.fillRect(55, 205, 290, 190);
   ctx.strokeStyle = '#f0b323';
   ctx.lineWidth = 3;
   ctx.strokeRect(55, 205, 290, 190);
   ctx.textAlign = 'center';
   ctx.fillStyle = '#ff4a4a';
   ctx.font = 'bold 36px Arial';
   ctx.fillText('GAME OVER', 200, 260);
   ctx.fillStyle = '#ffffff';
   ctx.font = '24px Arial';
   ctx.fillText(`Final Score: ${score}`, 200, 310);
   ctx.font = '18px Arial';
   ctx.fillText('Press R or tap Restart', 200, 370);
   ctx.textAlign = 'left';
}
function restartGame() {
   carX = 178;
   carVelocity = 0;
   steeringAngle = 0;
   dashOffset = 0;
   rocks = [];
   spawnTimer = 0;
   traffic = [];
   trafficTimer = 0;
   pickups = [];
   pickupTimer = 0;
   boostFrames = 0;
   companionFrames = 0;
   blurFrames = 0;
   gunFrames = 0;
   bullets = [];
   shootCooldown = 0;
   shieldFrames = 0;
   slowFrames = 0;
   crazyFrames = 0;
   savageFrames = 0;
   gameOver = false;
   elapsedFrames = 0;
   score = 0;
   explosionParticles = [];
   graceFrames = 180;
   mobileControls.classList.remove('game-over');
   canvas.style.filter = 'none';
   Object.keys(keys).forEach((key) => {
      keys[key] = false;
   });
   if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
   }
   animationFrameId = requestAnimationFrame(loop);
}
function loop() {
   const steeringDirection =
      (keys['d'] || keys['arrowright'] ? 1 : 0) -
      (keys['a'] || keys['arrowleft'] ? 1 : 0);
   const steeringSpeed = 2.5;
   carVelocity = steeringDirection * steeringSpeed;
   carX += carVelocity;
   const targetSteeringAngle = Math.max(-0.08, Math.min(0.08, carVelocity * 0.035));
   steeringAngle = targetSteeringAngle;
   if (gameOver) return;
   elapsedFrames++;
   score = Math.floor(elapsedFrames / 60);
   const difficultyLevel = Math.floor(elapsedFrames / 450);
   const spawnInterval = Math.max(12, 43 - difficultyLevel * 5);
   const baseRockSpeed = Math.min(15, 7 + difficultyLevel * 0.8);
   const rockSpeed = slowFrames > 0 ? baseRockSpeed * 0.55 : baseRockSpeed;
   const trafficInterval = Math.max(70, 165 - difficultyLevel * 12);
   const baseTrafficSpeed = Math.min(11, 5 + difficultyLevel * 0.6);
   const trafficSpeed = slowFrames > 0 ? baseTrafficSpeed * 0.55 : baseTrafficSpeed;
   const trafficMistakeChance = Math.min(0.8, 0.45 + difficultyLevel * 0.08);
   const biomeIndex = Math.floor(score / 30) % biomes.length;
   const biome = biomes[biomeIndex];
   if (boostFrames > 0) boostFrames--;
   if (companionFrames > 0) companionFrames--;
   if (blurFrames > 0) blurFrames--;
   if (gunFrames > 0) gunFrames--;
   if (shieldFrames > 0) shieldFrames--;
   if (slowFrames > 0) slowFrames--;
   if (crazyFrames > 0) crazyFrames--;
   if (savageFrames > 0) savageFrames--;
   if (graceFrames > 0) graceFrames--;
   const filters = [];
   if (blurFrames > 0) filters.push('blur(3px)');
   if (crazyFrames > 0) filters.push('hue-rotate(90deg)', 'saturate(1.8)');
   canvas.style.filter = filters.join(' ');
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
         makesMistakes: Math.random() < trafficMistakeChance,
         dodgeCooldown: 0
      });
      trafficTimer = 0;
   }
   pickupTimer++;
   if (pickupTimer > 520) {
      const lanes = [110, 175, 240];
      const types = [
         'boost',
         'companion',
         'bottle',
         'gun',
         'shield',
         'slow',
         'crazy',
         'savage'
      ];
      pickups.push({
         x: lanes[Math.floor(Math.random() * lanes.length)],
         y: -40,
         type: types[Math.floor(Math.random() * types.length)]
      });
      pickupTimer = 0;
   }
   const previousX = carX;
   carX = Math.max(carMinX, Math.min(carMaxX, carX));
   if (carX !== previousX) {
      carVelocity = 0;
   }
   drawBiomeEnvironment(biome);
   drawRoad(biome);
   dashOffset = (dashOffset + 6) % 60;
   drawHud(biome);
   // 4. Draw car
   drawCar(carX, steeringAngle);
   if (companionFrames > 0) {
      drawCompanion(carX);
   }
   // 5. Move, draw, and check collision for traffic
   for (let i = traffic.length - 1; i >= 0; i--) {
      const vehicle = traffic[i];
      vehicle.y += trafficSpeed;
      if (vehicle.dodgeCooldown > 0) {
         vehicle.dodgeCooldown--;
      }
      const playerCenter = carX + 14;
      const vehicleCenter = vehicle.x + 14;
      const nearPlayer = vehicle.y > 220 &&
         vehicle.y < 520 &&
         Math.abs(playerCenter - vehicleCenter) < 85;
      if (nearPlayer && vehicle.dodgeCooldown === 0) {
         const dodgeDirection = vehicleCenter < playerCenter ? -1 : 1;
         const dodgeTarget = vehicle.x + dodgeDirection * 65;
         if (dodgeTarget >= carMinX && dodgeTarget <= carMaxX) {
            vehicle.targetX = dodgeTarget;
            vehicle.dodgeCooldown = 120;
         }
      } else if (vehicle.makesMistakes) {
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
      if (hit && (shieldFrames > 0 || crazyFrames > 0 || savageFrames > 0)) {
         traffic.splice(i, 1);
         continue;
      }
      if (hit && !gameOver && graceFrames === 0) {
         gameOver = true;
         playSound('crash');
         createExplosion(carX + 14, 516);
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
      if (hit && (shieldFrames > 0 || crazyFrames > 0 || savageFrames > 0)) {
         rocks.splice(i, 1);
         continue;
      }
      if (hit && !gameOver && graceFrames === 0) {
         gameOver = true;
         playSound('crash');
         createExplosion(carX + 14, 516);
      }
      if (rock.y > 600) {
         rocks.splice(i, 1);
      }
   }
   if (gunFrames > 0 || savageFrames > 0) {
      if (shootCooldown > 0) {
         shootCooldown--;
      } else {
         bullets.push({ x: carX + 14, y: 486 });
         playSound('shoot');
         shootCooldown = savageFrames > 0 ? 5 : 12;
      }
   } else if (shootCooldown > 0) {
      shootCooldown--;
   }
   for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i];
      bullet.y -= 12;
      drawBullet(bullet);
      let destroyed = false;
      for (let j = traffic.length - 1; j >= 0; j--) {
         const vehicle = traffic[j];
         const hit = bullet.x > vehicle.x - 4 &&
            bullet.x < vehicle.x + 32 &&
            bullet.y < vehicle.y + 48 &&
            bullet.y + 14 > vehicle.y;
         if (hit) {
            traffic.splice(j, 1);
            destroyed = true;
            break;
         }
      }
      if (!destroyed) {
         for (let j = rocks.length - 1; j >= 0; j--) {
            const rock = rocks[j];
            const hit = bullet.x > rock.x - 4 &&
               bullet.x < rock.x + rock.w + 4 &&
               bullet.y < rock.y + rock.h &&
               bullet.y + 14 > rock.y;
            if (hit) {
               rocks.splice(j, 1);
               destroyed = true;
               break;
            }
         }
      }
      if (destroyed || bullet.y < -14) {
         bullets.splice(i, 1);
      }
   }
   // 7. Move, draw, and collect random pickups
   for (let i = pickups.length - 1; i >= 0; i--) {
      const pickup = pickups[i];
      pickup.y += rockSpeed;
      drawPickup(pickup);
      const hit = carX - carLeftOffset < pickup.x + 26 &&
         carX + carRightOffset > pickup.x &&
         carTop < pickup.y + 28 &&
         carBottom > pickup.y;
      if (hit) {
         playSound('pickup');
         if (pickup.type === 'boost') {
            boostFrames = 360;
         } else if (pickup.type === 'companion') {
            companionFrames = 720;
         } else if (pickup.type === 'gun') {
            gunFrames = 720;
         } else if (pickup.type === 'shield') {
            shieldFrames = 600;
         } else if (pickup.type === 'slow') {
            slowFrames = 480;
         } else if (pickup.type === 'crazy') {
            crazyFrames = 420;
         } else if (pickup.type === 'savage') {
            savageFrames = 480;
         } else {
            blurFrames = 300;
         }
         pickups.splice(i, 1);
      } else if (pickup.y > 600) {
         pickups.splice(i, 1);
      }
   }
   if (gameOver) {
      mobileControls.classList.add('game-over');
      drawGameOverScreen();
      drawExplosion();
      drawCar(carX, steeringAngle);
   }
   if (!gameOver) {
      animationFrameId = requestAnimationFrame(loop);
   }
}

canvas.focus();
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
animationFrameId = requestAnimationFrame(loop);
