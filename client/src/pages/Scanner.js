import React, { useState, useRef } from 'react';
import Webcam from 'react-webcam';

function Scanner() {
  const webcamRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState(null);
  const [error, setError] = useState(null);

  const handleScan = async () => {
    try {
      setScanning(true);
      setError(null);

      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const video = webcamRef.current.video;
      video.srcObject = stream;
      video.play();

      // Use a simple manual scan approach
      setTimeout(() => {
        setScanning(false);
        stream.getTracks().forEach(track => track.stop());
      }, 5000);
    } catch (err) {
      setError('Camera access denied. Please allow camera access to scan QR codes.');
      setScanning(false);
    }
  };

  const handleManualScan = () => {
    const url = prompt('Enter the URL or short code you scanned:');
    if (url) {
      setLastScan({ url, scanned_at: new Date().toISOString() });
    }
  };

  return (
    <div className="content-area">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">QR Scanner</h2>
          <p className="text-muted mb-0">Scan QR codes with your camera</p>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="stat-card text-center">
            <div
              style={{
                width: '100%',
                maxWidth: '300px',
                margin: '0 auto',
                aspectRatio: '1',
                background: '#000',
                borderRadius: '12px',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              {scanning ? (
                <>
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '150px',
                      height: '150px',
                      border: '2px solid var(--primary)',
                      borderRadius: '12px',
                    }}
                  ></div>
                </>
              ) : (
                <div className="d-flex align-items-center justify-content-center h-100 text-white">
                  <div>
                    <i className="bi bi-camera" style={{ fontSize: '3rem' }}></i>
                    <p className="mt-2 mb-0">Camera inactive</p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4">
              {!scanning ? (
                <button className="btn btn-primary" onClick={handleScan}>
                  <i className="bi bi-camera-video me-2"></i>Start Scanner
                </button>
              ) : (
                <button className="btn btn-danger" onClick={() => setScanning(false)}>
                  <i className="bi bi-stop-circle me-2"></i>Stop Scanner
                </button>
              )}
            </div>

            {error && (
              <div className="alert alert-danger mt-3" role="alert">
                <small>{error}</small>
              </div>
            )}
          </div>
        </div>

        <div className="col-md-6">
          <div className="stat-card">
            <h5 className="fw-bold mb-3">
              <i className="bi bi-qr-code-scan me-2"></i>Manual Entry
            </h5>
            <p className="text-muted">
              If camera scanning is not available, you can manually enter the URL or short code you scanned.
            </p>
            <button className="btn btn-outline-primary" onClick={handleManualScan}>
              <i className="bi bi-pencil me-2"></i>Enter URL Manually
            </button>

            {lastScan && (
              <div className="mt-4 p-3" style={{ background: '#f8fafc', borderRadius: '8px' }}>
                <h6 className="fw-bold">Last Scanned</h6>
                <p className="mb-1" style={{ wordBreak: 'break-all' }}>{lastScan.url}</p>
                <small className="text-muted">
                  {new Date(lastScan.scanned_at).toLocaleString()}
                </small>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Scanner;
