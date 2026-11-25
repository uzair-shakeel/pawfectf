import React, { useState, useEffect } from 'react';
import { Heart, TrendingUp, Users, Clock } from 'lucide-react';

const FoodDonationWidget = () => {
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalAmount: 0,
    activeDonations: 0,
    urgentCases: 0
  });
  const [recentDonations, setRecentDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDonationData();
  }, []);

  const fetchDonationData = async () => {
    try {
      // Mock data for now
      const mockStats = {
        totalDonations: 247,
        totalAmount: 15420,
        activeDonations: 89,
        urgentCases: 12
      };

      const mockRecentDonations = [
        {
          id: 1,
          petName: 'Luna',
          amount: 150,
          donorName: 'Anonymous',
          time: '5 min ago',
          status: 'confirmed'
        },
        {
          id: 2,
          petName: 'Max',
          amount: 200,
          donorName: 'Maria K.',
          time: '15 min ago',
          status: 'delivered'
        },
        {
          id: 3,
          petName: 'Bella',
          amount: 100,
          donorName: 'John D.',
          time: '1 hour ago',
          status: 'preparing'
        }
      ];

      setStats(mockStats);
      setRecentDonations(mockRecentDonations);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching donation data:', error);
      setLoading(false);
    }
  };

  const formatAmount = (amount) => {
    return `₹${amount.toLocaleString()}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'preparing':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const statCards = [
    {
      title: 'Total Donations',
      value: stats.totalDonations,
      icon: Heart,
      color: 'text-red-600 bg-red-50',
      change: '+12%'
    },
    {
      title: 'Amount Raised',
      value: formatAmount(stats.totalAmount),
      icon: TrendingUp,
      color: 'text-green-600 bg-green-50',
      change: '+8%'
    },
    {
      title: 'Active Donations',
      value: stats.activeDonations,
      icon: Users,
      color: 'text-blue-600 bg-blue-50',
      change: '+5%'
    },
    {
      title: 'Urgent Cases',
      value: stats.urgentCases,
      icon: Clock,
      color: 'text-orange-600 bg-orange-50',
      change: '-2%'
    }
  ];

  if (loading) {
    return (
      <div className="panel" style={{ padding: 22 }}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Food donations</h2>
        <Heart size={20} />
      </div>
      <div className="panel-body">
        <div className="stats-grid cols-4" style={{ marginBottom: 8 }}>
          {statCards.map((stat) => (
            <article className="stat-card" key={stat.title} style={{ padding: '14px 16px' }}>
              <div className="stat-top">
                <span>{stat.title}</span>
                <stat.icon />
              </div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-top" style={{ marginTop: 8 }}>{stat.change}</div>
            </article>
          ))}
        </div>
        {recentDonations.map((donation) => (
          <div className="listing-row" key={donation.id}>
            <strong>
              {formatAmount(donation.amount)} for {donation.petName}
              <span style={{ display: 'block', fontWeight: 400 }}>
                {donation.donorName} · {donation.time}
              </span>
            </strong>
            <span>{donation.status}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FoodDonationWidget;