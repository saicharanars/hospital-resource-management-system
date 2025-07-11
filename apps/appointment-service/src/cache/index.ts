import { createClient, RedisClientType } from 'redis';
import { getEnvVar } from '@/hrms-server/common';

const client: RedisClientType = createClient({
  username: getEnvVar('REDIS_USERNAME'),
  password: getEnvVar('REDIS_PASSWORD'),
  socket: {
    host: getEnvVar('REDIS_HOST'),
    port: Number(getEnvVar('REDIS_PORT')),
  },
});

client.on('connect', () => console.log('Cache is connecting'));
client.on('ready', () => console.log('Cache is ready'));
client.on('end', () => console.log('Cache disconnected'));
client.on('reconnecting', () => console.log('Cache is reconnecting'));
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
    console.log('Redis client connected successfully');
  } catch (error) {
    console.error('Failed to connect to Redis:', error);
  }
})();

process.on('SIGINT', async () => {
  await client.quit();
  console.log('Redis client disconnected');
});

export default client;
