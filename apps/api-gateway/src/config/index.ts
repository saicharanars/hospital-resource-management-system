import 'dotenv/config';
import { getEnvVar, logger } from '@/hrms-server/common';
import { createProxyMiddleware, Options } from 'http-proxy-middleware';
import { IncomingMessage, ServerResponse } from 'http';
import { Socket } from 'net';

const appointmentsericeurl = getEnvVar('APPOINTMENT-SERVICE-URL');
const authsericeurl = getEnvVar('AUTH-SERVICE-URL');

const createErrorHandler = (serviceName: string) => {
  return (err: Error, req: IncomingMessage, res: ServerResponse | Socket) => {
    console.error(`${serviceName} proxy error: ${err.message}`);
    
    if (res instanceof ServerResponse) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        error: 'Service temporarily unavailable',
        service: serviceName,
      }));
    } else {
      const socket = res as Socket;
      if (!socket.destroyed) {
        socket.destroy();
      }
    }
  };
};

const baseOptions: Partial<Options> = {
  changeOrigin: true,
  timeout: 30000,
  proxyTimeout: 30000,
  followRedirects: true,
  ws: true,
  secure: process.env.NODE_ENV === 'production',
  xfwd: true,
  headers: { 'X-API-Gateway': 'true' },
};

export const appointmentProxy = createProxyMiddleware({
  ...baseOptions,
  target: appointmentsericeurl,
  pathRewrite: { '^/': '/appointments/' },
  on: {
    proxyReq: (proxyReq, req, _res) => {
      if (req.headers.authorization) {
        proxyReq.setHeader('Authorization', req.headers.authorization);
      }
      logger.info(`Proxying: ${req.method} ${req.url} → ${proxyReq.path} with auth`);
    },
    proxyRes: (proxyRes, _req, _res) => {
      proxyRes.headers['x-proxy-by'] = 'api-gateway';
    },
    error: createErrorHandler('appointments'),
  } as const, 
});

export const doctorProxy = createProxyMiddleware({
  ...baseOptions,
  target: appointmentsericeurl,
  pathRewrite: { '^/': '/doctors/' },
  on: {
    proxyReq: (proxyReq, req, _res) => {
      if (req.headers.authorization) {
        proxyReq.setHeader('Authorization', req.headers.authorization);
      }
      logger.info(`Proxying: ${req.method} ${req.url} → ${proxyReq.path} with auth`);
    },
    proxyRes: (proxyRes, _req, _res) => {
      proxyRes.headers['x-proxy-by'] = 'api-gateway';
    },
    error: createErrorHandler('doctor-availability'),
  } as const,
});

export const userProxy = createProxyMiddleware({
  ...baseOptions,
  target: authsericeurl,
  pathRewrite: { '^/': '/users/' },
  on: {
    proxyReq: (proxyReq, req, _res) => {
      if (req.headers.authorization) {
        proxyReq.setHeader('Authorization', req.headers.authorization);
      }
      logger.info(`Proxying: ${req.method} ${req.url} → ${proxyReq.path} with auth`);
    },
    proxyRes: (proxyRes, _req, _res) => {
      proxyRes.headers['x-proxy-by'] = 'api-gateway';
    },
    error: createErrorHandler('auth'),
  } as const,
});