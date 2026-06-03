import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

// ── Toast ────────────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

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

// ── Departments Page ─────────────────────────────────────────
const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [toast, setToast]             = useState(null);
  const [showModal, setShowModal]     = useState(false);
  const [editTarget, setEditTarget]   = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm]               = useState({ DepartmentID: '', DepartmentName: '' });
  const [formErrors, setFormErrors]   = useState({});
  const [submitting, setSubmitting]   = useState(false);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/departments', { withCredentials: true });
      setDepartments(res.data);
    } catch {
      showToast('Failed to load departments.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDepartments(); }, [fetchDepartments]);

  const openAdd = () => {
    setForm({ DepartmentID: '', DepartmentName: '' });
    setFormErrors({});
    setEditTarget(null);
    setShowModal(true);
  };

  const openEdit = (dept) => {
    setForm({ DepartmentID: dept.DepartmentID, DepartmentName: dept.DepartmentName });
    setFormErrors({});
    setEditTarget(dept);
    setShowModal(true);
  };

  const validate = () => {
    const errors = {};
    if (!form.DepartmentID.trim()) errors.DepartmentID = 'Department ID is required.';
    else if (!/^[A-Za-z0-9]{1,10}$/.test(form.DepartmentID.trim()))
      errors.DepartmentID = 'ID must be alphanumeric, max 10 chars.';
    if (!form.DepartmentName.trim()) errors.DepartmentName = 'Department Name is required.';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length) { setFormErrors(errors); return; }
    setSubmitting(true);
    try {
      if (editTarget) {
        await axios.put(`/api/departments/${editTarget.DepartmentID}`,
          { DepartmentName: form.DepartmentName.trim() },
          { withCredentials: true }
        );
        showToast('Department updated successfully.');
      } else {
        await axios.post('/api/departments',
          { DepartmentID: form.DepartmentID.trim(), DepartmentName: form.DepartmentName.trim() },
          { withCredentials: true }
        );
        showToast('Department created successfully.');
      }
      setShowModal(false);
      fetchDepartments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/departments/${deleteTarget.DepartmentID}`, { withCredentials: true });
      showToast('Department deleted successfully.');
      fetchDepartments();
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
          message={`Delete department "${deleteTarget.DepartmentName}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      {showModal && (
        <Modal
          title={editTarget ? 'Edit Department' : 'Add Department'}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department ID</label>
              <input
                type="text"
                value={form.DepartmentID}
                onChange={(e) => setForm(f => ({ ...f, DepartmentID: e.target.value }))}
                disabled={!!editTarget}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  formErrors.DepartmentID ? 'border-red-400' : 'border-gray-300'
                } disabled:bg-gray-100`}
                placeholder="e.g. D005"
              />
              {formErrors.DepartmentID && <p className="text-red-500 text-xs mt-1">{formErrors.DepartmentID}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department Name</label>
              <input
                type="text"
                value={form.DepartmentName}
                onChange={(e) => setForm(f => ({ ...f, DepartmentName: e.target.value }))}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  formErrors.DepartmentName ? 'border-red-400' : 'border-gray-300'
                }`}
                placeholder="e.g. Finance"
              />
              {formErrors.DepartmentName && <p className="text-red-500 text-xs mt-1">{formErrors.DepartmentName}</p>}
            </div>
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
          <h1 className="text-2xl font-bold text-gray-800">Departments</h1>
          <p className="text-gray-500 text-sm mt-1">{departments.length} department(s) total</p>
        </div>
        <button onClick={openAdd} className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
          <span>+</span> Add Department
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
            </div>
          ) : departments.length === 0 ? (
            <p className="text-center text-gray-500 py-12">No departments found.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Department ID</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Department Name</th>
                  <th className="text-right px-6 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {departments.map((dept) => (
                  <tr key={dept.DepartmentID} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-gray-700">{dept.DepartmentID}</td>
                    <td className="px-6 py-4 text-gray-800 font-medium">{dept.DepartmentName}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => openEdit(dept)} className="text-primary-600 hover:text-primary-800 font-medium mr-4">Edit</button>
                      <button onClick={() => setDeleteTarget(dept)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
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

export default Departments;
