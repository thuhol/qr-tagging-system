import React, { useState, useEffect } from 'react';
import { getStats } from '../api';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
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
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Dashboard</h2>
          <p className="text-muted mb-0">Overview of your QR tagging system</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="stat-card">
            <div className="d-flex align-items-center gap-3">
              <div className="stat-icon" style={{ background: 'var(--primary)' }}>
                <i className="bi bi-qr-code"></i>
              </div>
              <div>
                <div className="stat-value">{stats?.totalQRCodes || 0}</div>
                <div className="stat-label">Total QR Codes</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="stat-card">
            <div className="d-flex align-items-center gap-3">
              <div className="stat-icon" style={{ background: 'var(--success)' }}>
                <i className="bi bi-check-circle"></i>
              </div>
              <div>
                <div className="stat-value">{stats?.activeQRCodes || 0}</div>
                <div className="stat-label">Active Codes</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="stat-card">
            <div className="d-flex align-items-center gap-3">
              <div className="stat-icon" style={{ background: 'var(--warning)' }}>
                <i className="bi bi-eye"></i>
              </div>
              <div>
                <div className="stat-value">{stats?.totalScans || 0}</div>
                <div className="stat-label">Total Scans</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="stat-card">
            <div className="d-flex align-items-center gap-3">
              <div className="stat-icon" style={{ background: 'var(--secondary)' }}>
                <i className="bi bi-people"></i>
              </div>
              <div>
                <div className="stat-value">{stats?.totalUsers || 0}</div>
                <div className="stat-label">Users</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Scans */}
      <div className="stat-card">
        <h5 className="fw-bold mb-3">
          <i className="bi bi-clock-history me-2"></i>Recent Scans
        </h5>
        {stats?.recentScans && stats.recentScans.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>QR Code</th>
                  <th>URL</th>
                  <th>Scanned At</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentScans.map((scan) => (
                  <tr key={scan.id}>
                    <td>
                      <span className="fw-medium">{scan.qr_name}</span>
                    </td>
                    <td>
                      <small className="text-muted">{scan.qr_url}</small>
                    </td>
                    <td>
                      <small>{new Date(scan.scanned_at).toLocaleString()}</small>
                    </td>
                    <td>
                      <small className="text-muted">{scan.ip_address}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-inbox" style={{ fontSize: '2rem' }}></i>
            <p className="mt-2 mb-0">No scans yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
