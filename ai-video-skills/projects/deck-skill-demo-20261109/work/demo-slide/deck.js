/* deck.js — draws .chart[data-chart] as SVG for the browser preview and PDF.
 * The PowerPoint export replaces each chart with a native, editable chart built
 * from the same JSON, so keep the data in data-chart (not in the SVG).
 *
 * data-chart = {
 *   "type": "bar" | "hbar" | "stacked" | "hstacked" | "line" | "area" | "pie" | "doughnut",
 *   "labels": ["2023", "2024", "2025"],
 *   "series": [{"name": "Revenue", "values": [1.2, 2.8, 5.1]}],
 *   "unit": "%" | "$" | "k" (optional), "showValues": true, "legend": false,
 *   "colors": ["#2563eb", "#f59e0b"] (optional; defaults to --c1..--c6), "min": 0, "max": 100
 * }
 */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  };
  let DEC = 0; // decimals shown on value labels — same rule as the PowerPoint export (max decimals in the data, ≤ 2)
  const fmt = (v, unit, dec = DEC) => {
    const n = Math.abs(v) >= 1000 ? v.toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec}) : v.toFixed(dec);
    if (unit === '$') return `$${n}`;
    if (unit) return `${n}${unit}`;
    return n;
  };
  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const m = v / p;
    return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((x) => m <= x + 1e-9) * p;
  }

  function draw(box) {
    let spec;
    try {
      spec = JSON.parse(box.dataset.chart);
    } catch (e) {
      box.textContent = 'invalid chart JSON';
      return;
    }
    box.querySelector('svg')?.remove();
    const cs = getComputedStyle(box);
    const W = box.clientWidth;
    const H = box.clientHeight;
    const font = cs.fontFamily;
    const ink = spec.ink || cs.color;
    const muted = spec.muted || cs.color;
    const grid = spec.grid || '#e2e8f0';
    const fsz = spec.fontSize || 14;
    const root = getComputedStyle(document.documentElement);
    const palette = spec.colors || [1, 2, 3, 4, 5, 6].map((i) => root.getPropertyValue(`--c${i}`).trim() || '#64748b');
    const type = (spec.type || 'bar').toLowerCase();
    const labels = spec.labels || [];
    const series = spec.series || [];
    const raw = box.dataset.chart.match(/"values"\s*:\s*\[([^\]]*)\]/g) || [];
    DEC = Math.min(2, Math.max(0, ...raw.flatMap((m) => m.replace(/.*\[/, '').replace(']', '').split(',').map((x) => (x.trim().split('.')[1] || '').length))));
    const showValues = spec.showValues ?? true;
    const isRound = ['pie', 'doughnut', 'donut'].includes((spec.type || '').toLowerCase());
    const legend = spec.legend ?? (isRound || series.length > 1);
    const svg = el('svg', {width: W, height: H, viewBox: `0 0 ${W} ${H}`, style: `position:absolute;inset:0;font-family:${font};`}, box);
    const text = (x, y, s, o = {}) => {
      const t = el('text', {x, y, fill: o.fill || ink, 'font-size': o.size || fsz, 'font-weight': o.weight || 400, 'text-anchor': o.anchor || 'middle', 'dominant-baseline': o.base || 'auto'}, svg);
      t.textContent = s;
      return t;
    };

    if (type === 'pie' || type === 'doughnut' || type === 'donut') {
      const vals = series[0]?.values || [];
      const total = vals.reduce((a, b) => a + b, 0) || 1;
      const legW = legend ? Math.min(220, W * 0.38) : 0;
      const R = Math.min(W - legW, H) / 2 - 8;
      const cx = (W - legW) / 2;
      const cy = H / 2;
      const hole = type === 'pie' ? 0 : (spec.hole ?? 62) / 100;
      let a0 = -Math.PI / 2;
      vals.forEach((v, i) => {
        const a1 = a0 + (v / total) * Math.PI * 2;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const p = (r, a) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
        const d = hole
          ? `M ${p(R, a0)} A ${R} ${R} 0 ${large} 1 ${p(R, a1)} L ${p(R * hole, a1)} A ${R * hole} ${R * hole} 0 ${large} 0 ${p(R * hole, a0)} Z`
          : `M ${cx} ${cy} L ${p(R, a0)} A ${R} ${R} 0 ${large} 1 ${p(R, a1)} Z`;
        el('path', {d, fill: palette[i % palette.length], stroke: spec.bg || '#fff', 'stroke-width': 2}, svg);
        const mid = (a0 + a1) / 2;
        const lr = hole ? R * (1 + hole) / 2 : R * 0.62;
        if (v / total > 0.05) text(cx + lr * Math.cos(mid), cy + lr * Math.sin(mid), spec.showValues ? fmt(v, spec.unit) : `${Math.round((v / total) * 100)}%`, {fill: spec.labelColor || '#fff', weight: 700, base: 'middle'});
        a0 = a1;
      });
      if (legend)
        labels.forEach((l, i) => {
          const y = cy - (labels.length * 28) / 2 + i * 28 + 14;
          el('rect', {x: W - legW + 10, y: y - 8, width: 16, height: 16, rx: 3, fill: palette[i % palette.length]}, svg);
          text(W - legW + 34, y, l, {anchor: 'start', base: 'middle', fill: muted});
        });
      return;
    }

    const horiz = type === 'hbar' || type === 'hstacked';
    const stacked = type.includes('stacked');
    const isLine = type === 'line' || type === 'area';
    const n = labels.length;
    const sums = labels.map((_, i) => series.reduce((s, se) => s + (se.values[i] || 0), 0));
    const maxV = spec.max ?? niceMax(stacked ? Math.max(...sums) : Math.max(...series.flatMap((s) => s.values)) * (showValues ? 1.12 : 1));
    const minV = spec.min ?? 0;
    const legH = legend ? 34 : 0;
    const axisLabelW = horiz ? Math.min(220, Math.max(...labels.map((l) => l.length)) * fsz * 0.56 + 12) : 0;
    const left = horiz ? axisLabelW : spec.valueAxis === false ? 8 : 56;
    const right = 12;
    const top = 14;
    const bottom = horiz ? 20 + legH : 34 + legH;
    const pw = W - left - right;
    const ph = H - top - bottom;
    const ticks = 4;
    // grid + value axis
    for (let k = 0; k <= ticks; k++) {
      const v = minV + ((maxV - minV) * k) / ticks;
      if (horiz) {
        const x = left + (pw * k) / ticks;
        el('line', {x1: x, y1: top, x2: x, y2: top + ph, stroke: grid, 'stroke-width': 1}, svg);
      } else {
        const y = top + ph - (ph * k) / ticks;
        el('line', {x1: left, y1: y, x2: left + pw, y2: y, stroke: grid, 'stroke-width': 1}, svg);
        const stepDec = Math.min(2, (String(+((maxV - minV) / ticks).toFixed(4)).split('.')[1] || '').length);
        if (spec.valueAxis !== false) text(left - 10, y, fmt(v, spec.unit, stepDec), {anchor: 'end', base: 'middle', fill: muted});
      }
    }
    const pos = (v) => (v - minV) / (maxV - minV);
    if (isLine) {
      const step = n > 1 ? pw / (n - 1) : pw;
      series.forEach((se, si) => {
        const c = palette[si % palette.length];
        const pts = se.values.map((v, i) => [left + (n > 1 ? i * step : pw / 2), top + ph - ph * pos(v)]);
        if (type === 'area') el('path', {d: `M ${pts[0][0]} ${top + ph} L ${pts.map((p) => p.join(' ')).join(' L ')} L ${pts[pts.length - 1][0]} ${top + ph} Z`, fill: c, opacity: 0.18}, svg);
        el('polyline', {points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: c, 'stroke-width': 3.5, 'stroke-linejoin': 'round'}, svg);
        pts.forEach(([x, y], i) => {
          if (type === 'line') el('circle', {cx: x, cy: y, r: 5, fill: c}, svg);
          if (showValues) text(x, y - 12, fmt(se.values[i], spec.unit), {weight: 700});
        });
      });
      labels.forEach((l, i) => text(left + (n > 1 ? i * step : pw / 2), top + ph + 22, l, {fill: muted}));
    } else {
      const band = (horiz ? ph : pw) / n;
      const groupW = band * (1 - (spec.gap ?? 60) / 100 / 1.6);
      const barW = stacked ? groupW : groupW / series.length;
      labels.forEach((l, i) => {
        let acc = 0;
        series.forEach((se, si) => {
          const v = se.values[i] || 0;
          const c = palette[(series.length > 1 ? si : spec.colorByPoint ? i : 0) % palette.length];
          const start = stacked ? pos(acc + minV) : 0;
          const len = stacked ? pos(v + minV) : pos(v);
          acc += stacked ? v : 0;
          const off = (band - groupW) / 2 + (stacked ? 0 : si * barW);
          if (horiz) {
            const y = top + i * band + off;
            const x = left + pw * start;
            el('rect', {x, y, width: Math.max(0, pw * len), height: barW, fill: c, rx: 3}, svg);
            if (showValues) text(stacked ? x + (pw * len) / 2 : x + pw * len + 8, y + barW / 2, fmt(v, spec.unit), {anchor: stacked ? 'middle' : 'start', base: 'middle', weight: 700, fill: stacked ? '#fff' : ink});
          } else {
            const x = left + i * band + off;
            const y = top + ph - ph * (start + len);
            el('rect', {x, y, width: barW, height: Math.max(0, ph * len), fill: c, rx: 3}, svg);
            if (showValues) text(x + barW / 2, stacked ? y + (ph * len) / 2 : y - 9, fmt(v, spec.unit), {weight: 700, base: stacked ? 'middle' : 'auto', fill: stacked ? '#fff' : ink});
          }
        });
        if (horiz) text(left - 12, top + i * band + band / 2, l, {anchor: 'end', base: 'middle', fill: muted});
        else text(left + i * band + band / 2, top + ph + 22, l, {fill: muted});
      });
    }
    if (legend) {
      let x = left;
      const y = H - 12;
      series.forEach((se, si) => {
        el('rect', {x, y: y - 11, width: 14, height: 14, rx: 3, fill: palette[si % palette.length]}, svg);
        const t = text(x + 20, y, se.name, {anchor: 'start', fill: muted});
        x += 20 + t.getComputedTextLength() + 26;
      });
    }
  }

  window.__deckReady = (async () => {
    await document.fonts.ready;
    document.querySelectorAll('.chart[data-chart]').forEach(draw);
  })();
})();
