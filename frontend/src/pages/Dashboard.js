import React, { useEffect, useState } from 'react';
import axios from 'axios';

const StatCard = ({ title, value, icon, color }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4`}>
    <div className={`${color} rounded-full p-3 text-2xl`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <p className="text-3xl font-bold text-gray-800 mt-0.5">
        {value === null ? (
          <span className="animate-pulse text-gray-300">—</span>
        ) : value}
      </p>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats]   = useState({
    employees:   null,
    departments: null,
    positions:   null,
    onLeave:     null,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [empRes, deptRes, posRes, reportRes] = await Promise.all([
          axios.get('/api/employees',        { withCredentials: true }),
          axios.get('/api/departments',      { withCredentials: true }),
          axios.get('/api/positions',        { withCredentials: true }),
          axios.get('/api/reports/on-leave', { withCredentials: true }),
        ]);
        setStats({
          employees:   empRes.data.length,
          departments: deptRes.data.length,
          positions:   posRes.data.length,
          onLeave:     reportRes.data.totalOnLeave,
        });
      } catch (err) {
        setError('Failed to load dashboard data.');
      }
    };
    fetchAll();
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome to D&amp;F Enterprise HRMS</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-300 text-red-700 rounded-lg px-4 py-3 text-sm mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Employees"
          value={stats.employees}
          icon="👥"
          color="bg-blue-50"
        />
        <StatCard
          title="Total Departments"
          value={stats.departments}
          icon="🏢"
          color="bg-green-50"
        />
        <StatCard
          title="Total Positions"
          value={stats.positions}
          icon="💼"
          color="bg-purple-50"
        />
        <StatCard
          title="On Leave"
          value={stats.onLeave}
          icon="🏖️"
          color="bg-yellow-50"
        />
      </div>

      {/* Quick info */}
      <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-2">About This System</h2>
        <p className="text-gray-500 text-sm leading-relaxed">
          This Human Resource Management System helps D&amp;F Enterprise LTD manage employees,
          departments, positions, and user accounts. Use the navigation above to access each module.
          The <strong>Report</strong> page shows all employees currently on leave grouped by department.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
