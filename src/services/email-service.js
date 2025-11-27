const { TicketRepository } = require('../repositories');
const { Mailer, ServerConfig } = require('../config');
const { EXCHANGE_NAME, REMINDER_BINDING_KEY, EMAIL_ID } = ServerConfig

const ticketRepository = new TicketRepository();

async function sendEmail(mailFrom, mailTo, subject, text) {
    try {
        const response = await Mailer.sendMail({
            from: mailFrom,
            to: mailTo,
            subject: subject,
            text: text
        });
        return response;
    } catch(error) {
        console.log("Email Sending Failed:", error);
        throw error;
    }
}

async function subscribeEvents(channel) {
    const applicationQueue = await channel.assertQueue('airline_notifications');

    // Bind the queue to the exchange
    channel.bindQueue(applicationQueue.queue, EXCHANGE_NAME, REMINDER_BINDING_KEY);

    // Consume messages
    channel.consume(applicationQueue.queue, async (msg) => {
        const data = JSON.parse(msg.content.toString());
        console.log("📨 Received Message:", data);

        // 1. Create a Ticket in DB (Status: PENDING)
        // Note: Ideally, the Producer sends the data needed for the ticket.
        // For now, we assume the message contains: { subject, content, recepientEmail, notificationTime }
        
        const payload = {
            subject: data.subject,
            content: data.content,
            recepientEmail: data.recepientEmail,
            notificationTime: data.notificationTime,
            status: 'PENDING'
        };

        const ticket = await ticketRepository.create(payload);

        // 2. Send the Email
        try {
            await sendEmail(EMAIL_ID, data.recepientEmail, data.subject, data.content);
            
            // 3. Update Status to SUCCESS
            await ticketRepository.update(ticket.id, {
                status: 'SUCCESS'
            });
            console.log("Email Sent Successfully");
            
            // Acknowledge the message (remove from queue)
            channel.ack(msg);
        } catch(error) {
            console.log("Email Failed");
            await ticketRepository.update(ticket.id, {
                status: 'FAILED'
            });
            // Ideally, we might nack() to retry, but for now we ack() to avoid infinite loops on bad emails
            channel.ack(msg); 
        }
    });
}

module.exports = {
    sendEmail,
    subscribeEvents
}