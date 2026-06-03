import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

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

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 px-4">
    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  </div>
);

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

const Positions = () => {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [toast, setToast]         = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm]           = useState({ PositionID: '', PositionName: '', RequiredQualification: '' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const showToast = (message, type = 'success') => setToast({ message, type });

  const fetchPositions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/positions', { withCredentials: true });
      setPositions(res.data);
    } catch {
      showToast('Failed to load positions.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPositions(); }, [fetchPositions]);

  const openAdd = () => {
    setForm({ PositionID: '', PositionName: '', RequiredQualification: '' });
    setFormErrors({});
    setEditTarget(null);
    setShowModal(true);
  };

  const openEdit = (pos) => {
    setForm({ PositionID: pos.PositionID, PositionName: pos.PositionName, RequiredQualification: pos.RequiredQualification });
    setFormErrors({});
    setEditTarget(pos);
    setShowModal(true);
  };

  const validate = () => {
    const errors = {};
    if (!form.PositionID.trim()) errors.PositionID = 'Position ID is required.';
    else if (!/^[A-Za-z0-9]{1,10}$/.test(form.PositionID.trim()))
      errors.PositionID = 'ID must be alphanumeric, max 10 chars.';
    if (!form.PositionName.trim()) errors.PositionName = 'Position Name is required.';
    if (!form.RequiredQualification.trim()) errors.RequiredQualification = 'Required Qualification is required.';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length) { setFormErrors(errors); return; }
    setSubmitting(true);
    try {
      if (editTarget) {
        await axios.put(`/api/positions/${editTarget.PositionID}`,
          { PositionName: form.PositionName.trim(), RequiredQualification: form.RequiredQualification.trim() },
          { withCredentials: true }
        );
        showToast('Position updated successfully.');
      } else {
        await axios.post('/api/positions',
          { PositionID: form.PositionID.trim(), PositionName: form.PositionName.trim(), RequiredQualification: form.RequiredQualification.trim() },
          { withCredentials: true }
        );
        showToast('Position created successfully.');
      }
      setShowModal(false);
      fetchPositions();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/positions/${deleteTarget.PositionID}`, { withCredentials: true });
      showToast('Position deleted successfully.');
      fetchPositions();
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
          message={`Delete position "${deleteTarget.PositionName}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      {showModal && (
        <Modal
          title={editTarget ? 'Edit Position' : 'Add Position'}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Position ID</label>
              <input
                type="text"
                value={form.PositionID}
                onChange={(e) => setForm(f => ({ ...f, PositionID: e.target.value }))}
                disabled={!!editTarget}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  formErrors.PositionID ? 'border-red-400' : 'border-gray-300'
                } disabled:bg-gray-100`}
                placeholder="e.g. P005"
              />
              {formErrors.PositionID && <p className="text-red-500 text-xs mt-1">{formErrors.PositionID}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Position Name</label>
              <input
                type="text"
                value={form.PositionName}
                onChange={(e) => setForm(f => ({ ...f, PositionName: e.target.value }))}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  formErrors.PositionName ? 'border-red-400' : 'border-gray-300'
                }`}
                placeholder="e.g. Accountant"
              />
              {formErrors.PositionName && <p className="text-red-500 text-xs mt-1">{formErrors.PositionName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Required Qualification</label>
              <textarea
                value={form.RequiredQualification}
                onChange={(e) => setForm(f => ({ ...f, RequiredQualification: e.target.value }))}
                rows={3}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none ${
                  formErrors.RequiredQualification ? 'border-red-400' : 'border-gray-300'
                }`}
                placeholder="e.g. Bachelor degree in Accounting"
              />
              {formErrors.RequiredQualification && <p className="text-red-500 text-xs mt-1">{formErrors.RequiredQualification}</p>}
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
          <h1 className="text-2xl font-bold text-gray-800">Positions</h1>
          <p className="text-gray-500 text-sm mt-1">{positions.length} position(s) total</p>
        </div>
        <button onClick={openAdd} className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
          <span>+</span> Add Position
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
            </div>
          ) : positions.length === 0 ? (
            <p className="text-center text-gray-500 py-12">No positions found.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Position ID</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Position Name</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-600">Required Qualification</th>
                  <th className="text-right px-6 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {positions.map((pos) => (
                  <tr key={pos.PositionID} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-gray-700">{pos.PositionID}</td>
                    <td className="px-6 py-4 text-gray-800 font-medium">{pos.PositionName}</td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{pos.RequiredQualification}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => openEdit(pos)} className="text-primary-600 hover:text-primary-800 font-medium mr-4">Edit</button>
                      <button onClick={() => setDeleteTarget(pos)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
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

export default Positions;
