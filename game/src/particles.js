function particle(list, x, y, vx, vy, life, color, kind, gravity = 0) {
  list.push({ x, y, vx, vy, life, maxLife: life, color, kind, gravity });
}

export function splash(list, x, y, random) {
  for (let i = 0; i < 12; i += 1) {
    const angle = -Math.PI + random() * Math.PI;
    const speed = 28 + random() * 70;
    particle(list, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 12,
      0.9 + random() * 0.35, '#72bed0', 'splash', 95);
  }
}

export function sparkle(list, x, y, random) {
  const angle = random() * Math.PI * 2;
  const speed = 8 + random() * 18;
  particle(list, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 5,
    0.5 + random() * 0.35, '#f4d778', 'sparkle');
}

export function harvestBurst(list, x, y, random) {
  const colors = ['#f4d778', '#e9b44c', '#d87d51', '#7fb069'];
  for (let i = 0; i < 18; i += 1) {
    const angle = random() * Math.PI * 2;
    const speed = 25 + random() * 82;
    particle(list, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 25,
      0.55 + random() * 0.45, colors[i % colors.length], 'burst', 75);
  }
}

export function rainDrop(list, random) {
  particle(list, 28 + random() * 620, 55 + random() * 12,
    -12 - random() * 12, 165 + random() * 90, 0.8, '#72aebc', 'rain');
}

export function updateParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const item = list[i];
    item.life -= dt;
    item.x += item.vx * dt;
    item.y += item.vy * dt;
    item.vy += item.gravity * dt;
    if (item.life <= 0) list.splice(i, 1);
  }
}

export function drawParticles(ctx, list) {
  ctx.save();
  for (const item of list) {
    const alpha = Math.max(0, Math.min(1, item.life / item.maxLife));
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = item.color;
    ctx.fillStyle = item.color;
    if (item.kind === 'rain') {
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(item.x, item.y);
      ctx.lineTo(item.x - 4, item.y + 9);
      ctx.stroke();
    } else if (item.kind === 'splash') {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(item.x, item.y);
      ctx.lineTo(item.x + item.vx * 0.035, item.y + item.vy * 0.035);
      ctx.stroke();
    } else if (item.kind === 'sparkle') {
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(item.x - 4, item.y);
      ctx.lineTo(item.x + 4, item.y);
      ctx.moveTo(item.x, item.y - 4);
      ctx.lineTo(item.x, item.y + 4);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(item.x, item.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function countParticles(list, kind) {
  return kind ? list.filter((item) => item.kind === kind).length : list.length;
}
