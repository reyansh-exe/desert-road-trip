const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
   let carX = 178;
   let dashOffset = 0;
   const keys ={};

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

// 3.yellow center line
ctx.fillStyle = 'gold';
for (let y = 10; y < 600; y += 60) {
   ctx.fillRect(197, y, 6, 20);
}

// 4. dashed lines
ctx.strokeStyle = '#333333';
ctx.lineWidth = 6; 
ctx.setLineDash([197, 0, 6, 10]);

// 5.player car(body + windshield)
ctx.fillStyle = "red";
ctx.fillRect(187, 480, 26, 60);
ctx.fillStyle = "lightblue";
ctx.fillRect(187, 492, 26, 14)
}