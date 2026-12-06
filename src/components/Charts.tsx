'use client';

import { useRouter } from 'next/navigation';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const PALETTE = [
  '#4b342c',
  '#c78782',
  '#2e7d32',
  '#b45309',
  '#1d4ed8',
  '#7c3aed',
  '#0d9488',
];

export interface DeptBarItem {
  id: number;
  name: string;
  avg_score: number;
}

export function DepartmentAvgBarChart({ items }: { items: DeptBarItem[] }) {
  const router = useRouter();

  const data = {
    labels: items.map((d) => d.name),
    datasets: [
      {
        label: 'Rata-Rata Nilai (0-100)',
        data: items.map((d) => d.avg_score),
        backgroundColor: '#4b342c',
        borderRadius: 6,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (_event, elements) => {
      if (elements.length > 0) {
        const dept = items[elements[0].index];
        if (dept) {
          router.push(`/departments/${dept.id}`);
        }
      }
    },
    scales: {
      y: { beginAtZero: true, max: 100 },
    },
  };

  return <Bar data={data} options={options} />;
}

export interface TrendDataset {
  label: string;
  data: (number | null)[];
}

export function TrendLineChart({
  labels,
  datasets,
}: {
  labels: string[];
  datasets: TrendDataset[];
}) {
  const data = {
    labels,
    datasets: datasets.map((ds, i) => ({
      label: ds.label,
      data: ds.data,
      borderColor: PALETTE[i % PALETTE.length],
      backgroundColor: PALETTE[i % PALETTE.length],
      tension: 0.25,
      spanGaps: true,
    })),
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, max: 100 },
    },
  };

  return <Line data={data} options={options} />;
}
