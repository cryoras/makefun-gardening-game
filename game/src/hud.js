import { crops, palette as color, seasonColor, seasons } from './config.js';

function weatherMark(ctx, weather, x, y) {
  if (!weather) return;
  ctx.save();
  ctx.fillStyle = weather === 'rain' ? '#4a91a2' : '#e9b44c';
  if (weather === 'rain') {
    ctx.fillRect(x - 1, y - 2, 2, 5);
    ctx.fillRect(x + 2, y - 1, 2, 5);
  } else {
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function hud(ctx, state) {
  ctx.fillStyle = color.paper;
  ctx.fillRect(0, 0, 960, 52);
  ctx.fillStyle = color.ink;
  ctx.font = 'bold 20px system-ui';
  ctx.fillText('SPROUTFALL', 24, 33);
  ctx.font = '14px system-ui';
  ctx.fillText(`DAY ${state.day}  ${state.season.toUpperCase()}`, 195, 31);
  ctx.fillText(`COINS ${state.e.coins}   SCORE ${state.e.score}`, 390, 31);
  ctx.fillText(`ENERGY ${state.energy}/30`, 590, 31);

  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(664, 64, 272, 400);
  ctx.fillStyle = color.ink;
  ctx.font = 'bold 15px system-ui';
  ctx.fillText('SEASON CALENDAR', 680, 84);
  for (let row = 0; row < 4; row += 1) {
    ctx.fillStyle = seasonColor[row];
    ctx.font = 'bold 11px system-ui';
    ctx.fillText(seasons[row], 680, 107 + row * 37);
    for (let column = 0; column < 7; column += 1) {
      const day = row * 7 + column + 1;
      const x = 758 + column * 23;
      const y = 101 + row * 37;
      ctx.beginPath();
      ctx.arc(x, y, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = day === state.day ? color.gold : day < state.day ? '#b7c5a7' : '#e4e1d5';
      ctx.fill();
      if (day === state.day) {
        ctx.strokeStyle = '#9f7626';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.fillStyle = color.ink;
      ctx.font = '9px system-ui';
      ctx.fillText(String(day), x - (day > 9 ? 5 : 2.5), y + 3);
      weatherMark(ctx, state.weatherByDay[day - 1], x + 5, y + 6);
    }
  }

  ctx.fillStyle = color.ink;
  ctx.font = 'bold 13px system-ui';
  ctx.fillText('INVENTORY', 680, 260);
  ctx.font = 'bold 10px system-ui';
  ctx.fillText('SEEDS', 814, 260);
  ctx.fillText('HARVEST', 866, 260);
  for (let id = 0; id < crops.length; id += 1) {
    const y = 281 + id * 18;
    ctx.fillStyle = crops[id].color;
    ctx.fillRect(681, y - 9, 9, 9);
    ctx.fillStyle = color.ink;
    ctx.font = '11px system-ui';
    ctx.fillText(crops[id].name, 696, y);
    ctx.fillText(`x${state.e.seeds[id]}`, 817, y);
    ctx.fillText(`x${state.e.harvest[id]}`, 873, y);
  }
  ctx.fillStyle = color.ink;
  ctx.font = '12px system-ui';
  ctx.fillText(state.reason, 680, 447, 242);

  ctx.fillStyle = '#e8e4d5';
  ctx.fillRect(24, 472, 912, 60);
  for (let index = 0; index < 5; index += 1) {
    const x = 30 + index * 84;
    ctx.fillStyle = state.tool === index + 1 ? color.gold : '#fffaf0';
    ctx.fillRect(x, 478, 78, 45);
    ctx.fillStyle = color.ink;
    ctx.font = '12px system-ui';
    ctx.fillText(`${index + 1} ${['Hoe', 'Seeds', 'Water', 'Harvest', 'Shovel'][index]}`, x + 7, 506);
  }
  ctx.fillStyle = color.ink;
  ctx.font = 'bold 13px system-ui';
  ctx.fillText('N  END DAY', 490, 506);
  ctx.fillText(state.muted ? 'M  SOUND OFF' : 'M  SOUND ON', 820, 506);
}
