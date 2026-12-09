const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.fillStyle = 'sandybrown';
ctx.fillRect(0, 0, 400,600);

// 1.gray Road
ctx.fillStyle = '#333333';
ctx.fillRect(100, 0, 200, 600);

// 2. white lines
ctx.fillStyle = 'white';
ctx.fillRect(100, 0, 10, 600);
ctx.fillRect(290, 0, 10, 600);

