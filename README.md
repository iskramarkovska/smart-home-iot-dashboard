# Smart Home Dashboard

A real-time IoT device monitoring and control dashboard built with React, Node.js, MQTT, and Socket.io. This project demonstrates full-stack development with real-time bidirectional communication between simulated smart home devices and a web interface.

![Dashboard Screenshot](image.png)

## Features

- **Real-time Device Monitoring**: Live updates of device states with WebSocket (Socket.io)
- **Interactive Controls**: Toggle lights on/off, adjust brightness of lights, control thermostat temperature and mode
- **MQTT Protocol Integration**: Industry-standard IoT communication protocol
- **Responsive Design**: Modern UI with smooth animations and hover effects
- **Device Simulation**: Realistic IoT device behavior with temperature drift, power consumption calculations, and state management

## Technologies used

**Frontend:** React, Socket.io Client, Axios, CSS3, Lodash  
**Backend:** Node.js, Express.js, Socket.io, MQTT.js, CORS  
**Protocol:** MQTT

### Running the Project

**Terminal 1 - Backend Server:**
```bash
cd backend
npm install
node server.js
```

**Terminal 2 - Device Simulator:**
```bash
cd backend
node mqtt/deviceSimulator.js
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 in your browser


## Skills Demonstrated
- Full-stack JavaScript development (React + Node.js)
- Real-time communication (WebSocket/Socket.io)
- IoT protocols (MQTT pub/sub pattern)
- RESTful API design
- State management in React (hooks, refs)
- Asynchronous JavaScript (async/await)
- Performance optimization (debouncing)
- Responsive web design

## Author
Iskra Markovska
GitHub: @iskramarkovska
LinkedIn: https://www.linkedin.com/in/iskra-markovska-867898281/