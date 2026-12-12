// All canvas drawing: desert backdrop, cards, enemies, map and screens.
import { VIEW, PALETTE, RARITY_COLORS, FONT, clamp } from './config.js';
import { cardStats } from './cards.js';
import { currentIntent, intentLabel, intentIcon } from './enemies.js';
import { NODE_INFO, nodePosition, availableNodes } from './map.js';
import { RELIC_BY_ID } from './relics.js';
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function drawText(ctx, text, x, y, font, color, align = 'center') {
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.shadowOffsetY = 0;
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
export function wrapText(ctx, text, x, y, maxWidth, lineHeight, font, color) {
  ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.shadowOffsetY = 0;
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const words = text.split(' '); const lines = []; let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return lines.length;
}
export function drawBackdrop(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, PALETTE.skyTop); g.addColorStop(0.45, PALETTE.skyMid);
  g.addColorStop(0.72, PALETTE.skyLow); g.addColorStop(1, PALETTE.duneNear);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // stars
  ctx.fillStyle = 'rgba(255,248,234,0.8)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % VIEW.width; const y = (i * 97) % 240;
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.001 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // low sun with rings
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath(); ctx.arc(1050, 190, 62, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.45)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(1050, 190, 82, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.arc(1050, 190, 104, 0, 6.29); ctx.stroke();
  // dunes
  dune(ctx, 430, PALETTE.duneFar, 0.9);
  dune(ctx, 520, PALETTE.sandDark, 1.7);
  dune(ctx, 640, PALETTE.sand, 3.1);
  // drifting paper scraps
  ctx.fillStyle = 'rgba(246,231,200,0.75)';
  for (let i = 0; i < 14; i++) {
    const x = ((i * 211 + time * 0.03 * (1 + (i % 3) * 0.4)) % 1400) - 60;
    const y = 120 + ((i * 83) % 380) + Math.sin(time * 0.002 + i * 2) * 14;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(time * 0.001 + i) * 0.7);
    ctx.fillRect(-7, -4, 14, 8); ctx.restore();
  }
}
function dune(ctx, baseY, color, phase) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, baseY + Math.sin(x * 0.004 + phase) * 34 + Math.sin(x * 0.011 + phase * 2) * 10);
  }
  ctx.lineTo(VIEW.width, VIEW.height); ctx.closePath(); ctx.fill();
}
export function drawButton(ctx, state, btn) {
  state.buttons.push(btn);
  const hover = state.mouse.x >= btn.x && state.mouse.x <= btn.x + btn.w &&
    state.mouse.y >= btn.y && state.mouse.y <= btn.y + btn.h;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = hover && !btn.disabled ? 16 : 7; ctx.shadowOffsetY = 4;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fillStyle = btn.disabled ? '#6b5d6e' : (btn.color || PALETTE.teal);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.paper; ctx.lineWidth = hover && !btn.disabled ? 3 : 2; ctx.stroke();
  drawText(ctx, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2, btn.font || FONT.mid, btn.textColor || PALETTE.ink);
  ctx.restore();
  return hover;
}
export function drawPanel(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  roundRect(ctx, x, y, w, h, 20);
  ctx.fillStyle = 'rgba(36,26,46,0.92)'; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.paperEdge; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
// Simple bold icons drawn from primitives, readable at contact-sheet size.
export function drawIcon(ctx, kind, x, y, size, color) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(3, size * 0.09); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const s = size / 2;
  if (kind === 'sword' || kind === 'dagger') {
    ctx.beginPath(); ctx.moveTo(-s * 0.7, s * 0.7); ctx.lineTo(s * 0.55, -s * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.55, -s * 0.55); ctx.lineTo(s * 0.25, -s * 0.6); ctx.lineTo(s * 0.6, -s * 0.25); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.35, s * 0.15); ctx.lineTo(-s * 0.15, s * 0.35); ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.72, s * 0.72, s * 0.16, 0, 6.29); ctx.fill();
  } else if (kind === 'shield' || kind === 'wall') {
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.85, -s * 0.6); ctx.lineTo(s * 0.85, s * 0.25);
    ctx.quadraticCurveTo(s * 0.85, s * 0.85, 0, s); ctx.quadraticCurveTo(-s * 0.85, s * 0.85, -s * 0.85, s * 0.25);
    ctx.lineTo(-s * 0.85, -s * 0.6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(36,26,46,0.55)';
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s); ctx.stroke();
  } else if (kind === 'flame') {
    ctx.beginPath(); ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.9, -s * 0.1, s * 0.55, s * 0.55);
    ctx.quadraticCurveTo(s * 0.3, s, 0, s);
    ctx.quadraticCurveTo(-s * 0.65, s, -s * 0.6, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.55, -s * 0.25, 0, -s); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.arc(0, s * 0.45, s * 0.34, 0, 6.29); ctx.fill();
  } else if (kind === 'coin' || kind === 'purse') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(36,26,46,0.6)'; ctx.lineWidth = Math.max(2, size * 0.06);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.58, 0, 6.29); ctx.stroke();
    drawText(ctx, 'G', 0, 1, `700 ${Math.round(size * 0.62)}px Georgia, serif`, 'rgba(36,26,46,0.75)');
  } else if (kind === 'skull') {
    ctx.beginPath(); ctx.arc(0, -s * 0.15, s * 0.8, 0, 6.29); ctx.fill();
    ctx.fillRect(-s * 0.45, s * 0.35, s * 0.9, s * 0.55);
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath(); ctx.arc(-s * 0.32, -s * 0.15, s * 0.2, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.32, -s * 0.15, s * 0.2, 0, 6.29); ctx.fill();
    ctx.fillRect(-s * 0.06, s * 0.12, s * 0.12, s * 0.3);
  } else if (kind === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.45 : s; const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = Math.cos(a) * r; const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (kind === 'cross') {
    ctx.fillRect(-s * 0.28, -s, s * 0.56, s * 2);
    ctx.fillRect(-s, -s * 0.28, s * 2, s * 0.56);
  } else if (kind === 'book' || kind === 'scroll' || kind === 'pages') {
    roundRect(ctx, -s * 0.8, -s * 0.9, s * 1.6, s * 1.8, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(36,26,46,0.65)'; ctx.lineWidth = Math.max(2, size * 0.06);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.4 + i * s * 0.42); ctx.lineTo(s * 0.5, -s * 0.4 + i * s * 0.42); ctx.stroke(); }
  } else if (kind === 'cup') {
    ctx.beginPath(); ctx.moveTo(-s * 0.8, -s * 0.5); ctx.lineTo(s * 0.8, -s * 0.5);
    ctx.lineTo(s * 0.55, s * 0.8); ctx.lineTo(-s * 0.55, s * 0.8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s); ctx.quadraticCurveTo(0, -s * 0.7, s * 0.3, -s); ctx.stroke();
  } else if (kind === 'fan' || kind === 'wind' || kind === 'wave') {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.5 + i * s * 0.5);
      ctx.quadraticCurveTo(0, -s * 0.95 + i * s * 0.5, s, -s * 0.5 + i * s * 0.5);
      ctx.stroke();
    }
  } else if (kind === 'bell') {
    ctx.beginPath(); ctx.arc(0, -s * 0.1, s * 0.75, Math.PI, 0);
    ctx.lineTo(s * 0.9, s * 0.6); ctx.lineTo(-s * 0.9, s * 0.6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, s * 0.85, s * 0.22, 0, 6.29); ctx.fill();
  } else if (kind === 'wagon' || kind === 'ram') {
    ctx.beginPath(); ctx.arc(0, s * 0.15, s * 0.95, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath(); ctx.arc(-s * 0.55, s * 0.72, s * 0.3, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.55, s * 0.72, s * 0.3, 0, 6.29); ctx.fill();
  } else if (kind === 'kite') {
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.8, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(36,26,46,0.6)';
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s); ctx.moveTo(-s * 0.8, 0); ctx.lineTo(s * 0.8, 0); ctx.stroke();
  } else if (kind === 'mirror') {
    ctx.beginPath(); ctx.arc(0, -s * 0.25, s * 0.72, 0, 6.29); ctx.fill();
    ctx.fillRect(-s * 0.12, s * 0.4, s * 0.24, s * 0.6);
  } else if (kind === 'lamp') {
    ctx.fillRect(-s * 0.12, -s, s * 0.24, s * 0.35);
    roundRect(ctx, -s * 0.6, -s * 0.65, s * 1.2, s * 1.5, 8); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.34, 0, 6.29); ctx.fill();
  } else if (kind === 'palm') {
    ctx.beginPath(); ctx.moveTo(0, s); ctx.quadraticCurveTo(s * 0.15, 0, 0, -s * 0.5); ctx.stroke();
    for (const a of [-2.6, -1.9, -1.2, -0.5]) {
      ctx.beginPath(); ctx.moveTo(0, -s * 0.5);
      ctx.quadraticCurveTo(Math.cos(a) * s * 0.8, -s * 0.5 + Math.sin(a) * s * 0.8, Math.cos(a) * s, -s * 0.1 + Math.sin(a) * s * 0.5);
      ctx.stroke();
    }
  } else if (kind === 'thorn' || kind === 'crack' || kind === 'ribbons') {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * s * 0.55, s);
      ctx.quadraticCurveTo(i * s * 0.55 + s * 0.3, 0, i * s * 0.4, -s);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i * s * 0.5, -s * 0.2); ctx.lineTo(i * s * 0.5 + s * 0.4, -s * 0.45); ctx.stroke();
    }
  } else { // arm and anything else: flexed power disc
    ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, 6.29); ctx.fill();
    drawText(ctx, '+', 0, 1, `700 ${Math.round(size * 0.9)}px Verdana, sans-serif`, PALETTE.ink);
  }
  ctx.restore();
}
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const s = cardStats(card);
  const rarity = RARITY_COLORS[s.rarity] || '#999';
  ctx.save();
  if (opts.angle) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = opts.hover ? 22 : 10; ctx.shadowOffsetY = 6;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = opts.dim ? '#cfc0a4' : PALETTE.paper; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = rarity; ctx.lineWidth = opts.hover ? 5 : 4; ctx.stroke();
  // name band
  roundRect(ctx, x + 7, y + 7, w - 14, 34, 8);
  ctx.fillStyle = PALETTE.ink; ctx.fill();
  drawText(ctx, s.name, x + w / 2 + 8, y + 25, w > 160 ? FONT.small : '700 13px Verdana, sans-serif', PALETTE.white);
  // cost orb
  ctx.beginPath(); ctx.arc(x + 20, y + 20, 17, 0, 6.29);
  ctx.fillStyle = s.unplayable ? '#8e44ad' : PALETTE.teal; ctx.fill();
  ctx.strokeStyle = PALETTE.white; ctx.lineWidth = 3; ctx.stroke();
  drawText(ctx, s.unplayable ? 'X' : String(s.cost), x + 20, y + 21, FONT.mid, PALETTE.ink);
  // art window
  const artY = y + 48; const artH = h * 0.36;
  const grad = ctx.createLinearGradient(x, artY, x, artY + artH);
  grad.addColorStop(0, PALETTE.skyMid); grad.addColorStop(1, PALETTE.skyLow);
  roundRect(ctx, x + 10, artY, w - 20, artH, 10);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = rarity; ctx.lineWidth = 2; ctx.stroke();
  drawIcon(ctx, s.icon, x + w / 2, artY + artH / 2, Math.min(w, artH) * 0.78, PALETTE.sun);
  drawText(ctx, s.kind.toUpperCase() + ' - ' + s.rarity.toUpperCase(), x + w / 2, artY + artH + 15,
    '700 11px Verdana, sans-serif', rarity === '#ffc93c' ? '#9a7414' : rarity);
  wrapText(ctx, s.text, x + w / 2, artY + artH + 34, w - 22, 17, '14px Verdana, sans-serif', PALETTE.ink);
  if (opts.key) {
    ctx.beginPath(); ctx.arc(x + w - 16, y + h - 16, 12, 0, 6.29);
    ctx.fillStyle = PALETTE.ink; ctx.fill();
    drawText(ctx, opts.key, x + w - 16, y + h - 15, '700 12px Verdana, sans-serif', PALETTE.white);
  }
  ctx.restore();
}
export function drawHpBar(ctx, x, y, w, hp, maxHp, block) {
  roundRect(ctx, x, y, w, 24, 8);
  ctx.fillStyle = 'rgba(20,12,34,0.85)'; ctx.fill();
  const frac = clamp(hp / maxHp, 0, 1);
  if (frac > 0) {
    roundRect(ctx, x + 2, y + 2, (w - 4) * frac, 20, 6);
    ctx.fillStyle = frac > 0.35 ? '#c0392b' : '#e4572e'; ctx.fill();
  }
  ctx.strokeStyle = PALETTE.paper; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 24, 8); ctx.stroke();
  drawText(ctx, `${Math.max(0, hp)} / ${maxHp} HP`, x + w / 2, y + 13, FONT.small, PALETTE.white);
  if (block > 0) {
    ctx.beginPath(); ctx.arc(x - 4, y + 12, 17, 0, 6.29);
    ctx.fillStyle = PALETTE.blue; ctx.fill();
    ctx.strokeStyle = PALETTE.white; ctx.lineWidth = 2; ctx.stroke();
    drawText(ctx, String(block), x - 4, y + 13, FONT.small, PALETTE.white);
  }
}
// Creature art: bold silhouettes with glowing eyes, one shape per enemy.
export function drawCreature(ctx, enemy, x, y, size, time) {
  const bob = Math.sin(time * 0.003 + enemy.bobPhase) * 6;
  const s = size / 2;
  ctx.save(); ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(36,26,46,0.35)';
  ctx.beginPath(); ctx.ellipse(0, s * 1.02 - bob, s * 0.85, s * 0.18, 0, 0, 6.29); ctx.fill();
  const body = enemy.flash > 0 ? '#ffffff' : enemy.color;
  ctx.fillStyle = body; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  const shape = enemy.shape;
  if (shape === 'scorpion') {
    ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.95, s * 0.5, 0, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.7, s * 0.1); ctx.quadraticCurveTo(s * 1.35, -s * 0.7, s * 0.75, -s * 1.05);
    ctx.lineWidth = s * 0.22; ctx.strokeStyle = body; ctx.stroke();
    ctx.fillStyle = enemy.accent;
    ctx.beginPath(); ctx.arc(s * 0.72, -s * 1.08, s * 0.24, 0, 6.29); ctx.fill();
    ctx.fillStyle = body;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.arc(side * s * 1.05, s * 0.55, s * 0.34, 0, 6.29); ctx.fill(); ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3; ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(side * s * 0.6, s * 0.6);
        ctx.lineTo(side * s * (0.95 + i * 0.14), s * (0.95 + i * 0.06)); ctx.stroke();
      }
    }
  } else if (shape === 'vulture' || shape === 'djinn') {
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * s * 0.25, -s * 0.1);
      ctx.quadraticCurveTo(side * s * 1.5, -s * 0.95, side * s * 1.25, s * 0.35);
      ctx.quadraticCurveTo(side * s * 0.7, s * 0.05, side * s * 0.3, s * 0.45);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, s * 0.25, s * 0.52, s * 0.78, 0, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * 0.72, s * 0.42, 0, 6.29); ctx.fill(); ctx.stroke();
    if (shape === 'djinn') {
      ctx.fillStyle = enemy.accent;
      ctx.beginPath(); ctx.moveTo(-s * 0.42, -s * 0.95); ctx.lineTo(0, -s * 1.55); ctx.lineTo(s * 0.42, -s * 0.95); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.9); ctx.quadraticCurveTo(0, s * 1.5, s * 0.4, s * 0.9); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = enemy.accent;
      ctx.beginPath(); ctx.moveTo(-s * 0.18, -s * 0.55); ctx.lineTo(s * 0.3, -s * 0.42); ctx.lineTo(-s * 0.1, -s * 0.3); ctx.closePath(); ctx.fill();
    }
  } else if (shape === 'leviathan') {
    ctx.beginPath();
    ctx.moveTo(-s * 1.25, s * 0.8);
    ctx.quadraticCurveTo(-s * 0.9, -s * 0.55, -s * 0.1, -s * 0.35);
    ctx.quadraticCurveTo(s * 0.45, -s * 1.15, s * 1.0, -s * 0.75);
    ctx.quadraticCurveTo(s * 1.3, -s * 0.1, s * 1.05, s * 0.45);
    ctx.quadraticCurveTo(s * 0.4, s * 0.95, -s * 1.25, s * 0.8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = enemy.accent;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-s * 0.7 + i * s * 0.42, -s * 0.42 - (i % 2) * s * 0.22);
      ctx.lineTo(-s * 0.52 + i * s * 0.42, -s * 0.95 - (i % 2) * s * 0.22);
      ctx.lineTo(-s * 0.34 + i * s * 0.42, -s * 0.42 - (i % 2) * s * 0.22); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = PALETTE.white;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(s * 0.35 + i * s * 0.15, s * 0.18); ctx.lineTo(s * 0.43 + i * s * 0.15, s * 0.42); ctx.lineTo(s * 0.51 + i * s * 0.15, s * 0.18); ctx.closePath(); ctx.fill(); }
  } else if (shape === 'golem' || shape === 'knight' || shape === 'sphinx') {
    roundRect(ctx, -s * 0.72, -s * 0.35, s * 1.44, s * 1.3, 18); ctx.fill(); ctx.stroke();
    roundRect(ctx, -s * 0.48, -s * 1.15, s * 0.96, s * 0.85, 14); ctx.fill(); ctx.stroke();
    for (const side of [-1, 1]) {
      roundRect(ctx, side * s * 0.98 - s * 0.2, -s * 0.3, s * 0.4, s * 1.05, 14); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = enemy.accent;
    if (shape === 'knight') { ctx.fillRect(-s * 0.07, -s * 1.5, s * 0.14, s * 0.42); }
    if (shape === 'sphinx') {
      ctx.beginPath(); ctx.moveTo(-s * 0.48, -s * 1.05); ctx.lineTo(-s * 0.95, -s * 1.45); ctx.lineTo(-s * 0.85, -s * 0.55); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(s * 0.48, -s * 1.05); ctx.lineTo(s * 0.95, -s * 1.45); ctx.lineTo(s * 0.85, -s * 0.55); ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, s * 0.25, s * 0.3, 0, 6.29); ctx.fill();
  } else { // bandit, mummy, witch: robed figures
    ctx.beginPath(); ctx.moveTo(0, -s * 1.05);
    ctx.quadraticCurveTo(s * 0.85, -s * 0.55, s * 0.72, s * 0.95);
    ctx.lineTo(-s * 0.72, s * 0.95);
    ctx.quadraticCurveTo(-s * 0.85, -s * 0.55, 0, -s * 1.05);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = enemy.accent;
    if (shape === 'witch') {
      ctx.beginPath(); ctx.moveTo(-s * 0.75, -s * 0.78); ctx.lineTo(s * 0.75, -s * 0.78); ctx.lineTo(s * 0.15, -s * 1.65); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (shape === 'bandit') {
      ctx.beginPath(); ctx.arc(0, -s * 0.62, s * 0.42, 0, 6.29); ctx.fillStyle = '#e8b48a'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = enemy.accent;
      ctx.fillRect(-s * 0.52, -s * 1.02, s * 1.04, s * 0.3);
      ctx.fillRect(-s * 0.45, -s * 0.42, s * 0.9, s * 0.26);
      ctx.beginPath(); ctx.moveTo(s * 0.55, s * 0.2); ctx.lineTo(s * 1.2, -s * 0.45); ctx.lineTo(s * 1.28, -s * 0.1); ctx.lineTo(s * 0.7, s * 0.5); ctx.closePath(); ctx.fill();
    } else {
      ctx.strokeStyle = enemy.accent; ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.62, -s * 0.35 + i * s * 0.36); ctx.lineTo(s * 0.62, -s * 0.5 + i * s * 0.36); ctx.stroke(); }
    }
  }
  // glowing eyes
  const eyeY = shape === 'scorpion' ? s * 0.22 : shape === 'leviathan' ? -s * 0.42 : -s * 0.68;
  const eyeX = shape === 'leviathan' ? s * 0.72 : 0;
  ctx.fillStyle = '#ffe66d';
  ctx.shadowColor = '#ffe66d'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(eyeX - s * 0.2, eyeY, Math.max(3, s * 0.075), 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX + s * 0.2, eyeY, Math.max(3, s * 0.075), 0, 6.29); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();
}
export function drawMerchant(ctx, x, y, size, time) {
  // The player: a paper merchant with a wagon and a big teal scarf.
  const bob = Math.sin(time * 0.0035) * 4;
  const s = size / 2;
  ctx.save(); ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(36,26,46,0.35)';
  ctx.beginPath(); ctx.ellipse(0, s * 1.05 - bob, s * 1.05, s * 0.18, 0, 0, 6.29); ctx.fill();
  // wagon behind
  ctx.fillStyle = '#8a5a44'; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-s * 0.85, s * 0.25, s * 0.78, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = PALETTE.paper; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8a5a44'; ctx.fillRect(-s * 1.65, s * 0.22, s * 1.6, s * 0.34); ctx.strokeRect(-s * 1.65, s * 0.22, s * 1.6, s * 0.34);
  for (const wx of [-s * 1.35, -s * 0.4]) {
    ctx.beginPath(); ctx.arc(wx, s * 0.82, s * 0.3, 0, 6.29); ctx.fillStyle = PALETTE.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(wx, s * 0.82, s * 0.12, 0, 6.29); ctx.fillStyle = PALETTE.gold; ctx.fill();
  }
  // robe
  ctx.beginPath(); ctx.moveTo(s * 0.35, -s * 0.95);
  ctx.quadraticCurveTo(s * 1.05, -s * 0.4, s * 0.95, s * 0.95);
  ctx.lineTo(-s * 0.15, s * 0.95);
  ctx.quadraticCurveTo(-s * 0.2, -s * 0.45, s * 0.35, -s * 0.95);
  ctx.closePath(); ctx.fillStyle = PALETTE.teal; ctx.fill(); ctx.stroke();
  // head + turban + scarf tail
  ctx.beginPath(); ctx.arc(s * 0.38, -s * 0.78, s * 0.4, 0, 6.29);
  ctx.fillStyle = '#e8b48a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.38, -s * 1.02, s * 0.44, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = PALETTE.gold; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.05, -s * 0.55);
  ctx.quadraticCurveTo(-s * 0.75, -s * 0.35 + Math.sin(time * 0.006) * 8, -s * 0.95, s * 0.15);
  ctx.quadraticCurveTo(-s * 0.35, s * 0.05, s * 0.1, -s * 0.2); ctx.closePath();
  ctx.fillStyle = PALETTE.danger; ctx.fill();
  // fan of cards in hand
  for (let i = -1; i <= 1; i++) {
    ctx.save(); ctx.translate(s * 0.95, s * 0.15); ctx.rotate(i * 0.42);
    roundRect(ctx, -s * 0.16, -s * 0.62, s * 0.32, s * 0.62, 5);
    ctx.fillStyle = PALETTE.paper; ctx.fill(); ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(s * 0.52, -s * 0.8, 3.5, 0, 6.29); ctx.fill();
  ctx.restore();
}
function drawTopBar(ctx, state) {
  const run = state.run;
  ctx.fillStyle = 'rgba(29,20,64,0.88)'; ctx.fillRect(0, 0, VIEW.width, 54);
  ctx.strokeStyle = PALETTE.paperEdge; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(VIEW.width, 54); ctx.stroke();
  drawText(ctx, 'PAPER CARAVAN', 24, 28, '700 22px Georgia, serif', PALETTE.gold, 'left');
  if (run) {
    drawText(ctx, `Floor ${run.floor + 1} / 12`, 300, 28, FONT.mid, PALETTE.white, 'left');
    drawIcon(ctx, 'cross', 452, 27, 24, '#e4572e');
    drawText(ctx, `${run.hp} / ${run.maxHp}`, 472, 28, FONT.mid, PALETTE.white, 'left');
    drawIcon(ctx, 'coin', 580, 27, 26, PALETTE.gold);
    drawText(ctx, `${run.gold} Gold`, 600, 28, FONT.mid, PALETTE.gold, 'left');
    drawText(ctx, `Deck ${run.deck.length} cards`, 730, 28, FONT.small, PALETTE.white, 'left');
    run.relics.slice(0, 8).forEach((id, i) => {
      const rx = 880 + i * 34;
      ctx.beginPath(); ctx.arc(rx, 27, 15, 0, 6.29);
      ctx.fillStyle = 'rgba(246,231,200,0.16)'; ctx.fill();
      ctx.strokeStyle = PALETTE.paperEdge; ctx.lineWidth = 1.5; ctx.stroke();
      drawIcon(ctx, RELIC_BY_ID[id].icon, rx, 27, 20, PALETTE.gold);
    });
  }
  drawButton(ctx, state, { x: 1186, y: 9, w: 82, h: 36, label: 'Help', action: { type: 'help' }, color: PALETTE.paper, font: FONT.small });
}
function drawIntentBubble(ctx, enemy, x, y) {
  const intent = currentIntent(enemy);
  const label = intentLabel(intent, enemy.strength);
  ctx.font = FONT.mid;
  const w = ctx.measureText(label).width + 64;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  roundRect(ctx, x - w / 2, y - 24, w, 48, 24);
  ctx.fillStyle = intent.type === 'attack' ? '#c0392b' : intent.type === 'curse' ? '#6c3483' : '#24507a';
  ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.white; ctx.lineWidth = 3; ctx.stroke();
  drawIcon(ctx, intentIcon(intent), x - w / 2 + 28, y, 30, PALETTE.white);
  drawText(ctx, label, x + 16, y + 1, FONT.mid, PALETTE.white);
  ctx.beginPath(); ctx.moveTo(x - 10, y + 24); ctx.lineTo(x + 10, y + 24); ctx.lineTo(x, y + 38); ctx.closePath();
  ctx.fillStyle = PALETTE.white; ctx.fill();
  ctx.restore();
}
function drawStatusChips(ctx, enemy, x, y) {
  const chips = [];
  if (enemy.burn > 0) chips.push([`Burn ${enemy.burn}`, '#e67e22']);
  if (enemy.fragile > 0) chips.push([`Fragile ${enemy.fragile}`, '#7b5ea7']);
  if (enemy.strength > 0) chips.push([`Str +${enemy.strength}`, '#c0392b']);
  let cx = x - (chips.length - 1) * 52;
  for (const [label, color] of chips) {
    roundRect(ctx, cx - 48, y - 14, 96, 28, 14);
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = PALETTE.white; ctx.lineWidth = 2; ctx.stroke();
    drawText(ctx, label, cx, y + 1, FONT.small, PALETTE.white);
    cx += 104;
  }
}
export function enemySlots(count) {
  if (count === 1) return [{ x: 880, y: 282, size: 240 }];
  if (count === 2) return [{ x: 720, y: 272, size: 200 }, { x: 1035, y: 272, size: 200 }];
  return [{ x: 590, y: 278, size: 170 }, { x: 850, y: 266, size: 180 }, { x: 1100, y: 278, size: 170 }];
}
function drawCombat(ctx, state, time) {
  const { run, combat } = state;
  drawTopBar(ctx, state);
  const slots = enemySlots(combat.enemies.length);
  combat.enemies.forEach((enemy, i) => {
    if (enemy.hp <= 0) return;
    const slot = slots[i];
    const isTarget = combat.selected === i;
    if (isTarget) {
      ctx.save();
      ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4; ctx.setLineDash([12, 9]);
      ctx.beginPath(); ctx.ellipse(slot.x, slot.y + 18, slot.size * 0.72, slot.size * 0.66, 0, 0, 6.29); ctx.stroke();
      ctx.restore();
    }
    drawCreature(ctx, enemy, slot.x, slot.y, slot.size, time);
    drawIntentBubble(ctx, enemy, slot.x, slot.y - slot.size * 0.72 - 18);
    drawText(ctx, enemy.name + (enemy.boss ? ' - BOSS' : enemy.elite ? ' - ELITE' : '') + (isTarget ? '  [TARGET]' : ''),
      slot.x, slot.y + slot.size * 0.62, FONT.mid, PALETTE.white);
    drawHpBar(ctx, slot.x - 105, slot.y + slot.size * 0.62 + 16, 210, enemy.hp, enemy.maxHp, enemy.block);
    drawStatusChips(ctx, enemy, slot.x, slot.y + slot.size * 0.62 + 58);
    state.buttons.push({ x: slot.x - slot.size * 0.6, y: slot.y - slot.size * 0.65, w: slot.size * 1.2, h: slot.size * 1.3,
      label: '', action: { type: 'target', index: i }, invisible: true });
  });
  // player
  drawMerchant(ctx, 255, 318, 205, time);
  drawText(ctx, 'You, the Paper Merchant', 255, 438, FONT.mid, PALETTE.white);
  drawHpBar(ctx, 150, 452, 210, run.hp, run.maxHp, combat.block);
  const playerChips = [];
  if (combat.strength) playerChips.push(`Strength +${combat.strength}`);
  if (combat.thorns) playerChips.push(`Thorns ${combat.thorns}`);
  if (playerChips.length) drawText(ctx, playerChips.join('   '), 255, 488, FONT.small, PALETTE.gold);
  if (state.banner) {
    ctx.save(); ctx.globalAlpha = clamp(state.bannerT, 0, 1);
    drawPanel(ctx, 36, 68, 400, 52);
    drawText(ctx, state.banner, 236, 95, FONT.mid, PALETTE.gold);
    ctx.restore();
  }
  // energy orb
  ctx.save();
  ctx.shadowColor = PALETTE.teal; ctx.shadowBlur = 22;
  ctx.beginPath(); ctx.arc(92, 612, 52, 0, 6.29);
  ctx.fillStyle = '#14524c'; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.teal; ctx.lineWidth = 5; ctx.stroke();
  drawText(ctx, `${combat.energy}/${combat.maxEnergy}`, 92, 604, '700 34px Verdana, sans-serif', PALETTE.white);
  drawText(ctx, 'ENERGY', 92, 634, '700 13px Verdana, sans-serif', PALETTE.teal);
  ctx.restore();
  // piles
  drawPile(ctx, state, 178, 648, combat.drawPile.length, 'DECK', 'deckView');
  drawPile(ctx, state, 1102, 648, combat.discardPile.length, 'DISCARD', 'discardView');
  // hand of cards, fanned
  const hand = combat.hand;
  const cardW = 152; const cardH = 214;
  const spread = hand.length <= 5 ? 158 : Math.min(158, 760 / Math.max(1, hand.length - 1));
  const startX = 640 - ((hand.length - 1) * spread) / 2 - cardW / 2;
  hand.forEach((card, i) => {
    const s = cardStats(card);
    const affordable = !s.unplayable && s.cost <= combat.energy && (!s.goldCost || run.gold >= s.goldCost);
    const x = startX + i * spread;
    const lift = state.hoverCard === i ? -34 : Math.abs(i - (hand.length - 1) / 2) * 7;
    const y = 492 + lift;
    drawCard(ctx, card, x, y, cardW, cardH, { hover: state.hoverCard === i, dim: !affordable, key: String(i + 1) });
    state.buttons.push({ x, y, w: cardW, h: cardH, label: '', action: { type: 'playCard', index: i }, invisible: true, cardIndex: i });
  });
  drawText(ctx, `YOUR HAND - click a card or press 1-${Math.min(9, hand.length)}`, 640, 476, '700 13px Verdana, sans-serif', 'rgba(255,248,234,0.85)');
  drawButton(ctx, state, { x: 1062, y: 496, w: 196, h: 62, label: 'END TURN  (E)',
    action: { type: 'endTurn' }, color: PALETTE.danger, textColor: PALETTE.white, font: FONT.big });
  drawButton(ctx, state, { x: 36, y: 134, w: 92, h: 44, label: 'Map (M)', action: { type: 'mapOverlay' }, color: PALETTE.paper, font: FONT.small });
  drawButton(ctx, state, { x: 138, y: 134, w: 92, h: 44, label: 'Deck (D)', action: { type: 'deckView' }, color: PALETTE.paper, font: FONT.small });
  drawText(ctx, `Turn ${combat.turn}`, 1160, 580, FONT.small, PALETTE.white);
}
function drawPile(ctx, state, x, y, count, label, actionType) {
  ctx.save();
  for (let i = 2; i >= 0; i--) {
    roundRect(ctx, x - 34 + i * 3, y - 46 - i * 3, 68, 92, 9);
    ctx.fillStyle = i === 0 ? PALETTE.violet : '#5d4a7a'; ctx.fill();
    ctx.strokeStyle = PALETTE.paper; ctx.lineWidth = 2; ctx.stroke();
  }
  drawIcon(ctx, 'kite', x, y - 12, 40, PALETTE.gold);
  drawText(ctx, String(count), x, y + 22, FONT.big, PALETTE.white);
  drawText(ctx, label, x, y + 58, '700 12px Verdana, sans-serif', PALETTE.white);
  ctx.restore();
  state.buttons.push({ x: x - 40, y: y - 54, w: 80, h: 112, label: '', action: { type: actionType }, invisible: true });
}
function drawMapScreen(ctx, state, time, overlay = false) {
  const { run } = state;
  if (!overlay) drawTopBar(ctx, state);
  else { ctx.fillStyle = 'rgba(20,12,34,0.82)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height); }
  drawText(ctx, 'THE ROAD ACROSS THE CURSED DESERT', 640, overlay ? 52 : 88, FONT.heading, PALETTE.white);
  drawText(ctx, 'Pick a glowing room. Every road ends at the Sandstorm Djinn, and the run ends there.',
    640, overlay ? 84 : 120, FONT.body, PALETTE.paper);
  const area = { x: 215, y: 118, w: 700, h: 560 };
  const avail = overlay ? [] : availableNodes(run.map, run.nodeId);
  // edges
  for (const row of run.map.rows) for (const node of row) {
    const from = nodePosition(run.map, node, area);
    for (const nextId of node.next) {
      const to = nodePosition(run.map, run.map.byId[nextId], area);
      const taken = node.visited && run.map.byId[nextId].visited;
      const open = avail.includes(nextId) && (run.nodeId === node.id || !run.nodeId);
      ctx.strokeStyle = taken ? PALETTE.gold : open ? 'rgba(46,196,182,0.95)' : 'rgba(246,231,200,0.4)';
      ctx.lineWidth = taken || open ? 4 : 2;
      ctx.setLineDash(taken || open ? [] : [6, 7]);
      ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const row of run.map.rows) for (const node of row) {
    const pos = nodePosition(run.map, node, area);
    const info = NODE_INFO[node.type];
    const isAvail = avail.includes(node.id);
    const isCurrent = run.nodeId === node.id;
    const radius = node.type === 'boss' ? 34 : 21;
    if (isAvail) {
      ctx.save();
      ctx.shadowColor = PALETTE.teal; ctx.shadowBlur = 18 + Math.sin(time * 0.006) * 8;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, radius + 7, 0, 6.29);
      ctx.strokeStyle = PALETTE.teal; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(pos.x, pos.y, radius, 0, 6.29);
    ctx.fillStyle = node.visited ? '#5d4a7a' : PALETTE.ink; ctx.fill();
    ctx.strokeStyle = isCurrent ? PALETTE.gold : info.color; ctx.lineWidth = isCurrent ? 5 : 3; ctx.stroke();
    drawIcon(ctx, info.icon, pos.x, pos.y, radius * 1.25, node.visited ? '#b8a8cc' : info.color);
    drawText(ctx, info.label, pos.x + radius + 6, pos.y + 1, '700 12px Verdana, sans-serif',
      isAvail ? PALETTE.teal : 'rgba(255,248,234,0.92)', 'left');
    if (isCurrent) drawText(ctx, 'YOU ARE HERE', pos.x, pos.y - radius - 16, '700 12px Verdana, sans-serif', PALETTE.gold);
    if (isAvail && !overlay) {
      state.buttons.push({ x: pos.x - radius - 8, y: pos.y - radius - 8, w: (radius + 8) * 2, h: (radius + 8) * 2,
        label: '', action: { type: 'enterNode', nodeId: node.id }, invisible: true });
    }
  }
  drawText(ctx, 'START', area.x + area.w / 2, area.y + area.h + 18, FONT.small, PALETTE.teal);
  // legend
  const lx = 985;
  drawPanel(ctx, lx - 28, 150, 250, 330);
  drawText(ctx, 'ROOMS', lx + 97, 182, FONT.big, PALETTE.gold);
  Object.entries(NODE_INFO).filter(([k]) => k !== 'start').forEach(([key, info], i) => {
    const y = 226 + i * 42;
    ctx.beginPath(); ctx.arc(lx + 8, y, 17, 0, 6.29);
    ctx.fillStyle = PALETTE.ink; ctx.fill();
    ctx.strokeStyle = info.color; ctx.lineWidth = 3; ctx.stroke();
    drawIcon(ctx, info.icon, lx + 8, y, 22, info.color);
    const note = { battle: 'win a card + gold', elite: 'hard, wins a relic', rest: 'heal or upgrade', shop: 'spend your gold', event: 'a risky choice', boss: 'ends the run' }[key];
    drawText(ctx, `${info.label} - ${note}`, lx + 36, y, '14px Verdana, sans-serif', PALETTE.white, 'left');
  });
  if (overlay) {
    drawButton(ctx, state, { x: 540, y: 646, w: 200, h: 52, label: 'Close (M)', action: { type: 'closeOverlay' }, color: PALETTE.paper });
  }
}
function drawTitle(ctx, state, time) {
  drawMerchant(ctx, 300, 420, 300, time);
  drawCreature(ctx, { shape: 'djinn', color: '#e4572e', accent: '#ffc93c', flash: 0, bobPhase: 2 }, 1030, 330, 270, time);
  drawText(ctx, 'PAPER CARAVAN', 640, 128, '700 82px Georgia, serif', PALETTE.gold);
  drawText(ctx, 'A ROGUELIKE DECKBUILDER ACROSS THE CURSED DESERT', 640, 182, '700 19px Verdana, sans-serif', PALETTE.white);
  wrapText(ctx, 'Build a deck of paper wonders, read every enemy intent before it lands, ' +
    'and cross 12 floors of battles, campfires, merchants and mysteries to face the Sandstorm Djinn.',
    640, 226, 760, 26, FONT.body, PALETTE.paper);
  const features = ['28 cards, 3 rarities', '10 enemies with intents', 'Branching map of rooms', 'Relics, gold and upgrades'];
  features.forEach((f, i) => {
    const x = 640 + (i - 1.5) * 252;
    roundRect(ctx, x - 118, 292, 236, 40, 20);
    ctx.fillStyle = 'rgba(36,26,46,0.78)'; ctx.fill();
    ctx.strokeStyle = PALETTE.teal; ctx.lineWidth = 2; ctx.stroke();
    drawText(ctx, f, x, 313, FONT.small, PALETTE.white);
  });
  drawButton(ctx, state, { x: 490, y: 468, w: 300, h: 72, label: 'START A NEW RUN',
    action: { type: 'newRun' }, color: PALETTE.danger, textColor: PALETTE.white, font: FONT.big });
  drawButton(ctx, state, { x: 520, y: 558, w: 240, h: 52, label: 'How to Play',
    action: { type: 'help' }, color: PALETTE.paper });
  drawText(ctx, 'Mouse + keyboard: click cards, 1-9 play, E end turn, M map, D deck',
    640, 652, FONT.small, 'rgba(255,248,234,0.9)');
  drawText(ctx, `Run seed ${state.seed} - every run shuffles the road, the deck rewards and the relics`,
    640, 682, FONT.tiny, 'rgba(255,248,234,0.75)');
}
function drawReward(ctx, state, time) {
  drawTopBar(ctx, state);
  const reward = state.reward;
  drawPanel(ctx, 190, 92, 900, 560);
  drawText(ctx, 'VICTORY - CHOOSE A CARD FOR YOUR DECK', 640, 140, FONT.heading, PALETTE.gold);
  let sub = `You looted ${reward.gold} Gold`;
  if (reward.relic) sub += ` and found the ${RELIC_BY_ID[reward.relic].name}: ${RELIC_BY_ID[reward.relic].text}`;
  wrapText(ctx, sub, 640, 182, 820, 24, FONT.body, PALETTE.white);
  const cards = reward.cards;
  const cardW = 196; const cardH = 276;
  const totalW = cards.length * cardW + (cards.length - 1) * 34;
  cards.forEach((card, i) => {
    const x = 640 - totalW / 2 + i * (cardW + 34);
    const hover = state.mouse.x >= x && state.mouse.x <= x + cardW && state.mouse.y >= 222 && state.mouse.y <= 222 + cardH;
    drawCard(ctx, card, x, 222 + (hover ? -12 : 0), cardW, cardH, { hover });
    state.buttons.push({ x, y: 210, w: cardW, h: cardH + 12, label: '', action: { type: 'pickReward', index: i }, invisible: true });
  });
  drawText(ctx, `Your deck grows from ${state.run.deck.length} to ${state.run.deck.length + 1} cards, or skip to keep it lean.`,
    640, 540, FONT.body, PALETTE.paper);
  drawButton(ctx, state, { x: 540, y: 572, w: 200, h: 54, label: 'Skip Card', action: { type: 'skipReward' }, color: PALETTE.paper });
}
function drawRest(ctx, state, time) {
  drawTopBar(ctx, state);
  drawPanel(ctx, 240, 100, 800, 530);
  drawText(ctx, 'CAMPFIRE AMONG THE DUNES', 640, 148, FONT.heading, PALETTE.gold);
  // campfire
  ctx.save(); ctx.translate(640, 300);
  ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-78, 62); ctx.lineTo(78, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-78, 30); ctx.lineTo(78, 62); ctx.stroke();
  const flicker = 1 + Math.sin(time * 0.012) * 0.08;
  ctx.scale(1, flicker);
  drawIcon(ctx, 'flame', 0, -8, 150, PALETTE.danger);
  ctx.restore();
  const heal = Math.round(state.run.maxHp * 0.3);
  drawText(ctx, 'Rest once, then the road calls again.', 640, 430, FONT.body, PALETTE.paper);
  drawButton(ctx, state, { x: 330, y: 472, w: 290, h: 66, label: `Rest: Heal ${heal} HP`,
    action: { type: 'restHeal' }, color: PALETTE.green, textColor: PALETTE.white, font: FONT.mid });
  drawButton(ctx, state, { x: 660, y: 472, w: 290, h: 66, label: 'Upgrade a Card',
    action: { type: 'restUpgrade' }, color: PALETTE.teal, font: FONT.mid });
}
function drawCardPicker(ctx, state, title, subtitle, cards, actionType, backLabel) {
  drawTopBar(ctx, state);
  drawPanel(ctx, 90, 84, 1100, 580);
  drawText(ctx, title, 640, 126, FONT.heading, PALETTE.gold);
  drawText(ctx, subtitle, 640, 162, FONT.body, PALETTE.paper);
  const perRow = 7; const cardW = 138; const cardH = 194;
  cards.slice(0, 21).forEach((card, i) => {
    const row = Math.floor(i / perRow); const col = i % perRow;
    const x = 640 - (perRow * (cardW + 12)) / 2 + col * (cardW + 12);
    const y = 192 + row * (cardH + 14);
    const hover = state.mouse.x >= x && state.mouse.x <= x + cardW && state.mouse.y >= y && state.mouse.y <= y + cardH;
    drawCard(ctx, card, x, y, cardW, cardH, { hover });
    state.buttons.push({ x, y, w: cardW, h: cardH, label: '', action: { type: actionType, uid: card.uid }, invisible: true });
  });
  if (backLabel) drawButton(ctx, state, { x: 540, y: 612, w: 200, h: 44, label: backLabel,
    action: { type: 'closeOverlay' }, color: PALETTE.paper, font: FONT.small });
}
function drawShop(ctx, state, time) {
  drawTopBar(ctx, state);
  const shop = state.shop;
  drawPanel(ctx, 120, 84, 1040, 580);
  drawText(ctx, 'THE WANDERING MERCHANT', 640, 126, FONT.heading, PALETTE.gold);
  drawText(ctx, `"Paper for gold, traveller. You carry ${state.run.gold} Gold."`, 640, 162, FONT.body, PALETTE.paper);
  const cardW = 176; const cardH = 248;
  shop.cards.forEach((item, i) => {
    const x = 250 + i * (cardW + 36);
    drawCard(ctx, item.card, x, 196, cardW, cardH, { dim: item.sold || state.run.gold < item.price });
    if (item.sold) drawText(ctx, 'SOLD', x + cardW / 2, 320, FONT.big, PALETTE.danger);
    drawButton(ctx, state, { x: x + 18, y: 458, w: cardW - 36, h: 44,
      label: item.sold ? 'Sold' : `Buy - ${item.price} Gold`, disabled: item.sold || state.run.gold < item.price,
      action: { type: 'buyCard', index: i }, color: PALETTE.gold, font: FONT.small });
  });
  if (shop.relic) {
    const relic = RELIC_BY_ID[shop.relic];
    drawIcon(ctx, relic.icon, 955, 262, 84, PALETTE.gold);
    drawText(ctx, relic.name, 955, 330, FONT.mid, PALETTE.white);
    wrapText(ctx, relic.text, 955, 362, 210, 20, '14px Verdana, sans-serif', PALETTE.paper);
    drawButton(ctx, state, { x: 872, y: 458, w: 166, h: 44,
      label: shop.relicSold ? 'Sold' : `Buy - ${shop.relicPrice} Gold`,
      disabled: shop.relicSold || state.run.gold < shop.relicPrice,
      action: { type: 'buyRelic' }, color: PALETTE.gold, font: FONT.small });
  }
  drawButton(ctx, state, { x: 250, y: 540, w: 320, h: 56,
    label: shop.removed ? 'Card Removed' : `Remove a Card - ${shop.removePrice} Gold`,
    disabled: shop.removed || state.run.gold < shop.removePrice,
    action: { type: 'shopRemove' }, color: PALETTE.paper, font: FONT.small });
  drawButton(ctx, state, { x: 760, y: 540, w: 260, h: 56, label: 'Leave Shop',
    action: { type: 'leaveRoom' }, color: PALETTE.teal, font: FONT.mid });
}
function drawEvent(ctx, state, time) {
  drawTopBar(ctx, state);
  const ev = state.event;
  drawPanel(ctx, 290, 110, 700, 500);
  drawIcon(ctx, ev.icon, 640, 205, 92, PALETTE.gold);
  drawText(ctx, ev.title, 640, 282, FONT.heading, PALETTE.gold);
  wrapText(ctx, ev.text, 640, 332, 600, 27, FONT.body, PALETTE.white);
  ev.choices.forEach((choice, i) => {
    drawButton(ctx, state, { x: 390, y: 420 + i * 76, w: 500, h: 60, label: choice.label,
      action: { type: 'eventChoice', index: i }, color: i === 0 ? PALETTE.teal : PALETTE.paper, font: FONT.small });
  });
}
function drawEnd(ctx, state, time) {
  const run = state.run;
  const won = state.screen === 'victory';
  if (won) drawMerchant(ctx, 640, 300, 260, time);
  else drawCreature(ctx, { shape: 'djinn', color: '#e4572e', accent: '#ffc93c', flash: 0, bobPhase: 1 }, 640, 285, 250, time);
  drawText(ctx, won ? 'THE CARAVAN CROSSES!' : 'THE DESERT KEEPS ITS TOLL', 640, 110, '700 52px Georgia, serif',
    won ? PALETTE.gold : PALETTE.danger);
  drawText(ctx, won ? 'The Sandstorm Djinn scatters into paper. Your deck wrote the road home.'
    : 'Your paper caravan settles into the sand. The next run shuffles a kinder road.',
    640, 158, FONT.body, PALETTE.white);
  drawPanel(ctx, 390, 452, 500, 150);
  const stats = [
    `Floors crossed: ${run.floor + (won ? 1 : 0)} / 12`,
    `Cards in final deck: ${run.deck.length}    Cards played: ${run.stats.cardsPlayed}`,
    `Enemies defeated: ${run.stats.kills}    Gold held: ${run.gold}`,
    `Relics found: ${run.relics.length}    Run seed: ${run.seed}`,
  ];
  stats.forEach((line, i) => drawText(ctx, line, 640, 488 + i * 30, FONT.body, PALETTE.paper));
  drawButton(ctx, state, { x: 490, y: 622, w: 300, h: 62, label: 'START A NEW RUN',
    action: { type: 'newRun' }, color: PALETTE.danger, textColor: PALETTE.white, font: FONT.big });
}
function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(20,12,34,0.86)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawPanel(ctx, 270, 70, 740, 580);
  drawText(ctx, 'HOW TO PLAY PAPER CARAVAN', 640, 118, FONT.heading, PALETTE.gold);
  const lines = [
    'Goal: cross the branching map and defeat the Sandstorm Djinn on floor 12.',
    'Combat: you have 3 Energy each turn. Click a card (or press 1-9) to play it.',
    'Attack cards hit the TARGET enemy. Click another enemy to retarget.',
    'Enemy intents show exactly what happens when you press END TURN (E):',
    'Attack numbers, Block, Strength, Hex curses and healing are all telegraphed.',
    'Block absorbs damage, then fades. Burn ticks each turn. Fragile adds +50% damage.',
    'After a battle pick 1 of 3 cards. Elites drop relics. Campfires heal or upgrade.',
    'Merchants sell cards and relics, and remove cards to keep your deck lean.',
    'Keys: 1-9 play card, E end turn, M map, D deck, H help, Esc close.',
    'Every run is seeded: new road, new rewards, new relics, new plans.',
  ];
  lines.forEach((line, i) => drawText(ctx, line, 640, 172 + i * 38, FONT.body, PALETTE.white));
  drawButton(ctx, state, { x: 540, y: 580, w: 200, h: 52, label: 'Close', action: { type: 'closeOverlay' }, color: PALETTE.paper });
}
function drawFloaters(ctx, state) {
  for (const f of state.floaters) {
    ctx.save(); ctx.globalAlpha = clamp(f.life, 0, 1);
    drawText(ctx, f.text, f.x, f.y, '700 34px Verdana, sans-serif', f.color);
    ctx.restore();
  }
  for (const p of state.particles) {
    ctx.save(); ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  }
}
export function renderGame(ctx, state, time) {
  state.buttons = [];
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawBackdrop(ctx, time);
  if (state.screen === 'title') drawTitle(ctx, state, time);
  else if (state.screen === 'map') drawMapScreen(ctx, state, time);
  else if (state.screen === 'combat') drawCombat(ctx, state, time);
  else if (state.screen === 'reward') drawReward(ctx, state, time);
  else if (state.screen === 'rest') drawRest(ctx, state, time);
  else if (state.screen === 'shop') drawShop(ctx, state, time);
  else if (state.screen === 'event') drawEvent(ctx, state, time);
  else if (state.screen === 'victory' || state.screen === 'defeat') drawEnd(ctx, state, time);
  else if (state.screen === 'upgradePick') {
    drawCardPicker(ctx, state, 'UPGRADE A CARD', 'Upgraded cards hit harder, block more, or cost less.',
      state.run.deck.filter((c) => !c.upgraded), 'upgradeCard', 'Back');
  } else if (state.screen === 'removePick') {
    drawCardPicker(ctx, state, 'REMOVE A CARD', 'A lean deck draws its best cards more often.',
      state.run.deck, 'removeCard', 'Back');
  }
  if (state.overlay === 'map' && state.screen === 'combat') drawMapScreen(ctx, state, time, true);
  if (state.overlay === 'deck') {
    drawCardPicker(ctx, state, 'YOUR DECK', `${state.run.deck.length} cards - this is the deck you are building.`,
      state.run.deck, 'noop', 'Close (D)');
  }
  if (state.overlay === 'discard' && state.combat) {
    drawCardPicker(ctx, state, 'DISCARD PILE', 'These reshuffle into your deck when it runs out.',
      state.combat.discardPile, 'noop', 'Close');
  }
  if (state.overlay === 'help') drawHelp(ctx, state);
  drawFloaters(ctx, state);
  ctx.restore();
}
