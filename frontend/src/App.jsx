/**
 * App.jsx — Root component.
 * Orchestrates state between ImageUpload and ResultDisplay.
 */
import React, { useState, useEffect } from 'react';
import ImageUpload from './components/ImageUpload';
import ResultDisplay from './components/ResultDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import { predictImage, checkHealth } from './api';
import './App.css';

const CIFAR_CLASSES = [
  'airplane','automobile','bird','cat','deer',
  'dog','frog','horse','ship','truck'
];

export default function App() {
  const [preview,    setPreview]    = useState(null);   // data-URL for display
  const [result,     setResult]     = useState(null);   // { class, confidence, confidence_pct }
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);
  const [backendOk,  setBackendOk]  = useState(null);  // null=checking, true, false
  const [uploadProgress, setUploadProgress] = useState(0);

  /* ── Health-check on mount ── */
  useEffect(() => {
    checkHealth()
      .then(() => setBackendOk(true))
      .catch(() => setBackendOk(false));
  }, []);

  /* ── Called by ImageUpload when user picks a file ── */
  const handleFileSelect = async (file) => {
    setResult(null);
    setError(null);
    setUploadProgress(0);

    // Generate preview data-URL
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);

    setLoading(true);
    try {
      const data = await predictImage(file, (progressEvent) => {
        const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(pct);
      });
      setResult(data);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        'Something went wrong. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPreview(null);
    setResult(null);
    setError(null);
    setUploadProgress(0);
  };

  return (
    <div className="app-shell">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="logo-group">
          <span className="logo-icon">⬡</span>
          <span className="logo-text">NeuralLens</span>
        </div>
        <div className={`status-pill ${backendOk === null ? 'checking' : backendOk ? 'ok' : 'err'}`}>
          <span className="status-dot" />
          {backendOk === null ? 'Connecting…' : backendOk ? 'Model Ready' : 'Backend Offline'}
        </div>
      </header>

      {/* ── Hero copy ── */}
      <section className="hero">
        <h1 className="hero-title">
          What does the<br />
          <em>neural network</em> see?
        </h1>
        <p className="hero-sub">
          Upload any image — our ANN will classify it into one of&nbsp;
          <strong>{CIFAR_CLASSES.length}</strong> CIFAR-10 categories.
        </p>
        <div className="class-chips">
          {CIFAR_CLASSES.map(c => (
            <span
              key={c}
              className={`chip ${result?.class === c ? 'chip-active' : ''}`}
            >
              {c}
            </span>
          ))}
        </div>
      </section>

      {/* ── Main card ── */}
      <main className="main-card">
        <ImageUpload
          preview={preview}
          onFileSelect={handleFileSelect}
          loading={loading}
          onReset={handleReset}
        />

        {loading && (
          <LoadingSpinner uploadProgress={uploadProgress} />
        )}

        <ResultDisplay
          result={result}
          loading={loading}
          error={error}
        />
      </main>

      <footer className="app-footer">
        ANN trained on CIFAR-10 · Django + React · Built for learning
      </footer>
    </div>
  );
}
