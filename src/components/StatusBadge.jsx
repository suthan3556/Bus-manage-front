import React from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
} from 'lucide-react';

const StatusBadge = ({ status }) => {
  switch (status) {
    case 'Present':
      return (
        <span className="badge badge-success">
          <CheckCircle2 size={13} /> Present
        </span>
      );
    case 'Not Marked':
      return (
        <span className="badge badge-warning">
          <Clock size={13} /> Not Marked
        </span>
      );
    case 'Approved':
      return (
        <span className="badge badge-success">
          <CheckCircle2 size={13} /> Approved
        </span>
      );
    case 'Pending':
      return (
        <span className="badge badge-warning">
          <Clock size={13} /> Pending
        </span>
      );
    case 'Rejected':
      return (
        <span className="badge badge-danger">
          <XCircle size={13} /> Rejected
        </span>
      );
    case 'Active':
      return (
        <span className="badge badge-success">
          <CheckCircle2 size={13} /> Active
        </span>
      );
    case 'Inactive':
      return (
        <span className="badge badge-danger">
          <XCircle size={13} /> Inactive
        </span>
      );
    case 'Maintenance':
      return (
        <span className="badge badge-warning">
          <AlertCircle size={13} /> Maintenance
        </span>
      );
    default:
      return <span className="badge badge-neutral">{status || '—'}</span>;
  }
};

export default StatusBadge;
