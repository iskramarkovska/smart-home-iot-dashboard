import './App.css'
import './Dashboard.css'
import { useSocket } from './hooks/useSocket'
import { useRef, useEffect } from 'react'
import _ from 'lodash'

function App() {
  const { socket, devices } = useSocket();
  
  const sliderRefs = useRef({});
  const isUserInteracting = useRef({});

  const debouncedBrightnessChange = useRef(
    _.debounce(async (deviceId, brightness) => {
      const state = brightness > 0 ? 'on' : 'off';
      
      try {
        await fetch(`http://localhost:3000/api/devices/${deviceId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state, brightness: parseInt(brightness) })
        });
      } catch (error) {
        console.error('Error changing brightness:', error);
      }
    }, 300)
  ).current;

  useEffect(() => {
    devices.forEach(device => {
      if (device.type === 'light' && sliderRefs.current[device.id]) {
        if (!isUserInteracting.current[device.id]) {
          sliderRefs.current[device.id].value = device.brightness || 0;
        }
      }
    });
  }, [devices]);

  const handleLightToggle = async (deviceId, currentState) => {
    const newState = currentState === 'on' ? 'off' : 'on';
    const brightness = newState === 'on' ? 100 : 0;
    
    if (sliderRefs.current[deviceId]) {
      sliderRefs.current[deviceId].value = brightness;
    }
    
    const displayElement = document.getElementById(`brightness-display-${deviceId}`);
    if (displayElement) {
      displayElement.textContent = `${brightness}%`;
    }
    
    try {
      const response = await fetch(`http://localhost:3000/api/devices/${deviceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: newState, brightness })
      });
      console.log('Light toggled:', await response.json());
    } catch (error) {
      console.error('Error toggling light:', error);
    }
  };

  const handleBrightnessInput = (deviceId, value) => {
  requestAnimationFrame(() => {
    const displayElement = document.getElementById(`brightness-display-${deviceId}`);
    if (displayElement) {
      displayElement.textContent = `${value}%`;
    }
  });
  
  debouncedBrightnessChange(deviceId, value);
};

  const handleMouseDown = (deviceId) => {
    isUserInteracting.current[deviceId] = true;
  };

  const handleMouseUp = (deviceId) => {
    setTimeout(() => {
      isUserInteracting.current[deviceId] = false;
    }, 500);
  };

  const handleThermostatChange = async (deviceId, field, value) => {
    try {
      await fetch(`http://localhost:3000/api/devices/${deviceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value })
      });
    } catch (error) {
      console.error('Error updating thermostat:', error);
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>🏠 Smart Home Dashboard</h1>
        <h2>Real-time IoT Control System</h2>
        <div className="connection-status">
          {socket ? '🟢 Connected' : '🔴 Disconnected'} | {devices.length} Devices
        </div>
      </div>
      
      <div className="devices-grid">
        {devices.map((device) => (
          <div key={device.id} className="device-card">
            <div className="device-header">
              <h3 className="device-name">{device.name}</h3>
              <span className={`device-type-badge device-type-${device.type}`}>
                {device.type}
              </span>
            </div>
            
            {/* LIGHT CONTROLS */}
            {device.type === 'light' && (
              <div className="light-controls">
                <div className="device-info">
                  <p><strong>Status:</strong> {device.state.toUpperCase()}</p>
                  <p><strong>Power Consumption:</strong> {device.power?.toFixed(1) || 0}W</p>
                  <p className="last-update"><strong>Last Update:</strong> {formatTimestamp(device.timestamp)}</p>
                </div>
                
                <button 
                  onClick={() => handleLightToggle(device.id, device.state)}
                  className={`toggle-button ${device.state === 'on' ? 'toggle-button-on' : 'toggle-button-off'}`}
                >
                  {device.state === 'on' ? '💡 Turn OFF' : '💡 Turn ON'}
                </button>
                
                <div className="brightness-control">
                  <label className="brightness-label">
                    ☀️ Brightness Control
                  </label>
                  <input 
                    ref={el => sliderRefs.current[device.id] = el}
                    type="range" 
                    min="0" 
                    max="100" 
                    defaultValue={device.brightness || 0}
                    onMouseDown={() => handleMouseDown(device.id)}
                    onTouchStart={() => handleMouseDown(device.id)}
                    onInput={(e) => handleBrightnessInput(device.id, e.target.value)}
                    onMouseUp={() => handleMouseUp(device.id)}
                    onTouchEnd={() => handleMouseUp(device.id)}
                    className="brightness-slider"
                  />
                  <span id={`brightness-display-${device.id}`} className="brightness-value">{device.brightness || 0}%</span>
                </div>
              </div>
            )}
            
            {/* THERMOSTAT CONTROLS */}
            {device.type === 'thermostat' && (
              <div className="thermostat-controls">
                <div className="device-info">
                  <p><strong>🌡️ Current Temperature:</strong> {device.currentTemp?.toFixed(1)}°C</p>
                  <p><strong>🎯 Target Temperature:</strong> {device.targetTemp}°C</p>
                  <p><strong>⚙️ Mode:</strong> {device.mode?.toUpperCase()}</p>
                  <p className="last-update"><strong>Last Update:</strong> {formatTimestamp(device.timestamp)}</p>
                </div>
                
                <div className="thermostat-temp-control">
                  <label className="brightness-label">Set Target Temperature</label>
                  <div className="temp-buttons">
                    <button 
                      onClick={() => handleThermostatChange(device.id, 'targetTemp', device.targetTemp - 1)}
                      className="temp-button"
                    >
                      ➖
                    </button>
                    <span className="temp-display">{device.targetTemp}°C</span>
                    <button 
                      onClick={() => handleThermostatChange(device.id, 'targetTemp', device.targetTemp + 1)}
                      className="temp-button"
                    >
                      ➕
                    </button>
                  </div>
                </div>
                
                <div className="thermostat-mode-control">
                  <label className="brightness-label">Mode</label>
                  <div className="mode-buttons">
                    {['off', 'heat', 'cool', 'auto'].map(mode => (
                      <button
                        key={mode}
                        onClick={() => handleThermostatChange(device.id, 'mode', mode)}
                        className={`mode-button ${device.mode === mode ? 'active' : ''}`}
                      >
                        {mode.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {/* SENSOR DISPLAY */}
            {device.type === 'sensor' && (
              <div className="sensor-display">
                <div className="sensor-reading">
                  <div className="sensor-icon">🌡️</div>
                  <div className="sensor-data">
                    <div className="sensor-value">{device.temperature?.toFixed(1)}°C</div>
                    <div className="sensor-label">Temperature</div>
                  </div>
                </div>
                <div className="sensor-reading">
                  <div className="sensor-icon">💧</div>
                  <div className="sensor-data">
                    <div className="sensor-value">{device.humidity?.toFixed(1)}%</div>
                    <div className="sensor-label">Humidity</div>
                  </div>
                </div>
                <p className="last-update"><strong>Last Update:</strong> {formatTimestamp(device.timestamp)}</p>
              </div>
            )}
            
            <div className="raw-data-toggle">
              <details>
                <summary>📊 View Raw Data</summary>
                <pre>{JSON.stringify(device, null, 2)}</pre>
              </details>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App