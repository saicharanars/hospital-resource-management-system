import { createClient, RedisClientType } from 'redis';
// import { getEnvVar } from '@/hrms-server/common';

// export const redis = {
//   host: getEnvVar('REDIS_HOST'),
//   port: parseInt(getEnvVar('REDIS_PORT')),
//   password: getEnvVar('REDIS_PASSWORD'),
// };
// const redisUrl = `redis://${redis.password ? `:${redis.password}@` : ''}${redis.host}:${redis.port}`;

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const client: RedisClientType = createClient({
  url: redisUrl,
  password: process.env.REDIS_PASSWORD || undefined
});

client.on('connect', () => console.log('Cache is connecting'));
client.on('ready', () => console.log('Cache is ready'));
client.on('end', () => console.log('Cache disconnected'));
client.on('reconnecting', () => console.log('Cache is reconnecting'));
client.on('error', (err) => {
  console.error(`Redis client error: ${err.message}`);
  // console.error(
  //   `Configuration: ${JSON.stringify({
  //     host: redis.host,
  //     port: redis.port,
  //   })}`
  // );
  console.error(`Redis URL: ${redisUrl.replace(/:\/\/.*@/, '://***@')}`);
  // Implement fallback strategy if needed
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

