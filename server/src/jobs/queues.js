const { Queue } = require('bullmq');
const redisClient = require('../config/redis');

const candidateQueue = new Queue('candidates', {
  connection: redisClient
});

const notificationQueue = new Queue('notifications', {
  connection: redisClient
});

const documentQueue = new Queue('documents', {
  connection: redisClient
});

module.exports = {
  candidateQueue,
  notificationQueue,
  documentQueue
};
