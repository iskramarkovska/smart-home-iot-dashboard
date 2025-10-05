import { useEffect, useState } from "react";
import io from 'socket.io-client';

export const useSocket = () => {
    const [socket, setSocket] = useState(null);
    const [devices, setDevices] = useState([]);

    useEffect(() => {
        const newSocket = io('http://localhost:3000');
        setSocket(newSocket);

        newSocket.on('initial-devices', (initialDevices) => {
            setDevices(initialDevices);
        });

        newSocket.on('device-update', (updatedDevice) => {
            setDevices((prevDevices) => 
                prevDevices.map((device) =>
                    device.id === updatedDevice.id ? updatedDevice : device
                )
            );
        });

        return () => {
            newSocket.close();
        };
    }, []);

    return { socket, devices };
};