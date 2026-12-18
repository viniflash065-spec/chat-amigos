so', texto: nome + ' entrou', hora: Date.now() });
    responder({ ok: true, apelido: nome });
  });
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

// nome em minúsculo -> id de quem está usando
const nomesEmUso = new Map();

io.on('connection', (socket) => {
  socket.on('entrar', (dados, resposta) => {
    const responder = typeof resposta === 'function' ? resposta : () => {};
    const sala = String((dados && dados.sala) || 'geral');
    const nome = String((dados && dados.apelido) || '').trim().slice(0, 20);
    const chave = nome.toLowerCase();

    if (nome.length < 2) return responder({ ok: false, erro: 'Escolha um nome com pelo menos 2 letras.' });
    if (chave === 'aviso') return responder({ ok: false, erro: 'Esse nome não pode ser usado.' });

    const dono = nomesEmUso.get(chave);
    if (dono && dono !== socket.id) return responder({ ok: false, erro: 'Esse nome já está em uso. Escolha outro.' });

    if (socket.data.apelido) nomesEmUso.delete(socket.data.apelido.toLowerCase());
    if (socket.data.sala) socket.leave(socket.data.sala);

    nomesEmUso.set(chave, socket.id);
    socket.data.apelido = nome;
    socket.data.sala = sala;
    socket.join(sala);

    io.to(sala).emit('mensagem', { apelido: 'Avi
  socket.on('mensagem', (texto) => {
    const { sala, apelido } = socket.data;
    if (!sala || !texto) return;
    io.to(sala).emit('mensagem', { apelido, texto: String(texto).slice(0, 500), hora: Date.now() });
  });

  socket.on('disconnect', () => {
    if (socket.data.apelido) nomesEmUso.delete(socket.data.apelido.toLowerCase());
  });
});

const porta = process.env.PORT || 3000;
server.listen(porta, () => console.log('Rodando na porta ' + porta));
