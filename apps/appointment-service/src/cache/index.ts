import { createClient, RedisClientType } from 'redis';
import { getEnvVar, logger } from '@/hrms-server/common';

const client: RedisClientType = createClient({
  username: getEnvVar('REDIS_USERNAME'),
  password: getEnvVar('REDIS_PASSWORD'),
  socket: {
    host: getEnvVar('REDIS_HOST'),
    port: Number(getEnvVar('REDIS_PORT')),
  },
});

client.on('connect', () => logger.info('Cache is connecting'));
client.on('ready', () => logger.info('Cache is ready'));
client.on('end', () => logger.info('Cache disconnected'));
client.on('reconnecting', () => logger.info('Cache is reconnecting'));
client.on('error', (err) => {
  console.error(`Redis client error: ${err.message}`);
});

export const caching = {
  contentCacheDuration: parseInt(
    process.env.CONTENT_CACHE_DURATION_MILLIS || '600000'
  ),
};

(async () => {
  try {
    await client.connect();
    logger.info('Redis client connected successfully');
  } catch (error) {
    console.error('Failed to connect to Redis:', error);
  }
})();

process.on('SIGINT', async () => {
  await client.quit();
  logger.info('Redis client disconnected');
});

export default client;
