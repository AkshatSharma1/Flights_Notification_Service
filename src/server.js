const express = require('express');
const { ServerConfig, Queue } = require('./config');
const { EmailService } = require('./services');

const app = express();

// --- RETRY LOGIC START ---
async function connectToQueue() {
    let retries = 0;
    const MAX_RETRIES = 10; // Try for 50 seconds total (10 * 5s)

    while (retries < MAX_RETRIES) {
        try {
            console.log(`⏳ [Attempt ${retries + 1}] Connecting to RabbitMQ...`);
            
            const channel = await Queue.connectQueue();
            await EmailService.subscribeEvents(channel);
            
            console.log("✅ RabbitMQ Connected & Listening for messages.");
            return; // Connection successful! Exit the loop.
            
        } catch (error) {
            console.error("❌ Connection failed (RabbitMQ might be booting).");
            retries++;
            
            // Wait 5 seconds before retrying
            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }
    
    console.error("🚨 Failed to connect to RabbitMQ after multiple attempts.");
    process.exit(1); // Exit so Docker can restart the container
}
// --- RETRY LOGIC END ---

app.listen(ServerConfig.PORT, async () => {
    console.log(`🚀 Notification Service running on port ${ServerConfig.PORT}`);
    
    // Call the retry function instead of trying just once
    await connectToQueue();
});