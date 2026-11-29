import type { SignBoard } from '../../render/sign-board.ts';

const header = '[Placeholder: DELIVERIES OPEN PLOT]';
export function growingLines(
  wood: number,
  woodNeed: number,
  freight: number,
  freightNeed: number,
  thanks = '',
  goods: 'Stone' | 'Steel' | 'Salt' | 'Copper' = 'Stone',
  kitOwed = false,
) {
  return [
    header,
    ...(woodNeed ? [`[Placeholder: Timber ${wood} / ${woodNeed}]`] : []),
    ...(freightNeed ? [`[Placeholder: ${goods} ${freight} / ${freightNeed}]`] : []),
    woodNeed
      ? freightNeed
        ? '[Placeholder: Camp & Quarry · Pick 1 of 2]'
        : '[Placeholder: Camp trains · Pick 1 of 2]'
      : freight >= freightNeed
        ? '[Placeholder: Build Plot 1 first]'
        : goods === 'Copper'
          ? '[Placeholder: High Gorge trains bring copper]'
          : kitOwed
            ? '[Placeholder: Wall kit first · Call at Saltpan & Quay]'
            : `[Placeholder: ${goods === 'Salt' ? 'Saltpan' : goods === 'Stone' ? 'Quarry' : 'Ringworks'} trains · Pick 1 of 2 at 16]`,
    ...(thanks ? [thanks] : []),
  ];
}

// Placeholder words for The Boogler; icons and counts follow the depot boards. Paint only: instantiate owns signs.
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
    const rows = lines.flatMap((line) => (line.startsWith('[Placeholder: Thanks ') ? line.split(/(?<=,) /) : [line]));
    const copper = lines[1]?.match(/^\[Placeholder: Copper (\d+ \/ \d+)\]$/);
    const step = (ch * (copper ? 0.57 : 0.88)) / rows.length;
    if (copper) {
      g.fillStyle = '#ffd69b';
      g.font = `900 ${ch * 0.36}px Figtree, system-ui, sans-serif`;
      g.fillText(copper[1]!, cw / 2, ch * 0.2, cw * 0.92);
    }
    rows.forEach((line, i) => {
      const y = ch * (copper ? 0.38 : 0.06) + step * (i + 0.5);
      g.fillStyle = '#fff5dc';
      g.font = `900 ${step * 0.58}px Figtree, system-ui, sans-serif`;
      g.fillText(line, cw / 2, y, cw * 0.9);
      const count = lines[i]?.match(/^\[Placeholder: (?:Timber|Stone|Steel|Salt|Copper) (\d+) \/ (\d+)\]$/);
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
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillStyle = money >= price ? '#369f91' : '#66584c';
    g.fillRect(cw * 0.045, ch * 0.055, cw * 0.91, ch * 0.19);
    const text = (line: string, y: number, size: number) => {
      g.font = '900 ' + ch * size + 'px Figtree, system-ui, sans-serif';
      g.fillStyle = '#fff5dc';
      g.fillText(line, cw / 2, ch * y, cw * 0.88);
    };
    text(lines[0]!, 0.15, 0.14);
    text(lines[1]!, 0.37, 0.2);
    text(lines[2]!, 0.55, 0.15);
    text('+1 rider/min   ' + money + ' / ' + price, 0.75, 0.15);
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
