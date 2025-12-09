import React from 'react';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

interface PieChartProps {
    data: any; // pieData từ parent
    options: any; // pieOptions từ parent
}

const PieChart: React.FC<PieChartProps> = ({ data, options }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 z-10">
            <Pie data={data} options={options} />
        </div>
    );
};

export default PieChart;