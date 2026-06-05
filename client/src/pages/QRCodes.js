import React, { useState, useEffect } from 'react';
import { getQRCodes, createQRCode, deleteQRCode, toggleQRCode } from '../api';
import QRCode from 'react-qr-code';

function QRCodes() {
  const [qrcodes, setQRCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', url: '' });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchQRCodes();
  }, []);

  const fetchQRCodes = async () => {
    try {
      const { data } = await getQRCodes();
      setQRCodes(data);
    } catch (err) {
      showToast('Failed to load QR codes', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await createQRCode(formData);
      setShowModal(false);
      setFormData({ name: '', url: '' });
      fetchQRCodes();
      showToast('QR code created successfully!');
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to create QR code', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this QR code?')) return;
    
    try {
      await deleteQRCode(id);
      fetchQRCodes();
      showToast('QR code deleted');
    } catch (err) {
      showToast('Failed to delete QR code', 'danger');
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleQRCode(id);
      fetchQRCodes();
    } catch (err) {
      showToast('Failed to toggle QR code', 'danger');
    }
  };

  if (loading) {
    return (
      <div className="content-area d-flex align-items-center justify-content-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div className="content-area">
      {/* Toast */}
      {toast && (
        <div className="toast-container">
          <div className={`toast show align-items-center text-white bg-${toast.toast.type} border-0`}>
            <div className="d-flex">
              <div className="toast-body">{toast.message}</div>
              <button type="button" className="btn-close btn-close-white me-2 m-auto" onClick={() => setToast(null)}></button>
            </div>
          </div>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">QR Codes</h2>
          <p className="text-muted mb-0">Manage your QR codes and track scans</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
        >
          <i className="bi bi-plus-lg me-2"></i>New QR Code
        </button>
      </div>

      {qrcodes.length === 0 ? (
        <div className="stat-card text-center py-5">
          <i className="bi bi-qr-code" style={{ fontSize: '3rem', color: 'var(--text-muted)' }}></i>
          <h5 className="mt-3">No QR Codes Yet</h5>
          <p className="text-muted">Create your first QR code to get started</p>
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <i className="bi bi-plus-lg me-2"></i>Create QR Code
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {qrcodes.map((qr) => (
            <div className="col-md-6 col-lg-4" key={qr.id}>
              <div className="qr-card">
                <div className="qr-card-body">
                  <div className="d-flex gap-3">
                    <div
                      style={{
                        padding: '8px',
                        background: '#fff',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <QRCode value={qr.url} size={100} fgColor="#1e293b" />
                    </div>
                    <div className="flex-grow-1">
                      <h6 className="fw-bold mb-1">{qr.name}</h6>
                      <p className="text-muted small mb-2" style={{ wordBreak: 'break-all' }}>
                        {qr.url}
                      </p>
                      <div className="d-flex align-items-center gap-2">
                        <span className={`badge ${qr.is_active ? 'badge-active' : 'badge-inactive'}`}>
                          {qr.is_active ? 'Active' : 'Inactive'}
                        </span>
                        <small className="text-muted">
                          <i className="bi bi-eye me-1"></i>
                          {qr.scan_count} scans
                        </small>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex gap-2 mt-3 pt-3 border-top">
                    <button
                      className="btn btn-sm btn-outline-primary flex-grow-1"
                      onClick={() => window.open(qr.url, '_blank')}
                    >
                      <i className="bi bi-link-45deg me-1"></i>Open
                    </button>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => handleToggle(qr.id)}
                    >
                      <i className="bi bi-arrow-repeat"></i>
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(qr.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Create QR Code</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter a name for this QR code"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">URL</label>
                    <input
                      type="url"
                      className="form-control"
                      value={formData.url}
                      onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      placeholder="https://example.com"
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Creating...
                      </>
                    ) : (
                      'Create QR Code'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QRCodes;
