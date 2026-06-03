import React, { useEffect, useState } from 'react';
import axios from 'axios';

const StatusReport = () => {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    axios.get('/api/reports/on-leave', { withCredentials: true })
      .then((res) => setData(res.data))
      .catch(() => setError('Failed to load report. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  const handlePrint = () => window.print();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent"></div>
        <p className="text-gray-500 text-sm">Loading report...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-300 text-red-700 rounded-lg px-6 py-5 max-w-lg mx-auto mt-8">
        <p className="font-medium">Error</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Print styles are in index.html via @media print */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; }
          .print-container { box-shadow: none; border: none; }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 no-print">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Employee Status Report</h1>
          <p className="text-gray-500 text-sm mt-1">Currently On Leave</p>
        </div>
        <button
          onClick={handlePrint}
          className="no-print self-start sm:self-auto bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          🖨️ Print Report
        </button>
      </div>

      {/* Print header (only shows on print) */}
      <div className="hidden print:block text-center mb-6">
        <h1 className="text-2xl font-bold">D&amp;F Enterprise LTD</h1>
        <h2 className="text-lg mt-1">Employee Status Report — Currently On Leave</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 print-container">
        {/* Report title (visible always) */}
        <h2 className="text-xl font-bold text-gray-800 mb-1">
          Employee Status Report — Currently On Leave
        </h2>

        {/* Report date */}
        <div className="flex items-center gap-2 mb-6">
          <span className="text-gray-500 text-sm">Report generated on:</span>
          <span className="text-gray-800 font-semibold text-sm bg-gray-100 px-3 py-1 rounded-full">
            {data.reportDate}
          </span>
        </div>

        {data.totalOnLeave === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">🏖️</div>
            <p className="text-gray-600 text-lg font-medium">No employees are currently on leave.</p>
          </div>
        ) : (
          <>
            {data.departments.map((dept) => (
              <div key={dept.DepartmentID} className="mb-8">
                <h3 className="text-base font-bold text-gray-800 mb-3 border-b-2 border-primary-200 pb-2">
                  {dept.DepartmentName}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left px-4 py-2.5 font-semibold text-gray-600 border-b">Employee ID</th>
                        <th className="text-left px-4 py-2.5 font-semibold text-gray-600 border-b">Full Name</th>
                        <th className="text-left px-4 py-2.5 font-semibold text-gray-600 border-b">Position</th>
                        <th className="text-left px-4 py-2.5 font-semibold text-gray-600 border-b">Leave Start Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {dept.employees.map((emp) => (
                        <tr key={emp.EmployeeID} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-mono text-gray-600">{emp.EmployeeID}</td>
                          <td className="px-4 py-3 text-gray-800 font-medium">
                            {emp.EmpFirstName} {emp.EmpLastName}
                          </td>
                          <td className="px-4 py-3 text-gray-600">{emp.PositionName}</td>
                          <td className="px-4 py-3 text-gray-700 font-mono">
                            {emp.LeaveStartDate || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            {/* Summary */}
            <div className="mt-6 pt-4 border-t-2 border-gray-200">
              <p className="text-base font-bold text-gray-800">
                Total Employees Currently On Leave:{' '}
                <span className="text-primary-700 text-xl">{data.totalOnLeave}</span>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StatusReport;
