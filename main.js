const awsIot = require('aws-iot-device-sdk');
const mysql = require('mysql2');

// 🔹 CONEXÃO COM BANCO
const connection = mysql.createConnection({
  host: 'database-1.c30muuss2m1j.us-east-1.rds.amazonaws.com',
  user: 'admin',
  password: 'admin123',
  database: 'mqtt_db',
  connectTimeout: 10000
});

// 👉 TESTAR CONEXÃO MYSQL
connection.connect((err) => {
  if (err) {
    console.error('❌ ERRO MYSQL:', err);
  } else {
    console.log('✅ Conectado ao MySQL');
  }
});

// 🔹 CONEXÃO MQTT
const device = awsIot.device({
  keyPath: '../certs/private.pem.key',
  certPath: '../certs/certificate.pem.crt',
  caPath: '../certs/AmazonRootCA1.pem',
  clientId: 'meu-dispositivo',
  host: 'a8adx7qvtayc3-ats.iot.us-east-1.amazonaws.com'
});

// 👉 DEBUG MQTT
device.on('connect', () => {
  console.log('✅ Conectado ao MQTT');
  device.subscribe('sdk/test/js');
});

device.on('error', (error) => {
  console.error('❌ ERRO MQTT:', error);
});

// 🔹 AO RECEBER MENSAGEM
device.on('message', (topic, payload) => {
  const mensagem = payload.toString();

  console.log('📩 Recebido:', mensagem);

  connection.query(
    'INSERT INTO mensagens (topico, mensagem) VALUES (?, ?)',
    [topic, mensagem],
    (err) => {
      if (err) console.error('❌ ERRO INSERT:', err);
      else console.log('💾 Salvo no banco!');
    }
  );
});