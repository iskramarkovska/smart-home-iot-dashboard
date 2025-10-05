// =======================================
// 1. IMPORT DEPENDENCIES
// =======================================

const express = require('express');         // web framework for Node.js; handles HTTP requests (GET, POST, PUT, DELETE)
const http = require('http');               // Node's built-in module to create HTTP servers
const socketIo = require('socket.io');      // real-time bidirectional communication library between frontend and server
const cors = require('cors');               // allows cross-origin resource sharing => the communication between the frontend and the backend
const mqtt = require('mqtt');               // the protocol IoT devices use to communicate


// =======================================
// 2. CREATE EXPRESS APP AND HTTP SERVER
// =======================================

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    // creates a Socket.io instance attached to the HTTP server
  cors: {
    origin: "http://localhost:5173",
    // allow connectuons ONLY from this origin
    methods: ["GET", "POST"]
    // only allow these methods
  }
});


// =======================================
// 3. MIDDLEWARE SETUP
// =======================================

app.use(cors());                // applies CORS middleware to ALL routes in Express app
app.use(express.json());        // middleware that parses incoming JSON data


// =======================================
// 4. IN-MEMORY DATABASE (Mock data)
// =======================================
let devices = [
  { id: 'light-1', name: 'Living Room Light', type: 'light', state: 'off', brightness: 0, power: 0 },
  { id: 'light-2', name: 'Bedroom Light', type: 'light', state: 'off', brightness: 0, power: 0 },
  { id: 'thermostat-1', name: 'Main Thermostat', type: 'thermostat', currentTemp: 22, targetTemp: 22, mode: 'off' },
  { id: 'sensor-1', name: 'Living Room Sensor', type: 'sensor', temperature: 22, humidity: 45 }
];


// =======================================
//  5. MQTT CLIENT SETUP
// =======================================

const mqttClient = mqtt.connect('mqtt://test.mosquitto.org');
// connect to a public MQTT broker (test server)
// mqttClient is now the connection to the MQTT broker

mqttClient.on('connect', () => {    // runs ONCE when successfully connected to the broker
  console.log('Connected to MQTT broker');
  // subscribe to all device topics
  mqttClient.subscribe('home/+/status');
  mqttClient.subscribe('home/+/control');
  mqttClient.subscribe('home/+/sensor');
});

mqttClient.on('error', (error) => {
  console.error('MQTT Error:', error);
});

// handle incoming MQTT messages
mqttClient.on('message', (topic, message) => {  // runs EVERY TIME a message arrives on a subscribed topic
  try {
    const data = JSON.parse(message.toString());
    console.log('📨 MQTT Message:', topic, data);
    
    // update device state with new data
    const deviceIndex = devices.findIndex(d => d.id === data.deviceId);     // search for device in array
    if (deviceIndex !== -1) {
      devices[deviceIndex] = { ...devices[deviceIndex], ...data };
      
      // broadcast update to all connected clients
      io.emit('device-update', devices[deviceIndex]);
      // io.emit sends to EVERYONE connected via Socket.io
      // frontend will listen for 'device-update' event
    }
  } catch (error) {
    console.error('Error parsing MQTT message:', error);
  }
});


// =======================================
// 6.REST API ENDPOINTS
// =======================================

app.get('/api/devices', (req, res) => {     // get all devices
  res.json(devices);
});

app.get('/api/devices/:id', (req, res) => { // get device by ID
  const device = devices.find(d => d.id === req.params.id);
  if (device) {
    res.json(device);
  } else {
    res.status(404).json({ error: 'Device not found' });
  }
});

app.put('/api/devices/:id', (req, res) => { // update a device by ID
  const deviceIndex = devices.findIndex(d => d.id === req.params.id);
  if (deviceIndex !== -1) {
    devices[deviceIndex] = { ...devices[deviceIndex], ...req.body };
    
    // publish control command to MQTT so the actual device receives it
    mqttClient.publish(
      `home/${req.params.id}/control`,
      JSON.stringify(req.body)         // MQTT can only send strings
    );
    
    res.json(devices[deviceIndex]);
    // send the updated device back to frontend as confirmation

  } else {
    res.status(404).json({ error: 'Device not found' });
  }
});


// =======================================
// 7.SOCKET.IO CONNECTION HANDLING
// =======================================

io.on('connection', (socket) => {
    // runs EVERY TIME  a frontend client connects (socket represents THIS SPECIFIC CLIENT's connection)
  console.log('Client connected:', socket.id);
  
  // immediately send current device states 
  socket.emit('initial-devices', devices);
  // sends to THIS CLIENT ONLY
  
  socket.on('disconnect', () => {
      // runs when THIS CLIENT disconnects
    console.log('Client disconnected:', socket.id);
  });
  
  // handle device control from client
  socket.on('control-device', (data) => {
    // runs when THIS CLIENT sends a 'control-device' event

    const { deviceId, command } = data;

    // publish the controll command to MQTT
    mqttClient.publish(
      `home/${deviceId}/control`,
      JSON.stringify(command)
    );
    // this tells the actual IoT device to change its state
  });
});


// =======================================
// 8. START THE SERVER
// =======================================

const PORT = process.env.PORT || 3000;
// check if environment variable PORT exists, otherwise use 3000

server.listen(PORT, () => {
    // runs once the server successfully starts
  console.log(`Server running on http://localhost:${PORT}`);
});