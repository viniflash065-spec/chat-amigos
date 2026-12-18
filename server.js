const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

io.on('connection', (socket) => {
  socket.on('entrar', ({ sala, apelido }) => {
    socket.join(sala);
    socket.data.apelido = apelido;
    socket.data.sala = sala;
    io.to(sala).emit('mensagem', { apelido: 'Aviso', texto: apelido + ' entrou', hora: Date.now() });
  });

  socket.on('mensagem', (texto) => {
    const { sala, apelido } = socket.data;
    if (!sala || !texto) return;
    io.to(sala).emit('mensagem', { apelido, texto: String(texto).slice(0, 500), hora: Date.now() });
  });
});

const porta = process.env.PORT || 3000;
server.listen(porta, () => console.log('Rodando na porta ' + porta));