import React, { useState, useEffect, useCallback } from 'react';
import {
  UserPlus,
  Search,
  Eye,
  Pencil,
  KeyRound,
  Trash2,
  Power,
  Download,
  Users,
} from 'lucide-react';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  resetStudentPassword,
  toggleStudentStatus,
  deleteStudent,
  getBusStops,
  downloadStudentsCsv,
} from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { DEPARTMENTS, YEARS, formatDate, formatTime, triggerBlobDownload } from '../../utils/formatters';
import { getApiErrorMessage } from '../../utils/validators';

const EMPTY_FORM = {
  registerNumber: '',
  name: '',
  department: 'CSE',
  year: 'I Year',
  phone: '',
  parentContact: '',
  email: '',
  address: '',
  busNumber: 'E46',
  assignedBusStop: '',
  password: '',
};

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [year, setYear] = useState('All');
  const [busStopId, setBusStopId] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [viewStudent, setViewStudent] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toast = useToast();

  const loadStops = useCallback(async () => {
    try {
      const res = await getBusStops();
      setStops(res.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load bus stops.'));
    }
  }, [toast]);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getStudents({
        search: search.trim() || undefined,
        department: department !== 'All' ? department : undefined,
        year: year !== 'All' ? year : undefined,
        busStopId: busStopId !== 'All' ? busStopId : undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
      });
      setStudents(res.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load students.'));
    } finally {
      setLoading(false);
    }
  }, [search, department, year, busStopId, statusFilter, toast]);

  useEffect(() => {
    loadStops();
  }, [loadStops]);

  useEffect(() => {
    const timer = setTimeout(() => loadStudents(), 250);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  const openAddModal = () => {
    setEditingStudent(null);
    setForm({
      ...EMPTY_FORM,
      assignedBusStop: stops[0]?._id || '',
    });
    setFormOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setForm({
      registerNumber: student.registerNumber || '',
      name: student.name || '',
      department: student.department || 'CSE',
      year: student.year || 'I Year',
      phone: student.phone || '',
      parentContact: student.parentContact || '',
      email: student.email || '',
      address: student.address || '',
      busNumber: student.busNumber || 'E46',
      assignedBusStop: student.assignedBusStop?._id || student.assignedBusStop || '',
      password: '',
    });
    setFormOpen(true);
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    if (!form.assignedBusStop) {
      toast.error('Please assign a Bus E46 stop.');
      return;
    }
    if (!editingStudent && form.password.length < 6) {
      toast.error('Login password must be at least 6 characters.');
      return;
    }

    setSaving(true);
    try {
      if (editingStudent) {
        const { password, ...updatePayload } = form;
        await updateStudent(editingStudent._id, updatePayload);
        toast.success('Student details updated.');
      } else {
        await createStudent(form);
        toast.success('Student account created successfully.');
      }
      setFormOpen(false);
      loadStudents();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to save student.'));
    } finally {
      setSaving(false);
    }
  };

  const handleViewStudent = async (student) => {
    setViewStudent(student);
    setViewLoading(true);
    try {
      const detail = await getStudentById(student._id);
      setViewStudent(detail);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load student details.'));
    } finally {
      setViewLoading(false);
    }
  };

  const handleToggleStatus = async (student) => {
    try {
      const res = await toggleStudentStatus(student._id, !student.isActive);
      toast.success(res.message);
      loadStudents();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setResetting(true);
    try {
      const res = await resetStudentPassword(resetTarget._id, newPassword);
      toast.success(res.message);
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to reset password.'));
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteStudent(deleteTarget._id);
      toast.success(res.message);
      setDeleteTarget(null);
      loadStudents();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete student.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await downloadStudentsCsv();
      triggerBlobDownload(new Blob([res.data], { type: 'text/csv' }), 'vcet-E46-students.csv');
      toast.success('Student list exported as CSV.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'CSV export failed.'));
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2>Students Management</h2>
          <p>Create student login accounts and assign them to VCET Bus E46 stops</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <UserPlus size={16} /> Add Student
          </button>
        </div>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-input-wrap">
            <Search size={16} />
            <input
              type="text"
              className="form-input"
              placeholder="Search by name, register number, phone or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select filter-select"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            aria-label="Filter by department"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            className="form-select filter-select"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            aria-label="Filter by year"
          >
            <option value="All">All Years</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <select
            className="form-select filter-select"
            value={busStopId}
            onChange={(e) => setBusStopId(e.target.value)}
            aria-label="Filter by bus stop"
          >
            <option value="All">All Stops</option>
            {stops.map((s) => (
              <option key={s._id} value={s._id}>
                {s.sequence}. {s.name}
              </option>
            ))}
          </select>
          <select
            className="form-select filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading students..." />
        ) : students.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students found"
            description="No student records match your current filters. Click 'Add Student' to create actual Bus E46 student accounts."
            action={
              <button type="button" className="btn btn-primary" onClick={openAddModal}>
                <UserPlus size={16} /> Add First Student
              </button>
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Dept / Year</th>
                  <th>Assigned Stop</th>
                  <th>Contact</th>
                  <th>Today</th>
                  <th>Account</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <div className="cell-primary">{s.name}</div>
                      <div className="cell-secondary">{s.registerNumber}</div>
                    </td>
                    <td>
                      <div>{s.department}</div>
                      <div className="cell-secondary">{s.year}</div>
                    </td>
                    <td>
                      <span className="badge badge-purple">
                        {s.assignedBusStop?.name || 'Unassigned'}
                      </span>
                    </td>
                    <td>
                      <div>{s.phone}</div>
                      <div className="cell-secondary">Parent: {s.parentContact}</div>
                    </td>
                    <td>
                      <StatusBadge status={s.todayStatus || 'Not Marked'} />
                    </td>
                    <td>
                      <StatusBadge status={s.isActive ? 'Active' : 'Inactive'} />
                    </td>
                    <td>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="icon-btn"
                          title="View Details"
                          onClick={() => handleViewStudent(s)}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit Student"
                          onClick={() => openEditModal(s)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Reset Password"
                          onClick={() => {
                            setResetTarget(s);
                            setNewPassword('');
                          }}
                        >
                          <KeyRound size={15} />
                        </button>
                        <button
                          type="button"
                          className={`icon-btn ${s.isActive ? '' : 'success'}`}
                          title={s.isActive ? 'Deactivate Student' : 'Activate Student'}
                          onClick={() => handleToggleStatus(s)}
                        >
                          <Power size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete Student"
                          onClick={() => setDeleteTarget(s)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStudent ? `Edit Student — ${editingStudent.registerNumber}` : 'Add New Student'}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="student-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingStudent ? 'Save Changes' : 'Create Student Account'}
            </button>
          </>
        }
      >
        <form id="student-form" onSubmit={handleSaveStudent} className="form-grid">
          <div className="form-group">
            <label className="form-label">
              Register Number <span className="form-required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={form.registerNumber}
              onChange={(e) => setForm({ ...form, registerNumber: e.target.value.toUpperCase() })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Full Name <span className="form-required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Department <span className="form-required">*</span>
            </label>
            <select
              className="form-select"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              required
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">
              Academic Year <span className="form-required">*</span>
            </label>
            <select
              className="form-select"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              required
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">
              Phone Number <span className="form-required">*</span>
            </label>
            <input
              type="tel"
              className="form-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Parent Contact <span className="form-required">*</span>
            </label>
            <input
              type="tel"
              className="form-input"
              value={form.parentContact}
              onChange={(e) => setForm({ ...form, parentContact: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Bus Number</label>
            <input type="text" className="form-input" value="E46" disabled />
          </div>
          <div className="form-group">
            <label className="form-label">
              Assigned Bus Stop <span className="form-required">*</span>
            </label>
            <select
              className="form-select"
              value={form.assignedBusStop}
              onChange={(e) => setForm({ ...form, assignedBusStop: e.target.value })}
              required
            >
              <option value="">Select Bus Stop</option>
              {stops.map((stop) => (
                <option key={stop._id} value={stop._id}>
                  {stop.sequence}. {stop.name}
                </option>
              ))}
            </select>
          </div>
          {!editingStudent ? (
            <div className="form-group">
              <label className="form-label">
                Initial Login Password <span className="form-required">*</span>
              </label>
              <input
                type="password"
                className="form-input"
                minLength={6}
                placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="form-hint" style={{ paddingTop: 10 }}>
                Use the Reset Password action button to change this student&apos;s login password.
              </div>
            </div>
          )}
          <div className="form-group full">
            <label className="form-label">Home Address</label>
            <textarea
              className="form-textarea"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* View Student Modal */}
      <Modal
        isOpen={Boolean(viewStudent)}
        onClose={() => setViewStudent(null)}
        title={viewStudent ? `${viewStudent.name} (${viewStudent.registerNumber})` : 'Student Details'}
        size="lg"
        footer={
          <button type="button" className="btn btn-secondary" onClick={() => setViewStudent(null)}>
            Close
          </button>
        }
      >
        {viewStudent ? (
          <div className="stack-lg">
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-label">Department / Year</div>
                <div className="detail-value">
                  {viewStudent.department} — {viewStudent.year}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Bus & Assigned Stop</div>
                <div className="detail-value">
                  {viewStudent.busNumber} • {viewStudent.assignedBusStop?.name || '—'}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Student Phone</div>
                <div className="detail-value">{viewStudent.phone}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Parent Contact</div>
                <div className="detail-value">{viewStudent.parentContact}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Email</div>
                <div className="detail-value">{viewStudent.email || '—'}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Account Status</div>
                <div className="detail-value">
                  <StatusBadge status={viewStudent.isActive ? 'Active' : 'Inactive'} />
                </div>
              </div>
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <div className="detail-label">Address</div>
                <div className="detail-value">{viewStudent.address || '—'}</div>
              </div>
            </div>

            {viewLoading ? (
              <LoadingSpinner label="Loading attendance history..." />
            ) : (
              <div>
                <h4 style={{ margin: '0 0 10px', fontSize: 14.5 }}>
                  Recent Attendance ({viewStudent.attendanceHistory?.length || 0})
                </h4>
                {viewStudent.attendanceHistory?.length ? (
                  <div className="table-responsive" style={{ border: '1px solid #e6def5', borderRadius: 12 }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Stop</th>
                          <th>Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {viewStudent.attendanceHistory.slice(0, 8).map((a) => (
                          <tr key={a._id}>
                            <td>{formatDate(a.attendanceDate)}</td>
                            <td>{a.busStopId?.name || '—'}</td>
                            <td>{formatTime(a.markedAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="cell-secondary">No attendance records submitted yet.</p>
                )}
              </div>
            )}
          </div>
        ) : null}
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset Student Password"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setResetTarget(null)}>
              Cancel
            </button>
            <button type="submit" form="reset-pwd-form" className="btn btn-primary" disabled={resetting}>
              {resetting ? 'Updating...' : 'Update Password'}
            </button>
          </>
        }
      >
        <form id="reset-pwd-form" onSubmit={handleResetPassword} className="stack-lg">
          <p style={{ margin: 0, color: '#5a4b75', fontSize: 13.5 }}>
            Set a new login password for <strong>{resetTarget?.name}</strong> ({resetTarget?.registerNumber}).
          </p>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-input"
              minLength={6}
              placeholder="Minimum 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Student Account"
        message={`Are you sure you want to permanently delete ${deleteTarget?.name} (${deleteTarget?.registerNumber})? Consider deactivating instead if you want to keep them disabled while preserving membership history.`}
        confirmText="Delete Student"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
};

export default StudentsPage;
