const express = require('express');
const { ServerConfig, Queue } = require('./config');
const { EmailService } = require('./services');

const app = express();

app.listen(ServerConfig.PORT, async () => {
    console.log(`🚀 Notification Service running on port ${ServerConfig.PORT}`);
    
    // Connect to RabbitMQ and start listening
    try {
        console.log('Entering')
        const channel = await Queue.connectQueue();
        await EmailService.subscribeEvents(channel);
        console.log("👂 Listening for messages on 'airline_notifications' queue");
    } catch(error) {
        console.log("Failed to init RabbitMQ:", error);
    }
});