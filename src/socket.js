import {io} from 'socket.io-client';
import {SOCKET_URL} from './config';

const socket = io(SOCKET_URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionDelay: 1500,
  reconnectionAttempts: 10,
});

export default socket;
