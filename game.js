const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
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
ctx.filStyle = "red"
ctx.fillRect(187, 480, 26, 60);
ctx.fillStyle = "lightblue";
ctx.fillRect(187, 492, 26, 14);
