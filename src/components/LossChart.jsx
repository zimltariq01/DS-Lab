import { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

// Read the current CSS colour tokens, and re-read them when the theme flips.
export function useThemeColors() {
  const read = () => {
    const cs = getComputedStyle(document.documentElement);
    const v = (n) => cs.getPropertyValue(n).trim();
    return { accent: v('--accent'), ink: v('--ink'), ink3: v('--ink-3'), line: v('--line'), soft: v('--accent-soft'), c2: v('--c2') };
  };
  const [c, setC] = useState(read);
  useEffect(() => {
    const obs = new MutationObserver(() => setC(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);
  return c;
}

/*
  Line chart for loss curves (Chart.js is used only here).
  xs, ys: the curve. marker: optional {x, y} dot (e.g. the current weight).
*/
const fmt = (v) => (typeof v === 'number' && Number.isFinite(v) ? Number(v.toPrecision(3)) : '–');

export default function LossChart({ xs, ys, marker, xLabel = 'epoch', yLabel = 'loss', height = 170, animate = false }) {
  const c = useThemeColors();
  const datasets = [
    {
      data: ys,
      borderColor: c.accent,
      backgroundColor: c.soft,
      fill: true,
      borderWidth: 2.5,
      pointRadius: 0,
      tension: 0.25,
    },
  ];
  if (marker) {
    datasets.push({
      data: xs.map((x) => (Math.abs(x - marker.x) < 1e-9 ? marker.y : null)),
      pointRadius: 7,
      pointBackgroundColor: c.ink,
      pointBorderColor: c.accent,
      pointBorderWidth: 3,
      showLine: false,
    });
  }
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: animate ? { duration: 250 } : false,
    plugins: { legend: { display: false }, tooltip: { enabled: true, intersect: false, mode: 'index' } },
    scales: {
      x: {
        type: 'category',
        title: { display: true, text: xLabel, color: c.ink3, font: { size: 11 } },
        ticks: { color: c.ink3, maxTicksLimit: 6, maxRotation: 0, font: { size: 10 } },
        grid: { color: c.line },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: yLabel, color: c.ink3, font: { size: 11 } },
        ticks: { color: c.ink3, maxTicksLimit: 5, font: { size: 10 } },
        grid: { color: c.line },
      },
    },
  };
  return (
    <div style={{ height, padding: '6px 4px 0' }}>
      <Line
        data={{ labels: xs, datasets }}
        options={options}
        role="img"
        aria-label={`${yLabel} by ${xLabel}: from ${fmt(ys[0])} to ${fmt(ys[ys.length - 1])}`}
      />
    </div>
  );
}
