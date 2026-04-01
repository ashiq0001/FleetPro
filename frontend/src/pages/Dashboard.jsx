import React, { useEffect, useState } from 'react';
import { Container, Card, Row, Col, Button, ButtonGroup } from 'react-bootstrap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Sidebar from '../components/Sidebar';
import {IndianRupee, Clock, Calendar } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    monthlyTrips: 0,
    revenue: 0,
    pendingTrips: 0
  });
  const [monthlyProfit, setMonthlyProfit] = useState([]);
  const [yearlyProfit, setYearlyProfit] = useState([]);
  const [chartView, setChartView] = useState('monthly'); // 'monthly' or 'yearly'

  useEffect(() => {
    fetchDashboardStats();
    fetchMonthlyProfit();
    fetchYearlyProfit();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/dashboard-stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  const fetchMonthlyProfit = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/monthly-profit');
      if (response.ok) {
        const data = await response.json();
        // Format data for chart
        const formattedData = data.map(item => ({
          month: new Date(item.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
          profit: item.profit || 0
        })).reverse(); // Reverse to show chronological order
        setMonthlyProfit(formattedData);
      }
    } catch (error) {
      console.error('Error fetching monthly profit:', error);
    }
  };

  const fetchYearlyProfit = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/yearly-profit');
      if (response.ok) {
        const data = await response.json();
        // Format data for chart
        const formattedData = data.map(item => ({
          year: item.year,
          profit: item.profit || 0
        })).reverse(); // Reverse to show chronological order
        setYearlyProfit(formattedData);
      }
    } catch (error) {
      console.error('Error fetching yearly profit:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <Card className="shadow-sm border-0 h-100">
      <Card.Body className="d-flex align-items-center">
        <div className={`rounded-circle p-3 me-3 ${color}`}>
          <Icon size={24} className="text-white" />
        </div>
        <div>
          <h6 className="text-muted mb-1">{title}</h6>
          <h4 className="mb-0 fw-bold">{value}</h4>
        </div>
      </Card.Body>
    </Card>
  );

  return (
    <Container fluid className="bg-light vh-100">
      <Sidebar />
      <div className="main-content p-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3>Dashboard</h3>
          <Button
            variant="primary"
            onClick={() => {
              fetchDashboardStats();
              fetchMonthlyProfit();
              fetchYearlyProfit();
            }}
          >
            Refresh Data
          </Button>
        </div>

        {/* Stats Cards */}
        <Row className="mb-4">
          <Col md={4} className="mb-3">
            <StatCard
              title="Monthly Trips"
              value={stats.monthlyTrips}
              icon={Calendar}
              color="bg-primary"
            />
          </Col>
          <Col md={4} className="mb-3">
            <StatCard
              title="Total Revenue"
              value={formatCurrency(stats.revenue)}
              icon={IndianRupee}
              color="bg-success"
            />
          </Col>
          <Col md={4} className="mb-3">
            <StatCard
              title="Pending Trips"
              value={stats.pendingTrips}
              icon={Clock}
              color="bg-warning"
            />
          </Col>
        </Row>

        {/* Profit Chart */}
        <Card className="shadow-sm border-0">
          <Card.Header className="bg-white border-0 d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Profit Analysis</h5>
            <ButtonGroup>
              <Button
                variant={chartView === 'monthly' ? 'primary' : 'outline-primary'}
                size="sm"
                onClick={() => setChartView('monthly')}
              >
                Monthly
              </Button>
              <Button
                variant={chartView === 'yearly' ? 'primary' : 'outline-primary'}
                size="sm"
                onClick={() => setChartView('yearly')}
              >
                Yearly
              </Button>
            </ButtonGroup>
          </Card.Header>
          <Card.Body>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart
                data={chartView === 'monthly' ? monthlyProfit : yearlyProfit}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey={chartView === 'monthly' ? 'month' : 'year'}
                  fontSize={12}
                />
                <YAxis
                  fontSize={12}
                  tickFormatter={(value) => formatCurrency(value)}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), 'Profit']}
                  labelStyle={{ color: '#000' }}
                />
                <Bar
                  dataKey="profit"
                  fill="#007bff"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card.Body>
        </Card>
      </div>
    </Container>
  );
};

export default Dashboard;
