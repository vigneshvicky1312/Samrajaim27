import { FEST_CONFIG } from '../data/festData';

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadArenaPassPng(registration, crestSrc) {
  const width = 1080;
  const height = 680;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Outer charcoal frame
  ctx.fillStyle = '#141210';
  ctx.fillRect(0, 0, width, height);

  // Parchment card
  const pad = 28;
  ctx.fillStyle = '#F2E7D0';
  ctx.fillRect(pad, pad, width - pad * 2, height - pad * 2);

  // Brass border
  ctx.strokeStyle = '#D49B2A';
  ctx.lineWidth = 6;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  // Crimson header band
  const headerH = 112;
  ctx.fillStyle = '#B51F24';
  ctx.fillRect(pad, pad, width - pad * 2, headerH);

  ctx.strokeStyle = '#141210';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(pad, pad + headerH);
  ctx.lineTo(width - pad, pad + headerH);
  ctx.stroke();

  // Header text
  ctx.fillStyle = '#D49B2A';
  ctx.font = 'bold 16px Oswald, sans-serif';
  ctx.fillText('OFFICIAL PAID ARENA ENTRY PASS', pad + 32, pad + 40);

  ctx.fillStyle = '#F2E7D0';
  ctx.font = 'bold 46px Anton, Oswald, sans-serif';
  ctx.fillText(FEST_CONFIG.name, pad + 32, pad + 90);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#D49B2A';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(FEST_CONFIG.dates, width - pad - 32, pad + 44);
  ctx.fillStyle = '#F2E7D0';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`#${registration.passId}`, width - pad - 32, pad + 84);
  ctx.textAlign = 'left';

  // Watermark crest
  const crest = await loadImage(crestSrc);
  if (crest) {
    ctx.save();
    ctx.globalAlpha = 0.12;
    const cw = 300;
    const ch = (crest.height / crest.width) * cw;
    ctx.drawImage(crest, width - pad - cw - 30, pad + headerH + 60, cw, ch);
    ctx.restore();
  }

  // Body fields
  let y = pad + headerH + 46;
  const leftX = pad + 32;
  const midX = pad + 520;

  ctx.fillStyle = '#6B5E4C';
  ctx.font = 'bold 14px Oswald, sans-serif';
  ctx.fillText('TEAM LEAD / FIGHTER 1', leftX, y);
  ctx.fillText('INSTITUTION', midX, y);

  y += 34;
  ctx.fillStyle = '#141210';
  ctx.font = 'bold 30px Oswald, sans-serif';
  ctx.fillText((registration.leadName || '').toUpperCase().slice(0, 26), leftX, y);
  ctx.font = 'bold 22px Oswald, sans-serif';
  ctx.fillText((registration.college || '').toUpperCase().slice(0, 32), midX, y);

  y += 42;
  ctx.fillStyle = '#6B5E4C';
  ctx.font = 'bold 14px Oswald, sans-serif';
  ctx.fillText('REGISTERED BOUTS', leftX, y);

  y += 28;
  ctx.fillStyle = '#B51F24';
  ctx.font = 'bold 20px Oswald, sans-serif';
  const boutsLine = (registration.events || []).map((e) => e.title).join('  •  ');
  ctx.fillText(boutsLine.slice(0, 74), leftX, y);

  // All fighters
  const fighterNames = (registration.fighters || [])
    .map((f, idx) => `${idx + 1}. ${f.name}`)
    .filter(Boolean);
  if (fighterNames.length > 0) {
    y += 38;
    ctx.fillStyle = '#6B5E4C';
    ctx.font = 'bold 14px Oswald, sans-serif';
    ctx.fillText(`FIGHTERS (${fighterNames.length})`, leftX, y);

    y += 26;
    ctx.fillStyle = '#141210';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(fighterNames.join('   |   ').slice(0, 82), leftX, y);
  }

  // Payment metadata row
  y = height - pad - 150;
  ctx.strokeStyle = 'rgba(20, 18, 16, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftX, y - 22);
  ctx.lineTo(width - pad - 32, y - 22);
  ctx.stroke();

  ctx.fillStyle = '#6B5E4C';
  ctx.font = 'bold 13px Oswald, sans-serif';
  ctx.fillText('AMOUNT PAID', leftX, y);
  ctx.fillText('TRANSACTION ID', leftX + 220, y);
  ctx.fillText('MOBILE', leftX + 540, y);

  y += 28;
  ctx.fillStyle = '#B51F24';
  ctx.font = 'bold 26px Oswald, sans-serif';
  ctx.fillText(`₹${registration.totalAmount}`, leftX, y);

  ctx.fillStyle = '#141210';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(registration.transactionId || 'N/A', leftX + 220, y);
  ctx.fillText(registration.phone || 'N/A', leftX + 540, y);

  // PAID stamp
  ctx.save();
  ctx.translate(width - 175, height - 210);
  ctx.rotate(-0.2);
  ctx.strokeStyle = '#166534';
  ctx.lineWidth = 5;
  ctx.strokeRect(-72, -32, 144, 64);
  ctx.fillStyle = '#166534';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px Anton, Oswald, sans-serif';
  ctx.fillText('PAID', 0, 4);
  ctx.font = 'bold 11px Oswald, sans-serif';
  ctx.fillText((registration.gatewayLabel || 'VERIFIED').toUpperCase(), 0, 22);
  ctx.restore();

  // Bottom tear strip
  const stripY = height - pad - 96;
  ctx.fillStyle = '#E5D8BE';
  ctx.fillRect(pad + 3, stripY, width - pad * 2 - 6, 93);

  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = '#6B5E4C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, stripY);
  ctx.lineTo(width - pad, stripY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#141210';
  ctx.font = 'bold 14px Oswald, sans-serif';
  ctx.fillText(`VENUE: ${FEST_CONFIG.venue}`, leftX, stripY + 38);
  ctx.fillStyle = '#6B5E4C';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('Admit Registered Fighters • Show at Arena Gates', leftX, stripY + 64);

  // Barcode on bottom right
  const barcodeX = width - pad - 240;
  const seed = `${registration.passId}${registration.leadName}`;
  let bx = barcodeX;
  for (let i = 0; i < 36; i += 1) {
    const code = seed.charCodeAt(i % seed.length);
    const bw = (code + i * 7) % 3 === 0 ? 5 : (code + i) % 2 === 0 ? 3 : 2;
    const isGap = (code + i * 3) % 5 === 0;
    if (!isGap) {
      ctx.fillStyle = '#141210';
      ctx.fillRect(bx, stripY + 18, bw, 46);
    }
    bx += bw + 2;
  }
  ctx.fillStyle = '#141210';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(registration.passId, barcodeX + 35, stripY + 80);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `SamrajAim2k27-Pass-${registration.passId}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
