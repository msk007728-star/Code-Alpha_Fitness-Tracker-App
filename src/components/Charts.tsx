import { useEffect, useRef } from 'react';
import {
  Chart,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler,
  type ChartConfiguration,
} from 'chart.js';

Chart.register(
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler
);

interface ActivityTrendChartProps {
  labels: string[];
  activityMinutes: number[];
  workoutMinutes: number[];
  goalMinutes?: number;
  heightClass?: string;
}

export function ActivityTrendChart({
  labels,
  activityMinutes,
  workoutMinutes,
  goalMinutes,
  heightClass = 'h-64',
}: ActivityTrendChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const datasets: ChartConfiguration<'bar'>['data']['datasets'] = [
      {
        label: 'Activities (min)',
        data: activityMinutes,
        backgroundColor: '#0F766E',
        borderRadius: 4,
        barPercentage: 0.65,
        categoryPercentage: 0.72,
      },
      {
        label: 'Workouts (min)',
        data: workoutMinutes,
        backgroundColor: '#34D399',
        borderRadius: 4,
        barPercentage: 0.65,
        categoryPercentage: 0.72,
      },
    ];

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels,
        datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
              pointStyle: 'rectRounded',
              color: '#475569',
              font: {
                family: '"Plus Jakarta Sans", sans-serif',
                size: 12,
              },
            },
          },
          tooltip: {
            backgroundColor: '#0F172A',
            titleColor: '#F8FAFC',
            bodyColor: '#E2E8F0',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              afterBody: (items) => {
                const total = items.reduce((sum, item) => sum + Number(item.parsed.y || 0), 0);
                const lines = [`Total: ${total} min`];
                if (goalMinutes && goalMinutes > 0) {
                  lines.push(
                    total >= goalMinutes
                      ? `Daily goal (${goalMinutes} min) reached`
                      : `${goalMinutes - total} min below goal`
                  );
                }
                return lines;
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: '#64748B',
              font: {
                family: '"JetBrains Mono", monospace',
                size: 11,
              },
              maxRotation: 0,
              autoSkip: true,
            },
          },
          y: {
            stacked: true,
            beginAtZero: true,
            border: { display: false },
            grid: {
              color: '#F1F5F9',
            },
            ticks: {
              color: '#64748B',
              font: {
                family: '"JetBrains Mono", monospace',
                size: 11,
              },
              callback: (value) => `${value}m`,
            },
          },
        },
      },
    };

    chartRef.current = new Chart(canvas, config);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [labels, activityMinutes, workoutMinutes, goalMinutes]);

  return (
    <div className={`relative w-full ${heightClass}`}>
      <canvas ref={canvasRef} aria-label="Daily activity and workout duration chart" />
    </div>
  );
}

interface CategoryBreakdownChartProps {
  labels: string[];
  values: number[];
}

const CATEGORY_COLORS = [
  '#0F766E',
  '#0284C7',
  '#059669',
  '#D97706',
  '#475569',
  '#94A3B8',
];

export function CategoryBreakdownChart({ labels, values }: CategoryBreakdownChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const config: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: CATEGORY_COLORS.slice(0, labels.length),
            borderColor: '#FFFFFF',
            borderWidth: 2,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 10,
              boxHeight: 10,
              padding: 14,
              color: '#475569',
              font: {
                family: '"Plus Jakarta Sans", sans-serif',
                size: 12,
              },
            },
          },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.parsed} min`,
            },
          },
        },
      },
    };

    chartRef.current = new Chart(canvas, config);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [labels, values]);

  return (
    <div className="relative h-64 w-full">
      <canvas ref={canvasRef} aria-label="Activity category distribution chart" />
    </div>
  );
}

interface WaterTrendChartProps {
  labels: string[];
  volumesMl: number[];
  goalMl: number;
  heightClass?: string;
}

export function WaterTrendChart({
  labels,
  volumesMl,
  goalMl,
  heightClass = 'h-56',
}: WaterTrendChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Water Intake (ml)',
            data: volumesMl,
            backgroundColor: volumesMl.map((v) => (v >= goalMl ? '#0284C7' : '#7DD3FC')),
            borderRadius: 4,
            barPercentage: 0.6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => {
                const val = Number(ctx.parsed.y || 0);
                const pct = goalMl > 0 ? Math.round((val / goalMl) * 100) : 0;
                return ` ${val} ml (${pct}% of ${goalMl} ml goal)`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: '#64748B',
              font: {
                family: '"JetBrains Mono", monospace',
                size: 11,
              },
              maxRotation: 0,
              autoSkip: true,
            },
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: '#F1F5F9' },
            ticks: {
              color: '#64748B',
              font: {
                family: '"JetBrains Mono", monospace',
                size: 11,
              },
              callback: (value) => `${value}ml`,
            },
          },
        },
      },
    };

    chartRef.current = new Chart(canvas, config);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [labels, volumesMl, goalMl]);

  return (
    <div className={`relative w-full ${heightClass}`}>
      <canvas ref={canvasRef} aria-label="Daily water intake chart" />
    </div>
  );
}
