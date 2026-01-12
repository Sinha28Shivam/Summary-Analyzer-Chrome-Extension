require('dotenv').config();
const fastify = require('fastify')({ 
    logger: true, 
});

fastify.register(require('@fastify/cors'), {
    origin: true,
    methods: ['GET', 'POST' ],
});

fastify.register(require('./src/routes/summarize'), { prefix: '/summarize' });

const start = async () => {
    try {
        await fastify.listen({ 
            port: process.env.PORT || 3000,
            host: '0.0.0.0'
        });
        console.log(`Server is runninng on port ${fastify.server.address().port}`);
    }catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};
start();