import React, { useState } from 'react';
import Plot from 'react-plotly.js';
import './App.css';

function App() {
  const [activeView, setActiveView] = useState('home');
  const [darkMode, setDarkMode] = useState(false);

  // 3D Chart 1: Sales Performance (Revenue, Profit, Month)
  const generate3DScatterData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const x = months;
    const y = [4000, 3000, 2000, 2780, 1890, 2390]; // Revenue
    const z = [2400, 1398, 9800, 3908, 4800, 3800]; // Profit
    return { x, y, z };
  };

  // 3D Chart 2: Traffic Analytics (Day, Time, Visitors)
  const generate3DSurfaceData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const time = ['Morning', 'Afternoon', 'Evening'];
    const visitors = [
      [400, 500, 450],
      [300, 350, 320],
      [200, 280, 250],
      [278, 320, 290],
      [189, 250, 220],
      [239, 300, 280],
      [349, 420, 380]
    ];
    return { days, time, visitors };
  };

  // 3D Chart 3: Device Performance (Device, Metric, Value)
  const generate3DBarData = () => {
    const categories = ['Desktop', 'Mobile', 'Tablet'];
    const metrics = ['Users', 'Sessions', 'Revenue'];
    const values = [
      [400, 350, 300],
      [300, 280, 250],
      [200, 180, 160]
    ];
    return { categories, metrics, values };
  };

  // 3D Chart 4: Quarterly Performance (Quarter, Metric, Growth)
  const generate3DLineData = () => {
    const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
    const metrics = ['Revenue', 'Expenses', 'Growth'];
    const data = [
      [4500, 2800, 1.2],
      [5200, 3100, 1.4],
      [4800, 3000, 1.3],
      [6000, 3500, 1.5]
    ];
    return { quarters, metrics, data };
  };

  const scatterData = generate3DScatterData();
  const surfaceData = generate3DSurfaceData();
  const barData = generate3DBarData();
  const lineData = generate3DLineData();

  const commonLayout = {
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    font: {
      family: 'Inter, sans-serif',
      color: darkMode ? '#fafafa' : '#0a0a0a',
      size: 11
    },
    margin: { l: 0, r: 0, t: 20, b: 0 }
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
              <p>Welcome back! Here's your data overview in 3D.</p>
            </header>

            <div className="charts-grid">
              <div className="chart-card">
                <h3>Sales Performance (3D Scatter)</h3>
                <Plot
                  data={[
                    {
                      x: scatterData.x,
                      y: scatterData.y,
                      z: scatterData.z,
                      mode: 'markers',
                      type: 'scatter3d',
                      marker: {
                        size: 8,
                        color: scatterData.z,
                        colorscale: 'Viridis',
                        line: {
                          color: darkMode ? '#ffffff' : '#000000',
                          width: 2
                        }
                      },
                      name: 'Sales Data'
                    }
                  ]}
                  layout={{
                    ...commonLayout,
                    scene: {
                      xaxis: { title: 'Month' },
                      yaxis: { title: 'Revenue' },
                      zaxis: { title: 'Profit' },
                      bgcolor: 'transparent',
                      camera: { eye: { x: 1.5, y: 1.5, z: 1.5 } }
                    },
                    height: 350
                  }}
                  config={{ displayModeBar: false }}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>

              <div className="chart-card">
                <h3>Traffic Analytics (3D Surface)</h3>
                <Plot
                  data={[
                    {
                      z: surfaceData.visitors,
                      x: surfaceData.days,
                      y: surfaceData.time,
                      type: 'surface',
                      colorscale: 'Hot',
                      showscale: true,
                      name: 'Visitors'
                    }
                  ]}
                  layout={{
                    ...commonLayout,
                    scene: {
                      xaxis: { title: 'Day' },
                      yaxis: { title: 'Time' },
                      zaxis: { title: 'Visitors' },
                      bgcolor: 'transparent',
                      camera: { eye: { x: 1.8, y: 1.8, z: 1.2 } }
                    },
                    height: 350
                  }}
                  config={{ displayModeBar: false }}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>

              <div className="chart-card">
                <h3>Device Performance (3D Bar)</h3>
                <Plot
                  data={[
                    {
                      x: barData.categories,
                      y: barData.metrics,
                      z: barData.values,
                      type: 'bar',
                      mode: 'markers',
                      marker: {
                        color: barData.values,
                        colorscale: 'Plasma',
                        size: 20,
                        showscale: true
                      },
                      name: 'Performance'
                    }
                  ]}
                  layout={{
                    ...commonLayout,
                    scene: {
                      xaxis: { title: 'Device' },
                      yaxis: { title: 'Metric' },
                      zaxis: { title: 'Value' },
                      bgcolor: 'transparent',
                      camera: { eye: { x: 1.5, y: 1.5, z: 1.2 } }
                    },
                    height: 350
                  }}
                  config={{ displayModeBar: false }}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>

              <div className="chart-card">
                <h3>Quarterly Performance (3D Line)</h3>
                <Plot
                  data={[
                    {
                      x: lineData.quarters,
                      y: lineData.metrics,
                      z: lineData.data,
                      type: 'scatter3d',
                      mode: 'lines+markers',
                      marker: {
                        size: 8,
                        color: lineData.data.flat(),
                        colorscale: 'Blues',
                        line: {
                          color: darkMode ? '#ffffff' : '#000000',
                          width: 2
                        }
                      },
                      line: {
                        color: darkMode ? '#60a5fa' : '#2563eb',
                        width: 4
                      },
                      name: 'Performance'
                    }
                  ]}
                  layout={{
                    ...commonLayout,
                    scene: {
                      xaxis: { title: 'Quarter' },
                      yaxis: { title: 'Metric' },
                      zaxis: { title: 'Growth Rate' },
                      bgcolor: 'transparent',
                      camera: { eye: { x: 1.6, y: 1.6, z: 1.4 } }
                    },
                    height: 350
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
