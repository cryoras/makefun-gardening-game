import { crops, palette as color } from './config.js';
import { drawParticles } from './particles.js';
import { hud } from './hud.js';

function drawCrop(ctx, crop, x, y, tick) {
  const centerX = x + 48;
  const bob = crop.stage === 4 ? Math.sin(tick * 3 + x) * 1.5 : 0;
  const baseY = y + 55 + bob;
  if (crop.withered) {
    ctx.strokeStyle = '#77766d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX, baseY + 9);
    ctx.lineTo(centerX + 8, baseY - 5);
    ctx.lineTo(centerX + 16, baseY + 1);
    ctx.stroke();
    ctx.fillStyle = '#8d8c82';
    ctx.beginPath();
    ctx.ellipse(centerX + 5, baseY - 4, 8, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(centerX + 17, baseY, 7, 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const leaf = crop.stage === 4 ? '#4d7c4f' : crop.stage >= 2 ? '#4e854e' : '#76a45a';
  ctx.strokeStyle = '#41683f';
  ctx.lineWidth = 2;
  if (crop.stage === 0) {
    ctx.fillStyle = '#d7bd83';
    ctx.beginPath();
    ctx.ellipse(centerX - 5, baseY + 4, 3, 2, -0.25, 0, Math.PI * 2);
    ctx.ellipse(centerX + 5, baseY + 4, 3, 2, 0.25, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(centerX, baseY + 10);
    ctx.lineTo(centerX, baseY - 9 - crop.stage * 2);
    ctx.stroke();
    const leafCount = crop.stage === 1 ? 2 : crop.stage === 2 ? 4 : 6;
    for (let index = 0; index < leafCount; index += 1) {
      const side = index % 2 ? 1 : -1;
      const level = Math.floor(index / 2);
      const leafX = centerX + side * (7 + level * 3);
      const leafY = baseY + 1 - level * 8;
      ctx.fillStyle = leaf;
      ctx.beginPath();
      ctx.ellipse(leafX, leafY, crop.stage >= 2 ? 8 : 6, 4, side * -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (crop.stage === 3) {
      ctx.fillStyle = '#f5df92';
      for (const offset of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.arc(centerX + offset, baseY - 12, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (crop.stage === 4) {
      ctx.fillStyle = crops[crop.id].color;
      ctx.beginPath();
      ctx.arc(centerX, baseY - 1, crop.id === 4 ? 11 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff0b5';
      ctx.beginPath();
      ctx.arc(centerX - 2, baseY - 4, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#78aeb4';
  ctx.strokeStyle = '#355e62';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-12, -8, 20, 15, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-7, -9, 6, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -4);
  ctx.lineTo(18, -8);
  ctx.lineTo(19, -5);
  ctx.lineTo(8, 1);
  ctx.stroke();
  ctx.fillStyle = '#d5f0ea';
  ctx.beginPath();
  ctx.arc(20, -5, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOverlay(ctx, state) {
  if (!['TITLE', 'PAUSED', 'FESTIVAL'].includes(state.mode)) return;
  ctx.save();
  ctx.fillStyle = state.mode === 'TITLE' ? 'rgba(35,47,37,.10)' : 'rgba(35,47,37,.34)';
  ctx.fillRect(0, 52, 960, 420);
  const panel = state.mode === 'FESTIVAL'
    ? { x: 66, y: 154, w: 520, h: 244 }
    : state.mode === 'PAUSED'
      ? { x: 66, y: 185, w: 520, h: 178 }
      : { x: 66, y: 154, w: 520, h: 244 };
  ctx.fillStyle = state.mode === 'TITLE' ? 'rgba(247,240,221,.86)' : 'rgba(247,240,221,.94)';
  ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
  ctx.strokeStyle = '#9d875b';
  ctx.lineWidth = 2;
  ctx.strokeRect(panel.x + 1, panel.y + 1, panel.w - 2, panel.h - 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = color.ink;

  if (state.mode === 'TITLE') {
    ctx.font = 'bold 31px Georgia, serif';
    ctx.fillText('SPROUTFALL GARDEN', 326, 202);
    ctx.font = 'bold 17px system-ui';
    ctx.fillText('TILL, PLANT, WATER, HARVEST', 326, 239);
    ctx.font = '14px system-ui';
    ctx.fillText('CLICK A TOOL, THEN CLICK A PLOT', 326, 272);
    ctx.fillText('ARROWS MOVE THE CURSOR, SPACE USES THE TOOL', 326, 302);
    ctx.font = 'bold 14px system-ui';
    ctx.fillText('CLICK OR PRESS SPACE TO START', 326, 350);
  } else if (state.mode === 'PAUSED') {
    ctx.font = 'bold 32px Georgia, serif';
    ctx.fillText('PAUSED', 326, 245);
    ctx.font = '15px system-ui';
    ctx.fillText('P OR ESCAPE RESUME, R RESTART', 326, 289);
  } else {
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('HARVEST FESTIVAL', 326, 197);
    ctx.font = 'bold 18px system-ui';
    ctx.fillText(`${state.rating}  |  ${state.e.score} coins earned`, 326, 235);
    ctx.font = '15px system-ui';
    ctx.fillText(`Coins on hand ${state.e.coins}`, 326, 269);
    ctx.fillText(`Crops harvested ${state.harvested}`, 326, 294);
    ctx.fillText(`Best crop ${state.best || 'None yet'}`, 326, 319);
    ctx.font = 'bold 14px system-ui';
    ctx.fillText('R PLAY AGAIN, T TITLE', 326, 359);
  }
  ctx.restore();
}

export function render(ctx, state) {
  ctx.fillStyle = '#d8e5d7';
  ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle = '#b5c99e';
  ctx.fillRect(24, 64, 624, 400);
  for (let index = 0; index < state.plots.length; index += 1) {
    const column = index % 6;
    const row = Math.floor(index / 6);
    const x = 32 + column * 104;
    const y = 72 + row * 100;
    const plot = state.plots[index];
    ctx.fillStyle = plot.tilled ? '#805a3b' : '#c7d29e';
    ctx.fillRect(x, y, 96, 92);
    ctx.fillStyle = plot.tilled ? '#9b7048' : '#788f58';
    ctx.fillRect(x + 4, y + 5, 88, 82);
    if (plot.tilled) {
      ctx.strokeStyle = '#60452f';
      ctx.lineWidth = 1;
      for (let furrow = 0; furrow < 5; furrow += 1) {
        ctx.beginPath();
        ctx.moveTo(x + 10, y + 14 + furrow * 15);
        ctx.lineTo(x + 86, y + 14 + furrow * 15);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#526d45';
      ctx.beginPath();
      ctx.ellipse(x + 25, y + 57, 7, 3, -0.5, 0, Math.PI * 2);
      ctx.ellipse(x + 66, y + 32, 8, 3, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    if (plot.weed) {
      ctx.strokeStyle = '#405b38';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 48, y + 63);
      ctx.lineTo(x + 48, y + 35);
      ctx.moveTo(x + 48, y + 45);
      ctx.lineTo(x + 37, y + 38);
      ctx.moveTo(x + 48, y + 52);
      ctx.lineTo(x + 60, y + 43);
      ctx.stroke();
    }
    if (plot.crop) drawCrop(ctx, plot.crop, x, y, state.tick);
    if (plot.wet) {
      ctx.fillStyle = 'rgba(135,204,220,.20)';
      ctx.fillRect(x + 3, y + 3, 90, 86);
      ctx.fillStyle = 'rgba(224,248,245,.65)';
      ctx.beginPath();
      ctx.ellipse(x + 13, y + 15, 5, 2, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (index === state.cursor) {
      ctx.strokeStyle = color.gold;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1, y + 1, 94, 90);
    }
  }

  drawParticles(ctx, state.particles);
  hud(ctx, state);
  const cursorX = 32 + state.cursor % 6 * 104;
  const cursorY = 72 + Math.floor(state.cursor / 6) * 100;
  if (state.tool === 3 && state.mode !== 'FESTIVAL') drawCan(ctx, cursorX + 72, cursorY + 23);
  if (state.showInfo && state.mode === 'PLAYING') {
    const crop = state.plots[state.cursor].crop;
    const description = crop
      ? `${crops[crop.id].name}, stage ${crop.stage}, ${state.plots[state.cursor].wet ? 'wet' : 'dry'}${crop.withered ? ', withered' : ''}`
      : state.plots[state.cursor].weed ? 'Weed, use shovel to clear' : state.plots[state.cursor].tilled ? 'Tilled soil' : 'Untilled grass';
    ctx.fillStyle = 'rgba(247,240,221,.95)';
    ctx.fillRect(30, 438, 605, 24);
    ctx.fillStyle = color.ink;
    ctx.font = '12px system-ui';
    ctx.fillText(description, 40, 455);
  }
  drawOverlay(ctx, state);
}
