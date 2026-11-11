import fs from 'node:fs';
const path = 'components/pixel-koi-pond.tsx';
let source = fs.readFileSync(path, 'utf8');
fs.writeFileSync('.tmp-koi-reference/final-component.tsx', source);
source = source.replace('    const frame = (now: number) => {', `    const costs: number[] = []
    const intervals: number[] = []
    const frame = (now: number) => {
      const started = performance.now()
      if (last) intervals.push(now - last)`);
source = source.replace('      raf = requestAnimationFrame(frame)\n    }', `      costs.push(performance.now() - started)
      if (costs.length === 180) {
        const sorted = [...costs].sort((a, b) => a - b)
        canvas.dataset.profile = JSON.stringify({frames: costs.length, averageMs: costs.reduce((a,b)=>a+b,0)/costs.length, p95Ms: sorted[Math.floor(sorted.length*.95)], fps: 1000/(intervals.slice(-180).reduce((a,b)=>a+b,0)/180)})
      }
      raf = requestAnimationFrame(frame)
    }`);
fs.writeFileSync(path, source);
