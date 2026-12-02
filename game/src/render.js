// Everything the eye sees, drawn fresh each frame on one canvas: the sky
// of the current season, the 24 beds with their crops at five growth
// stages, the season calendar, the seed shelf, the harvest shelf, the
// watering can that follows the mouse, and the title / pause / festival
// screens. No images anywhere — every sprite is a shape drawn here.

import {
  BED_HEIGHT, BED_WIDTH, CANVAS_HEIGHT, CANVAS_WIDTH, CROPS, DAYS_PER_SEASON,
  GRID_COLS, GRID_ROWS, SEASONS, STAGE_NAMES, TOTAL_DAYS,
} from './config.js';
import { bedRect, cropById, seasonOfDay, stageOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export const SIDEBAR_X = 920;
export const SIDEBAR_W = 332;
export const SEED_CARD_Y = 178;
export const SEED_CARD_H = 70;
export const SEED_CARD_GAP = 8;
export const TOOL_Y = 512;
export const TOOL_H = 66;
export const WELL_Y = 712;
export const WELL_H = 48;

export function seedCardRect(index) {
  return {
    x: SIDEBAR_X,
    y: SEED_CARD_Y + index * (SEED_CARD_H + SEED_CARD_GAP),
    width: SIDEBAR_W,
    height: SEED_CARD_H,
  };
}

export function seedBuyRect(index) {
  const card = seedCardRect(index);
  return { x: card.x + card.width - 92, y: card.y + 12, width: 80, height: 26 };
}

export function canRect() {
  return { x: SIDEBAR_X, y: TOOL_Y, width: 160, height: TOOL_H };
}

export function trowelRect() {
  return { x: SIDEBAR_X + 172, y: TOOL_Y, width: 160, height: TOOL_H };
}

export function wellRect() {
  return { x: SIDEBAR_X, y: WELL_Y, width: SIDEBAR_W, height: WELL_H };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function sparkle(ctx, x, y, size, time) {
  const tw = 0.6 + 0.4 * Math.sin(time / 180 + x);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(tw, tw);
  ctx.fillStyle = '#ffe066';
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(0, 0, size, 0);
  ctx.quadraticCurveTo(0, 0, 0, size);
  ctx.quadraticCurveTo(0, 0, -size, 0);
  ctx.quadraticCurveTo(0, 0, 0, -size);
  ctx.fill();
  ctx.restore();
}

/** One crop at one growth stage, rooted at (x, baseY). Pure shapes. */
export function drawCrop(ctx, cropId, stage, x, baseY, scale, time) {
  const crop = cropById(cropId);
  if (!crop) return;
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  if (cropId === 'wortel') {
    const leaves = 2 + stage;
    ctx.strokeStyle = '#3f9e4d';
    ctx.lineWidth = 4;
    for (let i = 0; i < leaves; i += 1) {
      const spread = (i - (leaves - 1) / 2) * 9;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(spread * 0.6, -14 - stage * 5, spread, -24 - stage * 6);
      ctx.stroke();
    }
    if (stage >= 3) {
      ctx.fillStyle = '#e8821e';
      ctx.beginPath();
      ctx.moveTo(-8, -2);
      ctx.lineTo(8, -2);
      ctx.lineTo(0, stage >= 4 ? 14 : 8);
      ctx.closePath();
      ctx.fill();
    }
  } else if (cropId === 'tomat') {
    ctx.fillStyle = '#2e7d32';
    const blobs = 2 + stage;
    for (let i = 0; i < blobs; i += 1) {
      const bx = (i - (blobs - 1) / 2) * 11;
      const by = -8 - (i % 2) * 8 - stage * 3;
      ctx.beginPath();
      ctx.arc(bx, by, 9 + stage * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 3) {
      const ripe = stage >= 4;
      ctx.fillStyle = ripe ? '#d7263d' : '#7fb069';
      for (let i = 0; i < stage; i += 1) {
        ctx.beginPath();
        ctx.arc(-12 + i * 11, -4 - (i % 2) * 6, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (cropId === 'bunga') {
    ctx.strokeStyle = '#4c9a2a';
    ctx.lineWidth = 5;
    const height = 12 + stage * 12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -height / 2, 0, -height);
    ctx.stroke();
    if (stage >= 2) {
      ctx.fillStyle = '#4c9a2a';
      ctx.beginPath();
      ctx.ellipse(-9, -height * 0.45, 9, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(9, -height * 0.6, 9, 4, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 3) {
      ctx.fillStyle = '#8a9a3b';
      ctx.beginPath();
      ctx.arc(0, -height - 4, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 4) {
      ctx.fillStyle = '#f7c948';
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(angle) * 13, -height - 6 + Math.sin(angle) * 13, 7, 4, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#6b4226';
      ctx.beginPath();
      ctx.arc(0, -height - 6, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'labu') {
    ctx.strokeStyle = '#2f7d4f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-14, -10 - stage * 3, -22, -4 - stage * 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(14, -12 - stage * 3, 24, -6 - stage * 4);
    ctx.stroke();
    ctx.fillStyle = '#2f7d4f';
    for (const lx of [-14, 12]) {
      ctx.beginPath();
      ctx.ellipse(lx, -8 - stage * 3, 8, 5, lx < 0 ? -0.4 : 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 3) {
      const big = stage >= 4;
      ctx.fillStyle = big ? '#e8722a' : '#9bbf6a';
      const r = big ? 15 : 8;
      ctx.beginPath();
      ctx.arc(0, -r - 2, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = big ? '#c85a1a' : '#7a9a4a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -2 * r - 2);
      ctx.lineTo(0, -2);
      ctx.stroke();
      if (big) sparkle(ctx, 16, -r - 10, 5, time);
    }
  }
  ctx.restore();
}

function drawWeed(ctx, x, baseY) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.strokeStyle = '#2f6b2f';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(i * 4, -14, i * 7, -22 - Math.abs(i) * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#9b59b6';
  ctx.beginPath();
  ctx.arc(0, -26, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPest(ctx, x, y, time) {
  const wobble = Math.sin(time / 200) * 2;
  ctx.save();
  ctx.translate(x + wobble, y);
  ctx.fillStyle = '#4a3226';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a3226';
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(side * 8, -4 + i * 4);
      ctx.lineTo(side * 14, -6 + i * 6);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#ff5a5a';
  ctx.beginPath();
  ctx.arc(0, -14, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, -14);
  ctx.restore();
}

function drawWateringCan(ctx, x, y, pouring, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.15);
  ctx.fillStyle = '#3d8bfd';
  roundRect(ctx, -26, -14, 44, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#2f6fd0';
  roundRect(ctx, -26, -14, 44, 10, 8);
  ctx.fill();
  ctx.strokeStyle = '#2f6fd0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(16, -8);
  ctx.lineTo(34, 4);
  ctx.lineTo(40, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.quadraticCurveTo(-40, -6, -38, 8);
  ctx.stroke();
  ctx.fillStyle = '#7cc4ff';
  ctx.fillRect(-22, -20, 20, 6);
  if (pouring) {
    ctx.fillStyle = '#7cc4ff';
    for (let i = 0; i < 4; i += 1) {
      const fall = ((time / 12 + i * 9) % 34);
      ctx.beginPath();
      ctx.arc(38 + (i % 2) * 5, 8 + fall, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawTrowel(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.5);
  ctx.fillStyle = '#8d6e63';
  roundRect(ctx, -4, -2, 8, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#b0bec5';
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.lineTo(8, -2);
  ctx.lineTo(0, -26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSeedPacket(ctx, crop, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, -13, -16, 26, 32, 4);
  ctx.fill();
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(0, -2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.arc(0, -8, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const x0 = 28;
  const y0 = 78;
  const cellW = 210;
  const cellH = 58;
  text(ctx, 'KALENDER MUSIM', x0, y0 - 8, 12, '#5d4037', 'left', '700');
  for (let s = 0; s < SEASONS.length; s += 1) {
    const season = SEASONS[s];
    const x = x0 + s * (cellW + 6);
    const current = season.id === seasonOfDay(state.day).id;
    ctx.fillStyle = current ? season.color : '#ffffffcc';
    ctx.globalAlpha = current ? 1 : 0.75;
    roundRect(ctx, x, y0, cellW, cellH, 10);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (current) {
      ctx.strokeStyle = '#5d4037';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    text(ctx, season.name.toUpperCase(), x + 12, y0 + 14, 13, current ? '#fff' : '#5d4037', 'left', '800');
    const firstDay = s * DAYS_PER_SEASON + 1;
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const day = firstDay + d;
      const dx = x + 16 + d * 26;
      const dy = y0 + 38;
      const done = day < state.day;
      const today = day === state.day;
      ctx.fillStyle = today ? '#fff' : done ? '#5d4037' : '#ffffff88';
      ctx.beginPath();
      ctx.arc(dx, dy, today ? 8 : 6, 0, Math.PI * 2);
      ctx.fill();
      if (today) {
        ctx.strokeStyle = '#5d4037';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      text(ctx, String(day), dx, dy, 9, today ? '#5d4037' : done ? '#fff' : '#5d4037', 'center', '700');
    }
  }
  text(ctx, `Hari ${state.day} / ${TOTAL_DAYS}`, x0 + 4 * cellW + 30, y0 + 28, 15, '#5d4037', 'left', '800');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawSky(state) {
    const season = seasonOfDay(state.day);
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, season.sky[0]);
    gradient.addColorStop(1, season.sky[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#fff8d6';
    ctx.beginPath();
    ctx.arc(1170, 60, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffffaa';
    for (const [cx, cy] of [[180, 48], [520, 40], [900, 52]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 44, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTopBar(state) {
    ctx.fillStyle = '#ffffffd9';
    roundRect(ctx, 20, 8, CANVAS_WIDTH - 40, 56, 12);
    ctx.fill();
    // Energy, top left.
    text(ctx, 'ENERGI', 34, 24, 11, '#5d4037', 'left', '800');
    ctx.fillStyle = '#e8dcc8';
    roundRect(ctx, 34, 32, 180, 16, 8);
    ctx.fill();
    ctx.fillStyle = state.energy > 25 ? '#66bb6a' : '#ef5350';
    roundRect(ctx, 34, 32, 180 * (state.energy / 100), 16, 8);
    ctx.fill();
    text(ctx, `${Math.round(state.energy)}`, 222, 40, 14, '#5d4037', 'left', '700');
    // Coins, top centre — the score.
    text(ctx, 'KOIN', 560, 24, 11, '#8d6e63', 'center', '800');
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.arc(560, 44, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c8930a';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, String(state.coins), 580, 44, 24, '#5d4037', 'left', '800');
    // Season + weather, top right.
    const season = seasonOfDay(state.day);
    text(ctx, `MUSIM ${season.name.toUpperCase()}`, 1246, 24, 13, '#5d4037', 'right', '800');
    text(ctx, state.raining ? 'Hujan — tanah basah' : 'Cerah', 1246, 44, 13, state.raining ? '#1976d2' : '#8d6e63', 'right', '600');
  }

  function drawBeds(state, time) {
    for (let i = 0; i < state.beds.length; i += 1) {
      const bed = state.beds[i];
      const rect = bedRect(i);
      const wet = bed.moisture / 100;
      const soil = bed.crop ? (wet > 0.5 ? '#6b4226' : wet > 0.15 ? '#8a5a33' : '#a97c50') : '#b08954';
      ctx.fillStyle = soil;
      roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 10);
      ctx.fill();
      ctx.strokeStyle = '#00000022';
      ctx.lineWidth = 2;
      for (let f = 1; f <= 2; f += 1) {
        ctx.beginPath();
        ctx.moveTo(rect.x + 10, rect.y + (rect.height / 3) * f);
        ctx.lineTo(rect.x + rect.width - 10, rect.y + (rect.height / 3) * f);
        ctx.stroke();
      }
      if (i === state.hoverBed) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        roundRect(ctx, rect.x - 2, rect.y - 2, rect.width + 4, rect.height + 4, 12);
        ctx.stroke();
      }
      const cx = rect.x + rect.width / 2;
      const baseY = rect.y + rect.height - 16;
      if (bed.weed) drawWeed(ctx, cx - 18, baseY);
      if (bed.crop) {
        const stage = stageOf(bed);
        drawCrop(ctx, bed.crop, stage, cx, baseY, 1, time);
        if (stage >= 4) {
          sparkle(ctx, rect.x + rect.width - 18, rect.y + 16, 6, time);
          sparkle(ctx, rect.x + 18, rect.y + 22, 4, time + 300);
          text(ctx, 'SIAP PANEN', cx, rect.y + 12, 11, '#fff', 'center', '800');
        } else if (bed.moisture <= 0.15) {
          text(ctx, 'HAUS!', cx, rect.y + 12, 11, '#ffecb3', 'center', '800');
        }
        if (bed.pest) drawPest(ctx, cx + 30, rect.y + 30, time);
      } else if (!bed.weed) {
        text(ctx, '+', cx, rect.y + rect.height / 2, 26, '#ffffff66', 'center', '300');
      }
    }
  }

  function drawSidebar(state) {
    text(ctx, 'RAK BENIH — klik kartu untuk memilih, +1 untuk beli', SIDEBAR_X, 164, 12, '#5d4037', 'left', '800');
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const card = seedCardRect(i);
      const selected = state.selectedSeed === i && state.selectedTool === 'seed';
      ctx.fillStyle = selected ? '#e8f5e9' : '#ffffffd9';
      roundRect(ctx, card.x, card.y, card.width, card.height, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? '#43a047' : '#d7ccc8';
      ctx.lineWidth = selected ? 3 : 1;
      ctx.stroke();
      drawCrop(ctx, crop.id, 4, card.x + 34, card.y + 52, 0.62, 0);
      text(ctx, crop.name, card.x + 62, card.y + 18, 15, '#3e2723', 'left', '700');
      const inSeason = crop.seasons.includes(seasonOfDay(state.day).id);
      text(ctx, inSeason ? `Musim ini ✓ · ${crop.price} koin` : 'Bukan musimnya', card.x + 62, card.y + 38, 12, inSeason ? '#6d4c41' : '#c62828', 'left', '600');
      text(ctx, `x${state.seeds[crop.id]}`, card.x + 62, card.y + 56, 13, '#3e2723', 'left', '700');
      const buy = seedBuyRect(i);
      ctx.fillStyle = state.coins >= crop.price ? '#43a047' : '#bcaaa4';
      roundRect(ctx, buy.x, buy.y, buy.width, buy.height, 8);
      ctx.fill();
      text(ctx, `BELI +1`, buy.x + buy.width / 2, buy.y + 13, 12, '#fff', 'center', '800');
      text(ctx, `${i + 1}`, card.x + card.width - 14, card.y + 56, 12, '#8d6e63', 'right', '700');
    }
    text(ctx, 'ALAT', SIDEBAR_X, 500, 12, '#5d4037', 'left', '800');
    const can = canRect();
    const canSelected = state.selectedTool === 'can';
    ctx.fillStyle = canSelected ? '#e3f2fd' : '#ffffffd9';
    roundRect(ctx, can.x, can.y, can.width, can.height, 10);
    ctx.fill();
    ctx.strokeStyle = canSelected ? '#1e88e5' : '#d7ccc8';
    ctx.lineWidth = canSelected ? 3 : 1;
    ctx.stroke();
    ctx.save();
    ctx.translate(can.x + 28, can.y + 34);
    ctx.scale(0.7, 0.7);
    drawWateringCan(ctx, 0, 0, false, 0);
    ctx.restore();
    text(ctx, 'Kaleng siram', can.x + 60, can.y + 20, 12, '#3e2723', 'left', '700');
    ctx.fillStyle = '#e3f2fd';
    roundRect(ctx, can.x + 60, can.y + 34, 88, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#42a5f5';
    roundRect(ctx, can.x + 60, can.y + 34, 88 * (state.tank / 100), 12, 6);
    ctx.fill();
    text(ctx, `${Math.round(state.tank)}%`, can.x + 60, can.y + 56, 11, '#6d4c41', 'left', '600');
    const trowel = trowelRect();
    const trowelSelected = state.selectedTool === 'trowel';
    ctx.fillStyle = trowelSelected ? '#efebe9' : '#ffffffd9';
    roundRect(ctx, trowel.x, trowel.y, trowel.width, trowel.height, 10);
    ctx.fill();
    ctx.strokeStyle = trowelSelected ? '#8d6e63' : '#d7ccc8';
    ctx.lineWidth = trowelSelected ? 3 : 1;
    ctx.stroke();
    drawTrowel(ctx, trowel.x + 34, trowel.y + 40);
    text(ctx, 'Cangkul [6]', trowel.x + 56, trowel.y + 26, 13, '#3e2723', 'left', '700');
    text(ctx, 'cabut gulma', trowel.x + 56, trowel.y + 46, 11, '#6d4c41', 'left', '600');
    // Harvest shelf.
    text(ctx, 'PANEN', SIDEBAR_X, 600, 12, '#5d4037', 'left', '800');
    ctx.fillStyle = '#ffffffd9';
    roundRect(ctx, SIDEBAR_X, 610, SIDEBAR_W, 88, 10);
    ctx.fill();
    let hx = SIDEBAR_X + 14;
    for (const crop of CROPS) {
      drawCrop(ctx, crop.id, 4, hx + 18, 668, 0.55, 0);
      text(ctx, `x${state.harvest[crop.id]}`, hx + 36, 660, 14, '#3e2723', 'left', '700');
      text(ctx, crop.name, hx + 6, 684, 10, '#6d4c41', 'left', '600');
      hx += 82;
    }
    text(ctx, `Total panen: ${state.stats.harvested} · Hasil jual: ${state.stats.earned} koin`, SIDEBAR_X + 14, 622, 12, '#6d4c41', 'left', '600');
    // Well.
    const well = wellRect();
    ctx.fillStyle = '#b3e5fc';
    roundRect(ctx, well.x, well.y, well.width, well.height, 10);
    ctx.fill();
    ctx.strokeStyle = '#0288d1';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'SUMUR — klik / R: isi tangki air', well.x + well.width / 2, well.y + 24, 14, '#01579b', 'center', '700');
  }

  function drawBottomBar(state) {
    const bed = state.hoverBed >= 0 ? state.beds[state.hoverBed] : null;
    let info = 'Arahkan kursor ke bedeng untuk melihat tanamannya.';
    if (bed) {
      if (bed.weed) info = 'Gulma! Klik untuk mencabut (2 energi).';
      else if (bed.pest) info = 'Hama! Klik untuk mengusir sebelum ia memakan tanaman.';
      else if (bed.crop) {
        const crop = cropById(bed.crop);
        info = `${crop.name} — ${STAGE_NAMES[stageOf(bed)]}, lembap ${Math.round(bed.moisture)}%. ${stageOf(bed) >= 4 ? 'Klik untuk panen!' : 'Klik untuk menyiram.'}`;
      } else info = 'Bedeng kosong — klik untuk menanam benih terpilih.';
    }
    text(ctx, info, 28, 636, 14, '#5d4037', 'left', '600');
    if (state.message && state.messageTimer > 0) {
      ctx.fillStyle = '#3e2723dd';
      roundRect(ctx, 28, 652, 560, 30, 8);
      ctx.fill();
      text(ctx, state.message, 42, 667, 13, '#fff', 'left', '600');
    }
    text(ctx, '1–4 pilih benih · 5 kaleng siram · 6 cangkul · Klik bedeng: tanam / siram / panen · N hari berikut · R isi air · P jeda · M suara', 640, 780, 13, '#5d4037', 'center', '600');
    if (state.raining) {
      ctx.strokeStyle = '#90caf9';
      ctx.lineWidth = 2;
      for (let i = 0; i < 24; i += 1) {
        const rx = (i * 53 + (performance.now() / 8) % 53) % CANVAS_WIDTH;
        const ry = (i * 97 + (performance.now() / 3) % 200) % 620 + 120;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 14);
        ctx.stroke();
      }
    }
  }

  function drawCursor(state, ui) {
    const mouse = ui.mouse;
    if (mouse.x < 0 || mouse.y < 0) return;
    if (state.selectedTool === 'can') drawWateringCan(ctx, mouse.x, mouse.y - 6, state.pouring || mouse.down, performance.now());
    else if (state.selectedTool === 'trowel') drawTrowel(ctx, mouse.x, mouse.y);
    else {
      const crop = CROPS[state.selectedSeed];
      drawSeedPacket(ctx, crop, mouse.x, mouse.y - 8);
    }
  }

  function overlay(title, lines, accent) {
    ctx.fillStyle = '#3e2723b8';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#fffdf5';
    roundRect(ctx, 290, 130, 700, 540, 18);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.stroke();
    text(ctx, title, 640, 190, 40, '#3e2723', 'center', '800');
    let y = 250;
    for (const line of lines) {
      text(ctx, line, 640, y, 17, '#5d4037', 'center', '600');
      y += 30;
    }
  }

  return {
    draw(state, screen, best, ui) {
      const time = performance.now();
      drawSky(state);
      if (screen === SCREEN_TITLE) {
        drawTopBar(state);
        drawCalendar(ctx, state);
        drawBeds(state, time);
        drawSidebar(state);
        overlay('KEBUN EMPAT MUSIM', [
          'Tanam, siram, dan panen selama 28 hari — empat musim, empat tanaman.',
          'Wortel tumbuh di semua musim · Tomat di Semi & Panas',
          'Bunga Matahari di Semi, Panas & Gugur · Labu di Gugur & Salju',
          'Tanaman hanya tumbuh saat tanahnya basah. Hujan menyiram gratis!',
          'Gulma menghalangi bedeng, hama memakan tanaman — usir keduanya.',
          '',
          'Klik atau tekan Spasi untuk mulai berkebun.',
          best > 0 ? `Koin terbaik sejauh ini: ${best}` : 'Selamat berkebun, Mira!',
        ], '#66bb6a');
        return;
      }
      drawTopBar(state);
      drawCalendar(ctx, state);
      drawBeds(state, time);
      drawSidebar(state);
      drawBottomBar(state);
      if (screen === SCREEN_PLAY) drawCursor(state, ui);
      if (screen === SCREEN_PAUSED) {
        overlay('JEDA', ['Kebunmu menunggu dengan sabar.', '', 'Tekan P atau klik untuk lanjut berkebun.'], '#ffb74d');
      }
      if (screen === SCREEN_OVER) {
        const lines = [
          `Koin akhir: ${state.coins}   ·   Panen: ${state.stats.harvested} tanaman`,
          `Hasil jual: ${state.stats.earned} koin · Ditanam: ${state.stats.planted}`,
          `Gulma dicabut: ${state.stats.weedsCleared} · Hama diusir: ${state.stats.pestsShooed}`,
          '',
          `Wortel x${state.harvest.wortel}   Tomat x${state.harvest.tomat}   Bunga x${state.harvest.bunga}   Labu x${state.harvest.labu}`,
          '',
          'Festival panen selesai — tekan R atau klik untuk berkebun lagi.',
        ];
        if (best > 0) lines.push(`Koin terbaik: ${best}`);
        overlay('PANEN RAYA SELESAI!', lines, '#f7c948');
      }
    },
  };
}
