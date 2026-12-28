(() => {
  const canvas = document.getElementById('cloth');
  const fillButton = document.getElementById('fill');
  const clearButton = document.getElementById('clear');
  const counter = document.getElementById('pattern-count');

  if (!canvas || !fillButton || !clearButton || !counter) return;
  const context = canvas.getContext('2d');
  if (!context) return;

  const width = canvas.width;
  const height = canvas.height;
  let motifCount = 0;
  let drawing = false;
  let lastPoint = null;

  function updateCounter() {
    counter.textContent = motifCount + (motifCount === 1 ? ' motif printed' : ' motifs printed');
  }

  function drawCloth() {
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#17306b';
    context.fillRect(0, 0, width, height);

    // Subtle woven texture.
    context.save();
    context.strokeStyle = 'rgba(255,255,255,0.055)';
    context.lineWidth = 1;
    for (let p = 12; p < width; p += 16) {
      context.beginPath(); context.moveTo(p, 0); context.lineTo(p, height); context.stroke();
      context.beginPath(); context.moveTo(0, p); context.lineTo(width, p); context.stroke();
    }
    context.restore();

    context.strokeStyle = 'rgba(255,255,255,0.18)';
    context.lineWidth = 2;
    context.strokeRect(13, 13, width - 26, height - 26);
    context.fillStyle = '#ffffff';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = '86px "Gochi Hand", cursive';
    context.fillText('Motheo', width / 2, height / 2 + 2);

    motifCount = 0;
    updateCounter();
  }

  function dot(x, y, radius) {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  function stamp(x, y) {
    context.save();
    context.fillStyle = '#fffdf8';
    dot(x, y, 5.5);
    const rings = [
      { points: 8, distance: 18, radius: 3.8 },
      { points: 14, distance: 32, radius: 2.35 }
    ];
    for (const ring of rings) {
      for (let i = 0; i < ring.points; i++) {
        const angle = (i * Math.PI * 2) / ring.points;
        dot(x + Math.cos(angle) * ring.distance, y + Math.sin(angle) * ring.distance, ring.radius);
      }
    }
    context.restore();
    motifCount += 1;
    updateCounter();
  }

  function pointFromEvent(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * width,
      y: ((event.clientY - bounds.top) / bounds.height) * height
    };
  }

  function stampAlongPath(from, to) {
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.floor(distance / 43));
    for (let step = 1; step <= steps; step++) {
      const progress = step / steps;
      stamp(from.x + (to.x - from.x) * progress, from.y + (to.y - from.y) * progress);
    }
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    drawing = true;
    lastPoint = pointFromEvent(event);
    canvas.setPointerCapture(event.pointerId);
    stamp(lastPoint.x, lastPoint.y);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!drawing || !lastPoint) return;
    const nextPoint = pointFromEvent(event);
    stampAlongPath(lastPoint, nextPoint);
    lastPoint = nextPoint;
  });

  function finishDrawing() { drawing = false; lastPoint = null; }
  canvas.addEventListener('pointerup', finishDrawing);
  canvas.addEventListener('pointercancel', finishDrawing);
  canvas.addEventListener('lostpointercapture', finishDrawing);

  fillButton.addEventListener('click', () => {
    drawCloth();
    for (let row = 0; row < 8; row++) {
      for (let column = 0; column < 8; column++) {
        const x = 52 + column * 77 + (row % 2 ? 0 : 38);
        const y = 48 + row * 77;
        const inNameArea = Math.abs(x - width / 2) < 165 && Math.abs(y - height / 2) < 65;
        if (x < width - 35 && !inNameArea) stamp(x, y);
      }
    }
  });

  clearButton.addEventListener('click', () => {
    drawing = false;
    lastPoint = null;
    drawCloth();
  });

  drawCloth();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(drawCloth);
  }
})();