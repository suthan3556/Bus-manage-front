import { useEffect, useState, useCallback } from 'react';
import {
  UserPlus,
  Search,
  Edit2,
  Eye,
  Trash2,
  KeyRound,
  Power,
  Download,
  Users,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import StatusBadge from '../../components/StatusBadge';
import api, { extractErrorMessage, downloadAuthorizedFile } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  DEPARTMENTS,
  ACADEMIC_YEARS,
  formatDate,
  formatTime,
  formatDistance,
} from '../../utils/formatters';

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
  assignedStopId: '',
  password: '',
};

export default function AdminStudentsPage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [viewStudentData, setViewStudentData] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadStops = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/bus-stops');
      setStops(data.stops || []);
    } catch {
      // handled in main load
    }
  }, []);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: search.trim() || undefined,
        department: departmentFilter !== 'all' ? departmentFilter : undefined,
        year: yearFilter !== 'all' ? yearFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      };
      const { data } = await api.get('/admin/students', { params });
      setStudents(data.students || []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to fetch students.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, departmentFilter, yearFilter, statusFilter, showToast]);

  useEffect(() => {
    loadStops();
  }, [loadStops]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStudents();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  const openAddModal = () => {
    setEditingStudent(null);
    setForm({
      ...EMPTY_FORM,
      assignedStopId: stops[0]?._id || '',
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
      assignedStopId: student.assignedStopId?._id || student.assignedStopId || '',
      password: '',
    });
    setFormOpen(true);
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingStudent) {
        const payload = { ...form };
        delete payload.password;
        await api.put(`/admin/students/${editingStudent._id}`, payload);
        showToast('Student updated successfully.', 'success');
      } else {
        await api.post('/admin/students', form);
        showToast('Student account created successfully.', 'success');
      }
      setFormOpen(false);
      loadStudents();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not save student.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleViewStudent = async (student) => {
    setViewStudentData({ student, attendanceHistory: [], requests: [] });
    setViewLoading(true);
    try {
      const { data } = await api.get(`/admin/students/${student._id}`);
      setViewStudentData(data);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load student details.'), 'error');
      setViewStudentData(null);
    } finally {
      setViewLoading(false);
    }
  };

  const handleToggleStatus = async (student) => {
    try {
      const { data } = await api.patch(`/admin/students/${student._id}/status`, {
        isActive: !student.isActive,
      });
      showToast(data.message, 'success');
      loadStudents();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update student status.'), 'error');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget || newPassword.length < 6) {
      showToast('Password must be at least 6 characters.', 'warning');
      return;
    }
    setResetting(true);
    try {
      const { data } = await api.patch(`/admin/students/${resetTarget._id}/reset-password`, {
        newPassword,
      });
      showToast(data.message, 'success');
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to reset password.'), 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteStudent = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { data } = await api.delete(`/admin/students/${deleteTarget._id}`);
      showToast(data.message, 'success');
      setDeleteTarget(null);
      loadStudents();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete student.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    try {
      await downloadAuthorizedFile('/admin/export/csv?type=students', 'vcet-e46-students.csv');
      showToast('Students CSV exported.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Export failed.'), 'error');
    }
  };

  return (
    <AdminLayout
      title="Students Management"
      subtitle="Add, edit, assign bus stops, and manage student login credentials for Bus E46"
    >
      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <div className="search-box">
              <Search size={16} />
              <input
                type="text"
                className="form-input"
                placeholder="Search name, reg no, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 140 }}
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="all">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 120 }}
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              <option value="all">All Years</option>
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 120 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={16} />
              Export CSV
            </button>
            <button type="button" className="btn btn-primary" onClick={openAddModal}>
              <UserPlus size={16} />
              Add Student
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 50 }}>
            <div className="spinner" />
          </div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <Users size={38} />
            <h4>No students found</h4>
            <p>
              Click <strong>Add Student</strong> to register students for VCET Bus E46 and create
              their login credentials.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reg No</th>
                  <th>Student Name</th>
                  <th>Dept / Year</th>
                  <th>Assigned Stop</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {student.registerNumber}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{student.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {student.email}
                      </div>
                    </td>
                    <td>
                      <div>{student.department}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {student.year}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-purple">
                        {student.assignedStopId?.stopName || 'Unassigned'}
                      </span>
                    </td>
                    <td>{student.phone}</td>
                    <td>
                      <StatusBadge status={student.isActive ? 'Active' : 'Inactive'} />
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="icon-btn"
                          title="View Details"
                          onClick={() => handleViewStudent(student)}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit Student"
                          onClick={() => openEditModal(student)}
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Reset Password"
                          onClick={() => {
                            setResetTarget(student);
                            setNewPassword('');
                          }}
                        >
                          <KeyRound size={15} />
                        </button>
                        <button
                          type="button"
                          className={`icon-btn ${student.isActive ? 'danger' : 'success'}`}
                          title={student.isActive ? 'Deactivate Student' : 'Activate Student'}
                          onClick={() => handleToggleStatus(student)}
                        >
                          <Power size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete Student"
                          onClick={() => setDeleteTarget(student)}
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

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStudent ? `Edit Student · ${editingStudent.registerNumber}` : 'Add New Student'}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="student-form" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <span className="spinner sm white" />
              ) : editingStudent ? (
                'Save Changes'
              ) : (
                'Create Student'
              )}
            </button>
          </>
        }
      >
        <form id="student-form" onSubmit={handleSaveStudent} className="form-grid">
          <div className="form-group">
            <label className="form-label">Register Number *</label>
            <input
              type="text"
              className="form-input"
              required
              value={form.registerNumber}
              onChange={(e) => setForm({ ...form, registerNumber: e.target.value.toUpperCase() })}
              placeholder="e.g. 922522104001"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              className="form-input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Student full name"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Department *</label>
            <select
              className="form-select"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Year *</label>
            <select
              className="form-select"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
            >
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number *</label>
            <input
              type="tel"
              className="form-input"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Student phone number"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Parent Contact *</label>
            <input
              type="tel"
              className="form-input"
              required
              value={form.parentContact}
              onChange={(e) => setForm({ ...form, parentContact: e.target.value })}
              placeholder="Parent phone number"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              className="form-input"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="student@vcet.edu.in"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Bus Number</label>
            <input
              type="text"
              className="form-input"
              value={form.busNumber}
              onChange={(e) => setForm({ ...form, busNumber: e.target.value.toUpperCase() })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Assigned Bus Stop *</label>
            <select
              className="form-select"
              required
              value={form.assignedStopId}
              onChange={(e) => setForm({ ...form, assignedStopId: e.target.value })}
            >
              <option value="">Select Bus Stop</option>
              {stops.map((stop) => (
                <option key={stop._id} value={stop._id}>
                  {stop.stopSequence}. {stop.stopName}
                </option>
              ))}
            </select>
          </div>

          {!editingStudent && (
            <div className="form-group">
              <label className="form-label">Login Password *</label>
              <input
                type="password"
                className="form-input"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
              />
              <span className="form-help">Stored securely with bcrypt hashing.</span>
            </div>
          )}

          <div className="form-group full">
            <label className="form-label">Address</label>
            <textarea
              className="form-textarea"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Residential address"
            />
          </div>
        </form>
      </Modal>

      {/* View Student Details Modal */}
      <Modal
        isOpen={Boolean(viewStudentData)}
        onClose={() => setViewStudentData(null)}
        title={`Student Profile · ${viewStudentData?.student?.registerNumber || ''}`}
        size="lg"
      >
        {viewLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
            <div className="spinner" />
          </div>
        ) : (
          viewStudentData?.student && (
            <div>
              <div className="kv-list mb-5">
                <div className="kv-item">
                  <div className="k">Name</div>
                  <div className="v">{viewStudentData.student.name}</div>
                </div>
                <div className="kv-item">
                  <div className="k">Register Number</div>
                  <div className="v">{viewStudentData.student.registerNumber}</div>
                </div>
                <div className="kv-item">
                  <div className="k">Department / Year</div>
                  <div className="v">
                    {viewStudentData.student.department} · {viewStudentData.student.year}
                  </div>
                </div>
                <div className="kv-item">
                  <div className="k">Assigned Stop</div>
                  <div className="v">
                    {viewStudentData.student.assignedStopId?.stopName || '-'} (Bus{' '}
                    {viewStudentData.student.busNumber})
                  </div>
                </div>
                <div className="kv-item">
                  <div className="k">Phone</div>
                  <div className="v">{viewStudentData.student.phone}</div>
                </div>
                <div className="kv-item">
                  <div className="k">Parent Contact</div>
                  <div className="v">{viewStudentData.student.parentContact}</div>
                </div>
                <div className="kv-item">
                  <div className="k">Email</div>
                  <div className="v">{viewStudentData.student.email}</div>
                </div>
                <div className="kv-item">
                  <div className="k">Status</div>
                  <div className="v">
                    <StatusBadge status={viewStudentData.student.isActive ? 'Active' : 'Inactive'} />
                  </div>
                </div>
                <div className="kv-item" style={{ gridColumn: '1 / -1' }}>
                  <div className="k">Address</div>
                  <div className="v">{viewStudentData.student.address || 'Not provided'}</div>
                </div>
              </div>

              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 10 }}>
                Recent Attendance History ({viewStudentData.attendanceHistory?.length || 0})
              </h4>
              {viewStudentData.attendanceHistory?.length > 0 ? (
                <div className="table-wrap">
                  <table style={{ minWidth: 460 }}>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Stop</th>
                        <th>Time</th>
                        <th>Distance</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewStudentData.attendanceHistory.slice(0, 10).map((att) => (
                        <tr key={att._id}>
                          <td>{formatDate(att.attendanceDate)}</td>
                          <td>{att.busStopId?.stopName || '-'}</td>
                          <td>{formatTime(att.markedAt)}</td>
                          <td>{formatDistance(att.distanceFromStop)}</td>
                          <td>
                            <StatusBadge status={att.attendanceStatus} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  No attendance records yet for this student.
                </p>
              )}
            </div>
          )
        )}
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={`Reset Password · ${resetTarget?.registerNumber || ''}`}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setResetTarget(null)}>
              Cancel
            </button>
            <button
              type="submit"
              form="reset-pwd-form"
              className="btn btn-primary"
              disabled={resetting}
            >
              {resetting ? <span className="spinner sm white" /> : 'Reset Password'}
            </button>
          </>
        }
      >
        <form id="reset-pwd-form" onSubmit={handleResetPassword} className="form-group">
          <label className="form-label">New Password for {resetTarget?.name}</label>
          <input
            type="password"
            className="form-input"
            required
            minLength={6}
            placeholder="Enter new password (min 6 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </form>
      </Modal>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteStudent}
        title="Delete Student Account"
        message={`Are you sure you want to permanently delete ${deleteTarget?.name} (${deleteTarget?.registerNumber}) along with their attendance history and requests? You can also deactivate the student instead to preserve records.`}
        confirmLabel="Delete Permanently"
        loading={deleting}
      />
    </AdminLayout>
  );
}
