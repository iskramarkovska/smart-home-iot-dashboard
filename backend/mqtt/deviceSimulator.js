// =======================================
// 1. IMPORT MQTT LIBRARY
// =======================================

const mqtt = require('mqtt');

// =======================================
// 2 CONNECT TO MQTT BROKER
// =======================================

const client = mqtt.connect('mqtt://test.mosquitto.org');
// connect to the same MQTT broker the server uses


// =======================================
// 3. HANDLE CONNECTION EVENT
// =======================================

client.on('connect', () => {
    // fires ONCE when we successfully connect to the broker
  console.log('Device Simulator connected to MQTT broker');
  
  // SUBSCRIBE to control commands
  client.subscribe('home/+/control');
  
  // start generating fake device data
  simulateDevices();    // starts intervals that publish data
});

// =======================================
// 4. DEVICE STATE STORAGE
// =======================================

// variables store the CURRENT STATE of our simulated devices
// like the "memory" inside each smart device

let lightStates = {
    // object storing state for both lights
  'light-1': { state: 'off', brightness: 0 },
  'light-2': { state: 'off', brightness: 0 }
};

let thermostatState = {
    // single thermostat state
  currentTemp: 22,
  targetTemp: 22,
  mode: 'off'
};


// ================================================
// 5. HANDLE CONTROL COMMANDS (Incomming messages)
// ================================================

client.on('message', (topic, message) => {
  try {
    const command = JSON.parse(message.toString());
    console.log('Control command received:', topic, command);
    
    if (topic.includes('light')) {
      const lightId = topic.split('/')[1];
      if (command.state !== undefined) {
        lightStates[lightId].state = command.state;
        lightStates[lightId].brightness = command.state === 'on' ? (command.brightness || 100) : 0;
      }
      if (command.brightness !== undefined) {
        lightStates[lightId].brightness = command.brightness;
        lightStates[lightId].state = command.brightness > 0 ? 'on' : 'off';
      }
      
      const lightData = {
        deviceId: lightId,
        state: lightStates[lightId].state,
        brightness: lightStates[lightId].brightness,
        power: lightStates[lightId].state === 'on' ? (lightStates[lightId].brightness / 100 * 10) : 0,
        timestamp: new Date().toISOString()
      };
      client.publish(`home/${lightId}/status`, JSON.stringify(lightData));
      console.log('Immediately published:', lightData);
    }
    
    if (topic.includes('thermostat')) {
      if (command.targetTemp !== undefined) {
        thermostatState.targetTemp = command.targetTemp;
      }
      if (command.mode !== undefined) {
        thermostatState.mode = command.mode;
      }
      
      const thermostatData = {
        deviceId: 'thermostat-1',
        currentTemp: Math.round(thermostatState.currentTemp * 10) / 10,
        targetTemp: thermostatState.targetTemp,
        mode: thermostatState.mode,
        timestamp: new Date().toISOString()
      };
      client.publish('home/thermostat-1/status', JSON.stringify(thermostatData));
      console.log('Immediately published:', thermostatData);
    }
  } catch (error) {
    console.error('Error parsing control command:', error);
  }
});

// =======================================
// 6. DEVICE SIMULATION FUNCTION
// =======================================

function simulateDevices() {
    // starts intervals that continuously publish device data
    // each setInterval runs code repeatedly at a specified time interval


    // =======================================
    // SIMULATE LIGHT 1
    // =======================================

  setInterval(() => {
    // every 3000 ms
    const light1Data = {
      deviceId: 'light-1',
      state: lightStates['light-1'].state,
      brightness: lightStates['light-1'].brightness,
      power: lightStates['light-1'].state === 'on' ? (lightStates['light-1'].brightness / 100 * 10) : 0,
      // calculate power consumption in watts
      // if light is ON: (brighness / 100) * 10 watts
      // if light is OFF: 0 watts
      timestamp: new Date().toISOString()
      // current date/time in ISO format
    };
    
    // PUBLISH data to MQTT
    client.publish('home/light-1/status', JSON.stringify(light1Data));
  }, 3000);
  
    // =======================================
    // SIMULATE LIGHT 2
    // =======================================

  setInterval(() => {
    const light2Data = {
      deviceId: 'light-2',
      state: lightStates['light-2'].state,
      brightness: lightStates['light-2'].brightness,
      power: lightStates['light-2'].state === 'on' ? (lightStates['light-2'].brightness / 100 * 10) : 0,
      timestamp: new Date().toISOString()
    };
    
    client.publish('home/light-2/status', JSON.stringify(light2Data));
  }, 3000);
  
    // =======================================
    // SIMULATE THERMOSTAT
    // =======================================

  setInterval(() => {
    // run every 5000ms
    if (thermostatState.mode !== 'off') {
        // if thermostat is actively heating or cooling
      if (thermostatState.currentTemp < thermostatState.targetTemp) {
        // if current temp is LOWER than target -> HEATING MODE
        thermostatState.currentTemp += 0.1;
        // gradually increase temp by 0.1°C
      } else if (thermostatState.currentTemp > thermostatState.targetTemp) {
        // if current temp is HIGHER than target -> COOLING MODE
        thermostatState.currentTemp -= 0.1;
        // gradually decrease temp by 0.1°C
      }
    } else {
      // thermostat is OFF -> temperature drifts naturally
      thermostatState.currentTemp += (Math.random() - 0.5) * 0.2;
      // random drift:
      // - Math.random() gives 0.0 to 1.0
      // - subtract 0.5 to get -0.5 to 0.5
      // - multiply by 0.2 to get small changes: -0.1 to +0.1 
    }
    
    const thermostatData = {
      deviceId: 'thermostat-1',
      currentTemp: Math.round(thermostatState.currentTemp * 10) / 10,
      // round to 1 decimal place

      targetTemp: thermostatState.targetTemp,
      mode: thermostatState.mode,
      timestamp: new Date().toISOString()
    };
    
    client.publish('home/thermostat-1/status', JSON.stringify(thermostatData));
  }, 5000);
  
    // ========================================
    // SIMULATE TEMPERATURE SENSOR
    // ========================================

  setInterval(() => {
    // run every 8000 ms
    const sensorData = {
      deviceId: 'sensor-1',
      temperature: Math.round((20 + Math.random() * 5) * 10) / 10,
      // generate random temperature between 20 and 25
      // - Math.random() * 5 gives 0 to 5
      // - add 20 
      // - round to 1 decimal
      
      humidity: Math.round((40 + Math.random() * 20) * 10) / 10,
      // generate random humidity between 40% and 60%
      // same logic

      timestamp: new Date().toISOString()
    };
    
    client.publish('home/sensor-1/sensor', JSON.stringify(sensorData));
  }, 8000);
  
  console.log('Device simulation started');
}