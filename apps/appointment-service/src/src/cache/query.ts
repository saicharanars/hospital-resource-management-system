import cache from '.';
import { DynamicKeyType, Key } from './keys';

export enum TYPES {
  LIST   = 'list',
  STRING = 'string',
  HASH   = 'hash',
  ZSET   = 'zset',
  SET    = 'set',
}

export async function keyExists(...keys: string[]): Promise<boolean> {
  return Boolean(await cache.exists(keys));
}

export async function setValue(
  key: Key | DynamicKeyType,
  value: string | number,
  expireAt: Date | null = null,
): Promise<void> {
  if (expireAt) await cache.pSetEx(key, expireAt.getTime(), `${value}`);
  else await cache.set(key, `${value}`);
}

export async function getValue(key: Key | DynamicKeyType): Promise<string | null> {
  return cache.get(key);
}

export async function delByKey(key: Key | DynamicKeyType): Promise<void> {
  await cache.del(key);
}

/* ---------- JSON ---------- */
export async function setJson<T = Record<string, unknown>>(
  key: Key | DynamicKeyType,
  value: T,
  expireAt: Date | null = null,
): Promise<void> {
  await setValue(key, JSON.stringify(value), expireAt);
}

export async function getJson<T = Record<string, unknown>>(
  key: Key | DynamicKeyType,
): Promise<T | null> {
  const type = await cache.type(key);
  if (type !== TYPES.STRING) return null;
  const raw = await getValue(key);
  return raw ? (JSON.parse(raw) as T) : null;
}

/* ---------- LIST ---------- */
export async function setList<T>(
  key: Key | DynamicKeyType,
  list: T[],
  expireAt: Date | null = null,
): Promise<void> {
  const multi = cache.multi();
  multi.del(key);
  multi.rPush(key, list.map((i) => JSON.stringify(i)));
  if (expireAt) multi.pExpireAt(key, expireAt.getTime());
  await multi.exec();
}

export async function addToList<T>(
  key: Key | DynamicKeyType,
  value: T,
): Promise<number | null> {
  const type = await cache.type(key);
  if (type !== TYPES.LIST) return null;
  return cache.rPushX(key, JSON.stringify(value));
}

export async function getListRange<T>(
  key: Key | DynamicKeyType,
  start = 0,
  end  = -1,
): Promise<T[] | null> {
  const type = await cache.type(key);
  if (type !== TYPES.LIST) return null;
  const raw = await cache.lRange(key, start, end);
  return raw.length ? raw.map((i) => JSON.parse(i) as T) : null;
}

/* ---------- ORDERED SET (ZSET) ---------- */
export async function setOrderedSet<T>(
  key: Key,
  items: Array<{ score: number; value: T }>,
  expireAt: Date | null = null,
): Promise<void> {
  const multi = cache.multi();
  multi.del(key);
  multi.zAdd(
    key,
    items.map((i) => ({ score: i.score, value: JSON.stringify(i.value) })),
  );
  if (expireAt) multi.pExpireAt(key, expireAt.getTime());
  await multi.exec();
}

export async function addToOrderedSet<T>(
  key: Key,
  items: Array<{ score: number; value: T }>,
): Promise<number | null> {
  const type = await cache.type(key);
  if (type !== TYPES.ZSET) return null;
  return cache.zAdd(
    key,
    items.map((i) => ({ score: i.score, value: JSON.stringify(i.value) })),
  );
}

export async function removeFromOrderedSet<T>(
  key: Key,
  ...items: T[]
): Promise<number | null> {
  const type = await cache.type(key);
  if (type !== TYPES.ZSET) return null;
  return cache.zRem(key, items.map((i) => JSON.stringify(i)));
}

export async function getOrderedSetRange<T>(
  key: Key,
  start = 0,
  end = -1,
): Promise<Array<{ score: number; value: T }> | null> {
  const type = await cache.type(key);
  if (type !== TYPES.ZSET) return null;
  const raw = await cache.zRangeWithScores(key, start, end);
  return raw.map((e) => ({ score: e.score, value: JSON.parse(e.value) as T }));
}

export async function getOrderedSetMemberScore<T>(
  key: Key,
  member: T,
): Promise<number | null> {
  const type = await cache.type(key);
  if (type !== TYPES.ZSET) return null;
  return cache.zScore(key, JSON.stringify(member));
}

/* ---------- WATCH / UNWATCH ---------- */
export async function watch(key: Key | DynamicKeyType): Promise<void> {
  await cache.watch(key);
}

export async function unwatch(): Promise<void> {
  await cache.unwatch();
}

/* ---------- EXPIRE ---------- */
export async function expire(
  expireAt: Date,
  key: Key | DynamicKeyType,
): Promise<void> {
  await cache.pExpireAt(key, expireAt.getTime());
}

export async function expireMany(expireAt: Date, ...keys: string[]): Promise<void> {
  const script = keys
    .map((k) => `redis.call('pExpireAt','${k}',${expireAt.getTime()})`)
    .join(';');
  await cache.eval(script);
}