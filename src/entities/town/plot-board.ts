import type { SignBoard } from '../../render/sign-board.ts';

const header = 'DELIVERIES OPEN PLOT';
export function growingLines(
  wood: number,
  woodNeed: number,
  freight: number,
  freightNeed: number,
  thanks = '',
  goods: 'Stone' | 'Steel' | 'Salt' | 'Copper' = 'Stone',
) {
  return [
    header,
    ...(woodNeed ? [`Timber ${wood} / ${woodNeed}`] : []),
    ...(freightNeed ? [`${goods} ${freight} / ${freightNeed}`] : []),
    woodNeed
      ? freightNeed
        ? 'Camp & Quarry · Pick 1 of 2'
        : 'Camp trains · Pick 1 of 2'
      : freight >= freightNeed
        ? 'Build Plot 1 first'
        : goods === 'Copper'
          ? 'High Gorge trains bring copper'
          : goods === 'Salt'
            ? 'Saltpan trains bring salt'
            : `${goods === 'Stone' ? 'Quarry' : 'Ringworks'} trains · Pick 1 of 2 at 16`,
    ...(thanks ? [thanks] : []),
  ];
}

// Drafted board words for the owner; icons and counts follow the depot boards. Paint only: instantiate owns signs.
export function paintBoard(
  { g, cw, ch }: Pick<SignBoard, 'g' | 'cw' | 'ch'>,
  lines: readonly string[],
  material: 'timber' | 'stone' = 'timber',
) {
  g.fillStyle = '#493522';
  g.fillRect(0, 0, cw, ch);
  g.strokeStyle = '#edcf8c';
  g.lineWidth = ch * 0.025;
  g.strokeRect(ch * 0.04, ch * 0.04, cw - ch * 0.08, ch - ch * 0.08);
  if (lines[0] === header) {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const rows = lines.flatMap((line) => {
      if (line.startsWith('Thanks ')) return line.split(/(?<=,) /);
      // Keep the full Canopy source readable from across the tracks.
      if (lines[1]?.startsWith('Copper ') && line.includes(' trains ')) {
        const split = line.indexOf(' trains ') + ' trains'.length;
        return [line.slice(0, split), line.slice(split + 1)];
      }
      return [line];
    });
    const step = (ch * 0.86) / rows.length;
    rows.forEach((line, i) => {
      const y = ch * 0.05 + step * (i + 0.5);
      const count = line.match(/^(?:Timber|Stone|Steel|Salt|Copper) (\d+) \/ (\d+)$/);
      g.fillStyle = '#fff5dc';
      g.font = `900 ${step * (count ? 0.9 : i === 0 ? 0.62 : 0.74)}px Figtree, system-ui, sans-serif`;
      g.fillText(line, cw / 2, y, cw * 0.9);
      if (!count) return;
      g.fillStyle = '#897968';
      g.fillRect(cw * 0.1, y + step * 0.34, cw * 0.8, step * 0.12);
      g.fillStyle = '#78cfbc';
      g.fillRect(cw * 0.1, y + step * 0.34, (cw * 0.8 * Number(count[1])) / Number(count[2]), step * 0.12);
    });
    return;
  }
  if (material === 'stone') {
    const thanks = lines[1] || '';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const fit = (text: string, y: number, size: number) => {
      const px = ch * size;
      g.font = `900 ${px}px Figtree, system-ui, sans-serif`;
      const width = g.measureText(text).width;
      if (width > cw * 0.9) g.font = `900 ${(px * cw * 0.9) / width}px Figtree, system-ui, sans-serif`;
      g.fillText(text, cw / 2, ch * y, cw * 0.9);
    };
    g.fillStyle = '#fff5dc';
    fit(lines[0]!, thanks ? 0.24 : 0.5, 0.3);
    if (thanks) {
      g.fillStyle = '#edcf8c';
      const rows = thanks.split(/(?<=,) /);
      const step = 0.58 / rows.length;
      rows.forEach((row, i) => fit(row, 0.35 + (i + 0.5) * step, Math.min(0.22, step * 0.9)));
    }
    return;
  }
  if (lines.length === 5) {
    const money = Number(lines[3]),
      price = Number(lines[4]);
    const tall = ch > cw;
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillStyle = money >= price ? '#369f91' : '#66584c';
    g.fillRect(cw * 0.045, ch * 0.055, cw * 0.91, ch * (tall ? 0.13 : 0.19));
    const text = (line: string, y: number, size: number) => {
      g.font = '900 ' + ch * size + 'px Figtree, system-ui, sans-serif';
      g.fillStyle = '#fff5dc';
      g.fillText(line, cw / 2, ch * y, cw * 0.88);
    };
    const income = '+1 rider/min';
    const balance = money + ' / ' + price;
    if (tall) {
      text(lines[0]!, 0.12, 0.105);
      // The paired Quay offers have room to stack short lines above each post.
      const name = lines[1]!.split(' ');
      text(name.shift()!, 0.26, 0.14);
      text(name.join(' '), 0.39, 0.14);
      const words = lines[2]!.split(' ');
      const first = words.splice(0, Math.ceil(words.length / 2)).join(' ');
      text(first, 0.51, 0.105);
      text(words.join(' '), 0.61, 0.105);
      text(income, 0.72, 0.105);
      text(balance, 0.82, 0.105);
    } else {
      text(lines[0]!, 0.15, 0.14);
      text(lines[1]!, 0.37, 0.2);
      text(lines[2]!, 0.55, 0.15);
      text(income + '   ' + balance, 0.75, 0.15);
    }
    g.fillStyle = '#897968';
    g.fillRect(cw * 0.08, ch * 0.86, cw * 0.84, ch * 0.06);
    g.fillStyle = '#78cfbc';
    g.fillRect(cw * 0.08, ch * 0.86, cw * 0.84 * Math.min(1, money / Math.max(1, price)), ch * 0.06);
    return;
  }
  if (lines.length === 4) {
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.font = `900 ${ch * 0.19}px Figtree, system-ui, sans-serif`;
    for (let i = 0; i < lines.length; i++) {
      const y = ch * (0.15 + i * 0.235);
      g.fillStyle = i === 1 ? '#edcf8c' : '#fff5dc';
      g.fillText(lines[i]!, cw * 0.18, y, cw * 0.77);
      if (i === 1 && lines[1] === 'Every train') {
        // The rack's grooved footing silhouette, in the same place as the house's rider.
        g.fillRect(cw * 0.065, y - ch * 0.025, cw * 0.07, ch * 0.075);
        g.fillRect(cw * 0.065, y - ch * 0.055, cw * 0.025, ch * 0.04);
        g.fillRect(cw * 0.11, y - ch * 0.055, cw * 0.025, ch * 0.04);
      } else if (i === 1) {
        // one rider silhouette, no font-dependent icon
        g.beginPath();
        g.arc(cw * 0.1, y - ch * 0.04, ch * 0.035, 0, Math.PI * 2);
        g.fill();
        g.fillRect(cw * 0.1 - ch * 0.035, y + ch * 0.005, ch * 0.07, ch * 0.065);
      } else if (i > 1) {
        g.beginPath();
        g.arc(cw * 0.1, y, ch * 0.045, 0, Math.PI * 2);
        g.stroke();
      }
    }
    return;
  }
  const timberOnly = lines.length === 2;
  g.fillStyle = '#fff5dc';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `900 ${ch * (timberOnly ? 0.3 : 0.24)}px Figtree, system-ui, sans-serif`;
  g.fillText(lines[0]!, cw / 2, ch * (timberOnly ? 0.28 : 0.2));
  lines.slice(1).forEach((line, i) => {
    const y = ch * (timberOnly ? 0.7 : i === 0 ? 0.51 : 0.8),
      r = ch * 0.055;
    g.fillStyle = i === 0 ? '#eac28a' : '#a9b9c1';
    if (i === 0) {
      for (const [x, dy] of [
        [cw * 0.1, r],
        [cw * 0.1 + r * 2.1, r],
        [cw * 0.1 + r, -r],
      ]) {
        g.beginPath();
        g.arc(x!, y + dy!, r, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      g.beginPath();
      g.moveTo(cw * 0.08, y + r);
      g.lineTo(cw * 0.09, y - r);
      g.lineTo(cw * 0.15, y - r * 1.4);
      g.lineTo(cw * 0.18, y + r);
      g.closePath();
      g.fill();
    }
    g.fillStyle = '#fff5dc';
    g.textAlign = 'left';
    g.font = `900 ${ch * (timberOnly ? 0.26 : 0.22)}px Figtree, system-ui, sans-serif`;
    g.fillText(line, cw * 0.23, y, cw * 0.71);
  });
}
