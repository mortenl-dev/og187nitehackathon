import React, { useState } from 'react';
import Plot from 'react-plotly.js';
import Delaunator from 'delaunator';
import './App.css';

function App() {
  const [activeView, setActiveView] = useState('home');
  const [darkMode, setDarkMode] = useState(true);
  const [graph1Data, setGraph1Data] = useState(null);
  const [graph2Data, setGraph2Data] = useState(null);
  const [csvError, setCsvError] = useState('');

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

  // CSV Upload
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

  // CSV Parser
  const parseCSV = (csvText) => {
    const lines = csvText.trim().split('\n');
    const graph1Data = { line1: { x: [], y: [], z: [] }, line2: { x: [], y: [], z: [] }, line3: { x: [], y: [], z: [] } };
    const graph2Data = { line1: { x: [], y: [], z: [] }, line2: { x: [], y: [], z: [] }, line3: { x: [], y: [], z: [] } };

    for (let i = 0; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => parseFloat(v.trim()));
      if (values.length >= 12) {
        graph1Data.line1.x.push(values[0]);
        graph1Data.line1.y.push(values[3]);
        graph1Data.line1.z.push(values[6]);
        graph1Data.line2.x.push(values[1]);
        graph1Data.line2.y.push(values[4]);
        graph1Data.line2.z.push(values[7]);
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

  const commonLayout = {
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    font: { family: 'Inter, sans-serif', color: darkMode ? '#fafafa' : '#0a0a0a', size: 11 },
    margin: { l: 0, r: 0, t: 30, b: 0 }
  };

  // Combine all points from 3 lines
  const mergePoints = (data) => ({
    x: [...data.line1.x, ...data.line2.x, ...data.line3.x],
    y: [...data.line1.y, ...data.line2.y, ...data.line3.y],
    z: [...data.line1.z, ...data.line2.z, ...data.line3.z]
  });

  const mesh1 = mergePoints(currentGraph1Data);
  const mesh2 = mergePoints(currentGraph2Data);

  // Compute Delaunay triangulation on x-y plane
  const createMeshTrace = (mesh, color, name) => {
    const points = mesh.x.map((_, i) => [mesh.x[i], mesh.y[i]]);
    const delaunay = Delaunator.from(points);
    const triangles = delaunay.triangles;

    const i = [], j = [], k = [];
    for (let t = 0; t < triangles.length; t += 3) {
      i.push(triangles[t]);
      j.push(triangles[t + 1]);
      k.push(triangles[t + 2]);
    }

    return {
      x: mesh.x,
      y: mesh.y,
      z: mesh.z,
      i,
      j,
      k,
      type: 'mesh3d',
      opacity: 0.6,
      color,
      name
    };
  };

  const createTrace = (line, color, name) => ({
    x: line.x,
    y: line.y,
    z: line.z,
    type: 'scatter3d',
    mode: 'lines+markers',
    marker: { size: 6, color },
    line: { color, width: 4 },
    name
  });

  const createLayout = (commonLayout) => ({
    ...commonLayout,
    scene: {
      xaxis: { title: 'X Axis' },
      yaxis: { title: 'Y Axis' },
      zaxis: { title: 'Z Axis' },
      bgcolor: 'transparent',
      camera: { eye: { x: 1.5, y: 1.5, z: 1.5 } }
    },
    height: 300,
    showlegend: true
  });

  return (
    <div className={`App ${darkMode ? 'dark-mode' : ''}`}>
      <div className="sidebar">
        <div className="logo">
          <h2>SpoxePlot</h2>
        </div>
        <nav className="nav-menu">
          <button className={`nav-item ${activeView === 'home' ? 'active' : ''}`} onClick={() => setActiveView('home')}>
            <span className="nav-icon">🏠</span>
            <span>Home</span>
          </button>
          <button className={`nav-item ${activeView === 'settings' ? 'active' : ''}`} onClick={() => setActiveView('settings')}>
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
              <p>Upload your CSV files here</p>
            </header>

            <div className="csv-upload-section">
              <div className="csv-upload-card">
                <h3>📊 Upload CSV File</h3>
                <input type="file" accept=".csv" onChange={handleCSVUpload} className="csv-input" />
                <button onClick={downloadSampleCSV} className="btn-sample">Download Sample CSV</button>
              </div>
            </div>
            {csvError && <div className="error-message">{csvError}</div>}

            {/* Line Graphs */}
            <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="chart-card">
                <h3>Graph 1 - 3D Lines</h3>
                <Plot
                  data={[
                    createTrace(currentGraph1Data.line1, '#ef4444', 'Line 1'),
                    createTrace(currentGraph1Data.line2, '#10b981', 'Line 2'),
                    createTrace(currentGraph1Data.line3, '#3b82f6', 'Line 3')
                  ]}
                  layout={createLayout(commonLayout)}
                  config={{ displayModeBar: false }}
                />
              </div>

              <div className="chart-card">
                <h3>Graph 2 - 3D Lines</h3>
                <Plot
                  data={[
                    createTrace(currentGraph2Data.line1, '#f59e0b', 'Line 1'),
                    createTrace(currentGraph2Data.line2, '#8b5cf6', 'Line 2'),
                    createTrace(currentGraph2Data.line3, '#ec4899', 'Line 3')
                  ]}
                  layout={createLayout(commonLayout)}
                  config={{ displayModeBar: false }}
                />
              </div>
            </div>

            {/* Mesh Graphs */}
            <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '30px' }}>
              <div className="chart-card">
                <h3>Graph 1 - 3D Mesh Surface</h3>
                <Plot
                  data={[createMeshTrace(mesh1, '#3b82f6', 'Graph 1 Mesh')]}
                  layout={createLayout(commonLayout)}
                  config={{ displayModeBar: false }}
                />
              </div>

              <div className="chart-card">
                <h3>Graph 2 - 3D Mesh Surface</h3>
                <Plot
                  data={[createMeshTrace(mesh2, '#8b5cf6', 'Graph 2 Mesh')]}
                  layout={createLayout(commonLayout)}
                  config={{ displayModeBar: false }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
