import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';

// ── Helpers ──────────────────────────────────────────────────
const STATUS_OPTIONS = ['active', 'on leave', 'blacklisted', 'dismissed', 'resigned'];
const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

const statusColor = (s) => {
  switch (s) {
    case 'active':      return 'bg-green-100 text-green-700';
    case 'on leave':    return 'bg-yellow-100 text-yellow-700';
    case 'blacklisted': return 'bg-red-100 text-red-700';
    case 'dismissed':   return 'bg-gray-200 text-gray-600';
    case 'resigned':    return 'bg-orange-100 text-orange-700';
    default:            return 'bg-gray-100 text-gray-600';
  }
};

const fmtDate = (d) => (d ? new Date(d).toISOString().split('T')[0] : '');

// ── Toast ────────────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-lg shadow-lg text-white text-sm font-medium flex items-center gap-3 ${
      type === 'success' ? 'bg-green-600' : 'bg-red-600'
    }`}>
      <span>{type === 'success' ? '✓' : '✕'}</span>
      <span>{message}</span>
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">×</button>
    </div>
  );
};

// ── Confirm Dialog ───────────────────────────────────────────
const ConfirmDialog = ({ message, onConfirm, onCancel }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-2">Confirm Delete</h3>
      <p className="text-gray-600 text-sm mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg border text-gray-700 text-sm hover:bg-gray-50">Cancel</button>
        <button onClick={onConfirm} className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700">Delete</button>
      </div>
    </div>
  </div>
);

// ── Employee Form Modal ──────────────────────────────────────
const EMPTY_FORM = {
  EmployeeID: '', EmpFirstName: '', EmpLastName: '', EmpGender: 'Male',
  EmpDateOfBirth: '', EmpEmail: '', EmpTelephone: '', EmpAddress: '',
  EmploymentDate: '', DepartmentID: '', PositionID: '',
  Status: 'active', LeaveStartDate: '',
};

const EmployeeModal = ({ editTarget, departments, positions, onClose, onSuccess, showToast }) => {
  const [form, setForm]           = useState(editTarget ? {
    EmployeeID:     editTarget.EmployeeID,
    EmpFirstName:   editTarget.EmpFirstName,
    EmpLastName:    editTarget.EmpLastName,
    EmpGender:      editTarget.EmpGender,
    EmpDateOfBirth: fmtDate(editTarget.EmpDateOfBirth),
    EmpEmail:       editTarget.EmpEmail,
    EmpTelephone:   editTarget.EmpTelephone,
    EmpAddress:     editTarget.EmpAddress,
    EmploymentDate: fmtDate(editTarget.EmploymentDate),
    DepartmentID:   editTarget.DepartmentID,
    PositionID:     editTarget.PositionID,
    Status:         editTarget.Status,
    LeaveStartDate: fmtDate(editTarget.LeaveStartDate),
  } : { ...EMPTY_FORM });
  const [errors, setErrors]       = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (field, val) => setForm(f => ({ ...f, [field]: val }));

  const validate = () => {
    const e = {};
    if (!form.EmployeeID.trim())    e.EmployeeID    = 'Employee ID is required.';
    if (!form.EmpFirstName.trim())  e.EmpFirstName  = 'First name is required.';
    if (!form.EmpLastName.trim())   e.EmpLastName   = 'Last name is required.';
    if (!form.EmpGender)            e.EmpGender     = 'Gender is required.';
    if (!form.EmpDateOfBirth)       e.EmpDateOfBirth = 'Date of birth is required.';
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.EmpEmail.trim())      e.EmpEmail = 'Email is required.';
    else if (!emailRe.test(form.EmpEmail)) e.EmpEmail = 'Invalid email format.';
    const phoneRe = /^\d{10,15}$/;
    if (!form.EmpTelephone.trim())  e.EmpTelephone = 'Telephone is required.';
    else if (!phoneRe.test(form.EmpTelephone.trim())) e.EmpTelephone = 'Must be 10–15 digits.';
    if (!form.EmpAddress.trim())    e.EmpAddress    = 'Address is required.';
    if (!form.EmploymentDate)       e.EmploymentDate = 'Employment date is required.';
    if (!form.DepartmentID)         e.DepartmentID   = 'Department is required.';
    if (!form.PositionID)           e.PositionID     = 'Position is required.';
    if (!form.Status)               e.Status         = 'Status is required.';
    if (form.Status === 'on leave' && !form.LeaveStartDate)
      e.LeaveStartDate = 'Leave start date is required when status is "on leave".';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    const payload = {
      ...form,
      LeaveStartDate: form.Status === 'on leave' ? form.LeaveStartDate : null,
    };
    try {
      if (editTarget) {
        await axios.put(`/api/employees/${editTarget.EmployeeID}`, payload, { withCredentials: true });
        showToast('Employee updated successfully.');
      } else {
        await axios.post('/api/employees', payload, { withCredentials: true });
        showToast('Employee created successfully.');
      }
      onSuccess();
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const field = (label, name, type = 'text', extra = {}) => (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        value={form[name]}
        onChange={(e) => set(name, e.target.value)}
        disabled={name === 'EmployeeID' && !!editTarget}
        className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${
          errors[name] ? 'border-red-400' : 'border-gray-300'
        } disabled:bg-gray-100`}
        {...extra}
      />
      {errors[name] && <p className="text-red-500 text-xs mt-0.5">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 px-4 py-6 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white rounded-t-xl z-10">
          <h3 className="text-lg font-semibold text-gray-800">{editTarget ? 'Edit Employee' : 'Add Employee'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('Employee ID', 'EmployeeID', 'text', { placeholder: 'e.g. E005' })}
            {field('First Name', 'EmpFirstName', 'text', { placeholder: 'First name' })}
            {field('Last Name', 'EmpLastName', 'text', { placeholder: 'Last name' })}

            {/* Gender */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Gender</label>
              <select
                value={form.EmpGender}
                onChange={(e) => set('EmpGender', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.EmpGender ? 'border-red-400' : 'border-gray-300'}`}
              >
                {GENDER_OPTIONS.map(g => <option key={g}>{g}</option>)}
              </select>
              {errors.EmpGender && <p className="text-red-500 text-xs mt-0.5">{errors.EmpGender}</p>}
            </div>

            {field('Date of Birth', 'EmpDateOfBirth', 'date')}
            {field('Email', 'EmpEmail', 'email', { placeholder: 'name@company.rw' })}
            {field('Telephone', 'EmpTelephone', 'tel', { placeholder: '0780000000' })}
            {field('Employment Date', 'EmploymentDate', 'date')}

            {/* Department */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
              <select
                value={form.DepartmentID}
                onChange={(e) => set('DepartmentID', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.DepartmentID ? 'border-red-400' : 'border-gray-300'}`}
              >
                <option value="">Select department</option>
                {departments.map(d => <option key={d.DepartmentID} value={d.DepartmentID}>{d.DepartmentName}</option>)}
              </select>
              {errors.DepartmentID && <p className="text-red-500 text-xs mt-0.5">{errors.DepartmentID}</p>}
            </div>

            {/* Position */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Position</label>
              <select
                value={form.PositionID}
                onChange={(e) => set('PositionID', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.PositionID ? 'border-red-400' : 'border-gray-300'}`}
              >
                <option value="">Select position</option>
                {positions.map(p => <option key={p.PositionID} value={p.PositionID}>{p.PositionName}</option>)}
              </select>
              {errors.PositionID && <p className="text-red-500 text-xs mt-0.5">{errors.PositionID}</p>}
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select
                value={form.Status}
                onChange={(e) => set('Status', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.Status ? 'border-red-400' : 'border-gray-300'}`}
              >
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.Status && <p className="text-red-500 text-xs mt-0.5">{errors.Status}</p>}
            </div>

            {/* Leave Start Date — shown only when status is 'on leave' */}
            {form.Status === 'on leave' && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Leave Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={form.LeaveStartDate}
                  onChange={(e) => set('LeaveStartDate', e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.LeaveStartDate ? 'border-red-400' : 'border-gray-300'}`}
                />
                {errors.LeaveStartDate && <p className="text-red-500 text-xs mt-0.5">{errors.LeaveStartDate}</p>}
              </div>
            )}
          </div>

          {/* Address — full width */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Address</label>
            <input
              type="text"
              value={form.EmpAddress}
              onChange={(e) => set('EmpAddress', e.target.value)}
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${errors.EmpAddress ? 'border-red-400' : 'border-gray-300'}`}
              placeholder="Kigali, Rwanda"
            />
            {errors.EmpAddress && <p className="text-red-500 text-xs mt-0.5">{errors.EmpAddress}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium disabled:bg-primary-300">
              {submitting ? 'Saving...' : editTarget ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Employees Page ───────────────────────────────────────────
const Employees = () => {
  const [employees, setEmployees]   = useState([]);
  const [departments, setDepts]     = useState([]);
  const [positions, setPositions]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [toast, setToast]           = useState(null);
  const [showModal, setShowModal]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const debounceRef = useRef(null);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchEmployees = useCallback(async (q = '') => {
    setLoading(true);
    try {
      const url = q ? `/api/employees/search?q=${encodeURIComponent(q)}` : '/api/employees';
      const res = await axios.get(url, { withCredentials: true });
      setEmployees(res.data);
    } catch {
      showToast('Failed to load employees.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.all([
      axios.get('/api/departments', { withCredentials: true }),
      axios.get('/api/positions',   { withCredentials: true }),
    ]).then(([d, p]) => {
      setDepts(d.data);
      setPositions(p.data);
    });
    fetchEmployees();
  }, [fetchEmployees]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchEmployees(val.trim());
    }, 300);
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/employees/${deleteTarget.EmployeeID}`, { withCredentials: true });
      showToast('Employee deleted successfully.');
      fetchEmployees(search.trim());
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {deleteTarget && (
        <ConfirmDialog
          message={`Delete employee "${deleteTarget.EmpFirstName} ${deleteTarget.EmpLastName}"? Their user account will also be removed.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      {showModal && (
        <EmployeeModal
          editTarget={editTarget}
          departments={departments}
          positions={positions}
          onClose={() => setShowModal(false)}
          onSuccess={() => fetchEmployees(search.trim())}
          showToast={showToast}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Employees</h1>
          <p className="text-gray-500 text-sm mt-1">{employees.length} employee(s) shown</p>
        </div>
        <button
          onClick={() => { setEditTarget(null); setShowModal(true); }}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 self-start sm:self-auto"
        >
          <span>+</span> Add Employee
        </button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search by name, email, or status..."
          className="w-full sm:w-96 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
            </div>
          ) : employees.length === 0 ? (
            <p className="text-center text-gray-500 py-12">No employees found.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">ID</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Full Name</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Department</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Position</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Status</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.map((emp) => (
                  <tr key={emp.EmployeeID} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-gray-600 whitespace-nowrap">{emp.EmployeeID}</td>
                    <td className="px-4 py-3 text-gray-800 font-medium whitespace-nowrap">
                      {emp.EmpFirstName} {emp.EmpLastName}
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{emp.DepartmentName}</td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{emp.PositionName}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColor(emp.Status)}`}>
                        {emp.Status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => { setEditTarget(emp); setShowModal(true); }}
                        className="text-primary-600 hover:text-primary-800 font-medium mr-3"
                      >Edit</button>
                      <button
                        onClick={() => setDeleteTarget(emp)}
                        className="text-red-500 hover:text-red-700 font-medium"
                      >Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Employees;
