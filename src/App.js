import React, { useState } from 'react';
import Plot from 'react-plotly.js';
import './App.css';

function App() {
  const [activeView, setActiveView] = useState('home');
  const [darkMode, setDarkMode] = useState(true); // Default to dark mode
  
  // State for CSV data
  const [graph1Data, setGraph1Data] = useState(null);
  const [graph2Data, setGraph2Data] = useState(null);
  const [csvError, setCsvError] = useState('');

  // Default sample data
  const defaultGraph1Data = {
    line1: { x: [1, 2, 3, 4, 5], y: [2, 3, 4, 5, 6], z: [3, 4, 5, 6, 7] },
    line2: { x: [1, 2, 3, 4, 5], y: [1, 2, 3, 4, 5], z: [4, 5, 6, 7, 8] },
    line3: { x: [1, 2, 3, 4, 5], y: [3, 4, 5, 6, 7], z: [2, 3, 4, 5, 6] }
  };

  const defaultGraph2Data = {
    line1: { x: [1, 2, 3, 4, 5], y: [4, 5, 6, 7, 8], z: [5, 6, 7, 8, 9] },
    line2: { x: [1, 2, 3, 4, 5], y: [2, 3, 4, 5, 6], z: [6, 7, 8, 9, 10] },
    line3: { x: [1, 2, 3, 4, 5], y: [5, 6, 7, 8, 9], z: [4, 5, 6, 7, 8] }
  };

  const handleCSVUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      try {
        const { graph1, graph2 } = parseCSV(text);
        
        if (graph1 && graph2) {
          setGraph1Data(graph1);
          setGraph2Data(graph2);
          setCsvError('');
        } else {
          setCsvError('Error parsing CSV data');
        }
      } catch (error) {
        setCsvError('Error parsing CSV: ' + error.message);
      }
    };
    reader.readAsText(file);
  };

  const parseCSV = (csvText) => {
    const lines = csvText.trim().split('\n');
    
    // Initialize data structures
    const graph1Data = {
      line1: { x: [], y: [], z: [] },
      line2: { x: [], y: [], z: [] },
      line3: { x: [], y: [], z: [] }
    };

    const graph2Data = {
      line1: { x: [], y: [], z: [] },
      line2: { x: [], y: [], z: [] },
      line3: { x: [], y: [], z: [] }
    };

    // Parse data rows
    for (let i = 0; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => parseFloat(v.trim()));
      
      if (values.length >= 12) {
        // Graph 1: columns 0-5 for 3 lines (each line needs x, y, z)
        // Line 1: columns 0, 1, 2
        graph1Data.line1.x.push(values[0]);
        graph1Data.line1.y.push(values[3]);
        graph1Data.line1.z.push(values[6]);
        
        // Line 2: columns 3, 4, 5
        graph1Data.line2.x.push(values[1]);
        graph1Data.line2.y.push(values[4]);
        graph1Data.line2.z.push(values[7]);
        
        // Line 3: we'll create synthetic data for now or use additional columns
        // If we have exactly 12 columns, we'll use them for 4 lines of 3 coords each
        // Let's assume columns 6-8 for line 3 of graph 1
        graph1Data.line3.x.push(values[2]);
        graph1Data.line3.y.push(values[5]);
        graph1Data.line3.z.push(values[8]);

        graph2Data.line1.x.push(values[0]);
        graph2Data.line1.y.push(values[3]);
        graph2Data.line1.z.push(values[9]);
        graph2Data.line2.x.push(values[1]);
        graph2Data.line2.y.push(values[4]);
        graph2Data.line2.z.push(values[10]);
        graph2Data.line3.x.push(values[2]);
        graph2Data.line3.y.push(values[5]);
        graph2Data.line3.z.push(values[11]);
      }
    }

    // Fill in remaining lines with synthetic data if needed
    if (graph2Data.line1.x.length === 0) {
      // Create synthetic data for graph 2
      const length = graph1Data.line1.x.length;
      for (let i = 0; i < length; i++) {
        graph2Data.line1.x.push(i + 1);
        graph2Data.line1.y.push(i + 2);
        graph2Data.line1.z.push(i + 3);
        graph2Data.line2.x.push(i + 1);
        graph2Data.line2.y.push(i + 3);
        graph2Data.line2.z.push(i + 4);
        graph2Data.line3.x.push(i + 1);
        graph2Data.line3.y.push(i + 4);
        graph2Data.line3.z.push(i + 2);
      }
    }

    return { graph1: graph1Data, graph2: graph2Data };
  };

  const downloadSampleCSV = () => {
    const sampleCSV = `1,2,3,1,1,4,1,3,2,1,4,5
2,3,4,2,2,5,2,4,3,2,5,6
3,4,5,3,3,6,3,5,4,3,6,7
4,5,6,4,4,7,4,6,5,4,7,8
5,6,7,5,5,8,5,7,6,5,8,9`;

    const blob = new Blob([sampleCSV], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const currentGraph1Data = graph1Data || defaultGraph1Data;
  const currentGraph2Data = graph2Data || defaultGraph2Data;
  const currentGraph3Data = graph1Data || defaultGraph1Data;
  const currentGraph4Data = graph2Data || defaultGraph2Data;

  const commonLayout = {
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    font: {
      family: 'Inter, sans-serif',
      color: darkMode ? '#fafafa' : '#0a0a0a',
      size: 11
    },
    margin: { l: 0, r: 0, t: 30, b: 0 }
  };

  return (
    <div className={`App ${darkMode ? 'dark-mode' : ''}`}>
      <div className="sidebar">
        <div className="logo">
          <h2>Dashboard</h2>
        </div>
        <nav className="nav-menu">
          <button 
            className={`nav-item ${activeView === 'home' ? 'active' : ''}`}
            onClick={() => setActiveView('home')}
          >
            <span className="nav-icon">🏠</span>
            <span>Home</span>
          </button>
          <button 
            className={`nav-item ${activeView === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveView('settings')}
          >
            <span className="nav-icon">⚙️</span>
            <span>Settings</span>
          </button>
        </nav>
      </div>

      <div className="main-content">
        {activeView === 'home' && (
          <div className="dashboard">
            <header className="dashboard-header">
              <h1>3D Analytics Dashboard</h1>
              <p>Upload CSV file with 12 columns of data</p>
            </header>

            <div className="csv-upload-section">
              <div className="csv-upload-card">
                <h3>📊 Upload CSV File</h3>
                <p className="csv-info">
                  Format: CSV with 12 columns. First 9 columns for Graph 1 (3 lines × 3 coords), last 3 columns for Graph 2 line 1.
                </p>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleCSVUpload}
                  className="csv-input"
                />
                <button onClick={downloadSampleCSV} className="btn-sample">
                  Download Sample CSV
                </button>
              </div>
            </div>

            {csvError && <div className="error-message">{csvError}</div>}

            <div className="charts-grid">
              <div className="chart-card">
                <h3>Graph 1 - 3D Line Chart</h3>
                <Plot
                  data={[
                    {
                      x: currentGraph1Data.line1.x,
                      y: currentGraph1Data.line1.y,
                      z: currentGraph1Data.line1.z,
                      type: 'scatter3d',
                      mode: 'lines+markers',
                      marker: { size: 6, color: '#ef4444' },
                      line: { color: '#ef4444', width: 4 },
                      name: 'Line 1'
                    },
                    {
                      x: currentGraph1Data.line2.x,
                      y: currentGraph1Data.line2.y,
                      z: currentGraph1Data.line2.z,
                      type: 'scatter3d',
                      mode: 'lines+markers',
                      marker: { size: 6, color: '#10b981' },
                      line: { color: '#10b981', width: 4 },
                      name: 'Line 2'
                    },
                    {
                      x: currentGraph1Data.line3.x,
                      y: currentGraph1Data.line3.y,
                      z: currentGraph1Data.line3.z,
                      type: 'scatter3d',
                      mode: 'lines+markers',
                      marker: { size: 6, color: '#3b82f6' },
                      line: { color: '#3b82f6', width: 4 },
                      name: 'Line 3'
                    }
                  ]}
                  layout={{
                    ...commonLayout,
                    scene: {
                      xaxis: { title: 'X Axis' },
                      yaxis: { title: 'Y Axis' },
                      zaxis: { title: 'Z Axis' },
                      bgcolor: 'transparent',
                      camera: { eye: { x: 1.5, y: 1.5, z: 1.5 } }
                    },
                    height: 400,
                    showlegend: true
                  }}
                  config={{ displayModeBar: false }}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>

              <div className="chart-card">
                <h3>Graph 2 - 3D Line Chart</h3>
                <Plot
                  data={[
                    {
                      x: currentGraph2Data.line1.x,
                      y: currentGraph2Data.line1.y,
                      z: currentGraph2Data.line1.z,
                      type: 'scatter3d',
                      mode: 'lines+markers',
                      marker: { size: 6, color: '#f59e0b' },
                      line: { color: '#f59e0b', width: 4 },
                      name: 'Line 1'
                    },
                    {
                      x: currentGraph2Data.line2.x,
                      y: currentGraph2Data.line2.y,
                      z: currentGraph2Data.line2.z,
                      type: 'scatter3d',
                      mode: 'lines+markers',
                      marker: { size: 6, color: '#8b5cf6' },
                      line: { color: '#8b5cf6', width: 4 },
                      name: 'Line 2'
                    },
                    {
                      x: currentGraph2Data.line3.x,
                      y: currentGraph2Data.line3.y,
                      z: currentGraph2Data.line3.z,
                      type: 'scatter3d',
                      mode: 'lines+markers',
                      marker: { size: 6, color: '#ec4899' },
                      line: { color: '#ec4899', width: 4 },
                      name: 'Line 3'
                    }
                  ]}
                  layout={{
                    ...commonLayout,
                    scene: {
                      xaxis: { title: 'X Axis' },
                      yaxis: { title: 'Y Axis' },
                      zaxis: { title: 'Z Axis' },
                      bgcolor: 'transparent',
                      camera: { eye: { x: 1.5, y: 1.5, z: 1.5 } }
                    },
                    height: 400,
                    showlegend: true
                  }}
                  config={{ displayModeBar: false }}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>

              <div className="chart-card">
                <h3>Graph 3 - 3D Plane Chart</h3>
                <Plot
                  data={[
                    {
                      type: 'surface',
                      x: currentGraph3Data.line1.x,
                      y: currentGraph3Data.line1.y,
                      z: currentGraph3Data.line1.z.map((zVal, i) =>
                        currentGraph3Data.line2.z.map((_, j) =>
                          (zVal + currentGraph3Data.line2.z[i] + currentGraph3Data.line3.z[i]) / 3
                        )
                      ),
                      colorscale: 'Viridis',
                      showscale: false,
                      opacity: 0.7,
                      name: 'Plane'
                    }
                  ]}
                  layout={{
                    ...commonLayout,
                    scene: {
                      xaxis: { title: 'X Axis' },
                      yaxis: { title: 'Y Axis' },
                      zaxis: { title: 'Z Axis' },
                      bgcolor: 'transparent',
                      camera: { eye: { x: 1.5, y: 1.5, z: 1.5 } }
                    },
                    height: 400
                  }}
                  config={{ displayModeBar: false }}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>

              <div className="chart-card">
                <h3>Graph 4 - 3D Plane Chart</h3>
                <Plot
                  data={[
                    {
                      type: 'surface',
                      x: currentGraph4Data.line1.x,
                      y: currentGraph4Data.line1.y,
                      z: currentGraph4Data.line1.z.map((zVal, i) =>
                        currentGraph4Data.line2.z.map((_, j) =>
                          (zVal + currentGraph4Data.line2.z[i] + currentGraph4Data.line3.z[i]) / 3
                        )
                      ),
                      colorscale: 'Cividis',
                      showscale: false,
                      opacity: 0.7,
                      name: 'Plane'
                    }
                  ]}
                  layout={{
                    ...commonLayout,
                    scene: {
                      xaxis: { title: 'X Axis' },
                      yaxis: { title: 'Y Axis' },
                      zaxis: { title: 'Z Axis' },
                      bgcolor: 'transparent',
                      camera: { eye: { x: 1.5, y: 1.5, z: 1.5 } }
                    },
                    height: 400
                  }}
                  config={{ displayModeBar: false }}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>

              <div className="chart-card">
                <h3>Graph 5 - Sine Plane</h3>
                <Plot
                  data={[
                    {
                      type: 'surface',
                      x: Array.from({ length: 50 }, (_, i) => i / 10), // X values from 0 to 5
                      y: Array.from({ length: 50 }, (_, i) => i / 10), // Y values from 0 to 5
                      z: Array.from({ length: 50 }, (_, i) =>
                        Array.from({ length: 50 }, (_, j) => Math.sin(i / 10) * Math.cos(j / 10))
                      ), // Z values as sine plane
                      colorscale: 'Blues',
                      showscale: false,
                      opacity: 0.8,
                      name: 'Sine Plane'
                    }
                  ]}
                  layout={{
                    ...commonLayout,
                    scene: {
                      xaxis: { title: 'X Axis' },
                      yaxis: { title: 'Y Axis' },
                      zaxis: { title: 'Z Axis' },
                      bgcolor: 'transparent',
                      camera: { eye: { x: 1.5, y: 1.5, z: 1.5 } }
                    },
                    height: 400
                  }}
                  config={{ displayModeBar: false }}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            </div>
          </div>
        )}

        {activeView === 'settings' && (
          <div className="settings">
            <header className="dashboard-header">
              <h1>Settings</h1>
              <p>Manage your application preferences</p>
            </header>

            <div className="settings-content">
              <div className="settings-section">
                <h3>General Settings</h3>
                <div className="setting-item">
                  <label>Theme</label>
                  <div className="toggle-switch-container">
                    <span className={`toggle-label ${!darkMode ? 'active' : ''}`}>Light</span>
                    <button 
                      className={`toggle-switch ${darkMode ? 'dark' : 'light'}`}
                      onClick={() => setDarkMode(!darkMode)}
                      aria-label="Toggle theme"
                    >
                      <span className="toggle-slider"></span>
                    </button>
                    <span className={`toggle-label ${darkMode ? 'active' : ''}`}>Dark</span>
                  </div>
                </div>
                <div className="setting-item">
                  <label>Language</label>
                  <select>
                    <option>English</option>
                    <option>Spanish</option>
                    <option>French</option>
                  </select>
                </div>
              </div>

              <div className="settings-section">
                <h3>Notifications</h3>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" defaultChecked />
                    Email notifications
                  </label>
                </div>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" defaultChecked />
                    Push notifications
                  </label>
                </div>
              </div>

              <div className="settings-section">
                <h3>Data & Privacy</h3>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" />
                    Share analytics data
                  </label>
                </div>
                <div className="setting-item">
                  <button className="btn-primary">Save Settings</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
