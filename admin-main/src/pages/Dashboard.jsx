import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { dashboardApi } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  FiUsers,
  FiShoppingCart,
  FiDollarSign,
  FiTrendingUp,
  FiActivity,
  FiTarget,
} from 'react-icons/fi';
import { MdPets } from 'react-icons/md';
import FoodDonationWidget from '../components/dashboard/FoodDonationWidget';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardApi.getDashboardData();
      console.log('Dashboard API response:', response);
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setDashboardData({
        users: { totalUsers: 0, activeUsers: 0, blockedUsers: 0, newUsersPerMonth: [] },
        pets: { totalPets: 0, petsByStatus: [], petsByMake: [] },
        adoptionRequests: { totalRequests: 0, requestsByStatus: [] }
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400">Loading dashboard...</div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400">Failed to load dashboard data</div>
      </div>
    );
  }

  const { users = {}, pets = {}, adoptionRequests = {} } = dashboardData;

  // Helper function to generate month labels
  const generateMonthLabels = () => {
    const labels = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(date.toLocaleDateString('en-US', { month: 'short' }));
    }
    return labels;
  };

  const monthLabels = generateMonthLabels();

  // Helper function to format monthly data
  const formatMonthlyData = (data) => {
    const monthlyData = new Array(12).fill(0);
    if (data && Array.isArray(data)) {
      data.forEach((item) => {
        if (item && item._id && typeof item._id.month === 'number') {
          const monthIndex = item._id.month - 1;
          if (monthIndex >= 0 && monthIndex < 12) {
            monthlyData[monthIndex] = item.count || 0;
          }
        }
      });
    }
    return monthlyData;
  };

  const theme = getComputedStyle(document.documentElement);
  const muted = theme.getPropertyValue('--muted').trim() || '#706257';
  const lineColor = theme.getPropertyValue('--line').trim() || '#d9cec0';
  const accent = theme.getPropertyValue('--accent').trim() || '#71513d';
  const ringColors = [accent, '#3f795c', '#c4a36a', '#8a642f'];

  // Chart data configurations
  const growthChartData = {
    labels: monthLabels,
    datasets: [
      {
        label: 'New Users',
        data: formatMonthlyData(users.newUsersPerMonth || []),
        borderColor: accent,
        backgroundColor: 'transparent',
        tension: 0.35,
        fill: false,
        borderWidth: 2,
      },
      {
        label: 'New Pets',
        data: formatMonthlyData(pets.newPetsPerMonth || []),
        borderColor: '#3f795c',
        backgroundColor: 'transparent',
        tension: 0.35,
        fill: false,
        borderWidth: 2,
      },
      {
        label: 'New Requests',
        data: formatMonthlyData(adoptionRequests.newRequestsPerMonth || []),
        borderColor: '#c4a36a',
        backgroundColor: 'transparent',
        tension: 0.35,
        fill: false,
        borderWidth: 2,
      },
    ],
  };

  const petStatusData = {
    labels: (pets.petsByStatus || []).map(item => item._id || 'Unknown'),
    datasets: [
      {
        data: (pets.petsByStatus || []).map(item => item.count || 0),
        backgroundColor: ringColors,
        borderWidth: 0,
        spacing: 2,
        hoverOffset: 4,
      },
    ],
  };

  const requestStatusData = {
    labels: (adoptionRequests.requestsByStatus || []).map(item => item._id || 'Unknown'),
    datasets: [
      {
        data: (adoptionRequests.requestsByStatus || []).map(item => item.count || 0),
        backgroundColor: ringColors,
        borderWidth: 0,
        spacing: 2,
        hoverOffset: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: muted,
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 18,
          font: { size: 16, family: 'Inter, Arial, sans-serif' },
        },
      },
      tooltip: {
        titleFont: { size: 16, family: 'Inter, Arial, sans-serif' },
        bodyFont: { size: 15, family: 'Inter, Arial, sans-serif' },
        padding: 12,
      },
    },
    scales: {
      x: {
        ticks: { color: muted, font: { size: 15, family: 'Inter, Arial, sans-serif' }, maxRotation: 0 },
        grid: { display: false },
        border: { display: false },
      },
      y: {
        beginAtZero: true,
        ticks: { color: muted, font: { size: 15, family: 'Inter, Arial, sans-serif' }, precision: 0 },
        grid: { color: lineColor, drawTicks: false },
        border: { display: false },
      },
    },
    elements: {
      line: { borderWidth: 2, tension: 0.35 },
      point: { radius: 0, hoverRadius: 4, hitRadius: 12 },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: muted,
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 16,
          font: { size: 16, family: 'Inter, Arial, sans-serif' },
        },
      },
      tooltip: {
        titleFont: { size: 16, family: 'Inter, Arial, sans-serif' },
        bodyFont: { size: 15, family: 'Inter, Arial, sans-serif' },
        padding: 12,
      },
    },
  };

  const StatCard = ({ title, value, icon: Icon }) => (
    <article className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <Icon strokeWidth={1.7} />
      </div>
      <div className="stat-value">{value}</div>
    </article>
  );

  const formatPrice = (price) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to Rafraf Admin Panel</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={fetchDashboardData}>
          <FiActivity size={16} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Users"
          value={users.totalUsers?.toLocaleString() || '0'}
          icon={FiUsers}
        />
        <StatCard
          title="Total Pets"
          value={pets.totalPets?.toLocaleString() || '0'}
          icon={MdPets}
        />
        <StatCard
          title="Avg Budget"
          value={formatPrice(adoptionRequests.budgetStats?.avgBudgetMax)}
          icon={FiDollarSign}
        />
      </div>

      <div className="chart-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Growth Overview</h2>
            <FiTrendingUp color={muted} />
          </div>
          <div className="panel-body chart-line">
            <Line data={growthChartData} options={chartOptions} />
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>Pet Status</h2>
            <MdPets color={muted} />
          </div>
          {(pets.petsByStatus || []).length > 0 ? (
            <div className="panel-body chart-ring">
              <Doughnut data={petStatusData} options={doughnutOptions} />
            </div>
          ) : (
            <div className="panel-body">
              <div className="listing-row"><strong>No status data yet</strong></div>
            </div>
          )}
        </section>
      </div>

      <div className="chart-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Request Status</h2>
            <FiTarget color={muted} />
          </div>
          {(adoptionRequests.requestsByStatus || []).length > 0 ? (
            <div className="panel-body chart-ring">
              <Doughnut data={requestStatusData} options={doughnutOptions} />
            </div>
          ) : (
            <div className="panel-body">
              <div className="listing-row"><strong>No request data yet</strong></div>
            </div>
          )}
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>Popular Pets</h2>
            <MdPets color={muted} />
          </div>
          <div className="panel-body">
            {(pets.petsByMake || []).slice(0, 5).map((make, index) => (
              <div className="listing-row" key={index}>
                <strong>{make._id || 'Unknown'}</strong>
                <span>{make.count || 0} pets</span>
              </div>
            ))}
            {(pets.petsByMake || []).length === 0 && (
              <div className="listing-row">
                <strong>No pet data yet</strong>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Food Donations Widget */}
      <div className="grid grid-cols-1 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <FoodDonationWidget />
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
