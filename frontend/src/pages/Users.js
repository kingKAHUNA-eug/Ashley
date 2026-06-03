import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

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

// ── Modal ────────────────────────────────────────────────────
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 px-4">
    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  </div>
);

// ── Users Page ───────────────────────────────────────────────
const Users = () => {
  const [users, setUsers]           = useState([]);
  const [employees, setEmployees]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [toast, setToast]           = useState(null);
  const [showModal, setShowModal]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm]             = useState({ UserID: '', Username: '', Password: '', EmployeeID: '' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/users', { withCredentials: true });
      setUsers(res.data);
    } catch {
      showToast('Failed to load users.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    axios.get('/api/employees', { withCredentials: true })
      .then(r => setEmployees(r.data))
      .catch(() => {});
  }, [fetchUsers]);

  const openAdd = () => {
    setForm({ UserID: '', Username: '', Password: '', EmployeeID: '' });
    setFormErrors({});
    setEditTarget(null);
    setShowModal(true);
  };

  const openEdit = (user) => {
    setForm({ UserID: user.UserID, Username: user.Username, Password: '', EmployeeID: user.EmployeeID });
    setFormErrors({});
    setEditTarget(user);
    setShowModal(true);
  };

  const validate = () => {
    const e = {};
    if (!editTarget && !form.UserID.trim())    e.UserID    = 'User ID is required.';
    if (!form.Username.trim())                 e.Username  = 'Username is required.';
    if (!editTarget && !form.Password.trim())  e.Password  = 'Password is required.';
    if (form.Password && form.Password.length < 6)
      e.Password = 'Password must be at least 6 characters.';
    if (!editTarget && !form.EmployeeID)       e.EmployeeID = 'Employee is required.';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSubmitting(true);
    try {
      if (editTarget) {
        const payload = { Username: form.Username.trim() };
        if (form.Password.trim()) payload.Password = form.Password.trim();
        await axios.put(`/api/users/${editTarget.UserID}`, payload, { withCredentials: true });
        showToast('User updated successfully.');
      } else {
        await axios.post('/api/users', {
          UserID:     form.UserID.trim(),
          Username:   form.Username.trim(),
          Password:   form.Password,
          EmployeeID: form.EmployeeID,
        }, { withCredentials: true });
        showToast('User created successfully.');
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/users/${deleteTarget.UserID}`, { withCredentials: true });
      showToast('User deleted successfully.');
      fetchUsers();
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
          message={`Delete user "${deleteTarget.Username}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      {showModal && (
        <Modal title={editTarget ? 'Edit User' : 'Add User'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {!editTarget && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
                <input
                  type="text"
                  value={form.UserID}
                  onChange={(e) => setForm(f => ({ ...f, UserID: e.target.value }))}
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${formErrors.UserID ? 'border-red-400' : 'border-gray-300'}`}
                  placeholder="e.g. U002"
                />
                {formErrors.UserID && <p className="text-red-500 text-xs mt-1">{formErrors.UserID}</p>}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input
                type="text"
                value={form.Username}
                onChange={(e) => setForm(f => ({ ...f, Username: e.target.value }))}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${formErrors.Username ? 'border-red-400' : 'border-gray-300'}`}
                placeholder="Enter username"
              />
              {formErrors.Username && <p className="text-red-500 text-xs mt-1">{formErrors.Username}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password {editTarget && <span className="text-gray-400 text-xs">(leave blank to keep current)</span>}
              </label>
              <input
                type="password"
                value={form.Password}
                onChange={(e) => setForm(f => ({ ...f, Password: e.target.value }))}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${formErrors.Password ? 'border-red-400' : 'border-gray-300'}`}
                placeholder={editTarget ? 'New password (optional)' : 'Enter password'}
              />
              {formErrors.Password && <p className="text-red-500 text-xs mt-1">{formErrors.Password}</p>}
            </div>

            {!editTarget && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link to Employee</label>
                <select
                  value={form.EmployeeID}
                  onChange={(e) => setForm(f => ({ ...f, EmployeeID: e.target.value }))}
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${formErrors.EmployeeID ? 'border-red-400' : 'border-gray-300'}`}
                >
                  <option value="">Select employee</option>
                  {employees.map(emp => (
                    <option key={emp.EmployeeID} value={emp.EmployeeID}>
                      {emp.EmployeeID} — {emp.EmpFirstName} {emp.EmpLastName}
                    </option>
                  ))}
                </select>
                {formErrors.EmployeeID && <p className="text-red-500 text-xs mt-1">{formErrors.EmployeeID}</p>}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={submitting} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium disabled:bg-primary-300">
                {submitting ? 'Saving...' : editTarget ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Users</h1>
          <p className="text-gray-500 text-sm mt-1">{users.length} user account(s)</p>
        </div>
        <button onClick={openAdd} className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
          <span>+</span> Add User
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
            </div>
          ) : users.length === 0 ? (
            <p className="text-center text-gray-500 py-12">No users found.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">User ID</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Username</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Linked Employee</th>
                  <th className="text-right px-6 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.UserID} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-gray-700">{u.UserID}</td>
                    <td className="px-6 py-4 text-gray-800 font-medium">{u.Username}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <span className="text-xs text-gray-400 mr-1 font-mono">{u.EmployeeID}</span>
                      {u.FullName}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => openEdit(u)} className="text-primary-600 hover:text-primary-800 font-medium mr-4">Edit</button>
                      <button onClick={() => setDeleteTarget(u)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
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

export default Users;
