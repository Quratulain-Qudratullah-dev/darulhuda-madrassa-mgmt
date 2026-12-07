import { Readable } from 'stream';
import { connectMongoIfConfigured, flushPendingWrites } from '../../server/data/dbStore.js';
import * as serverModule from '../../server/index.js';

const app =
  typeof serverModule.app === 'function'
    ? serverModule.app
    : typeof serverModule.default === 'function'
    ? serverModule.default
    : typeof serverModule.default?.app === 'function'
    ? serverModule.default.app
    : typeof serverModule.default?.default === 'function'
    ? serverModule.default.default
    : typeof serverModule === 'function'
    ? serverModule
    : null;

export async function handler(event) {
  await connectMongoIfConfigured();

  return new Promise((resolve) => {
    let rawPath = event.path || '/';
    if (rawPath.startsWith('/.netlify/functions/api')) {
      rawPath = rawPath.replace(/^\/\.netlify\/functions\/api/, '/api');
    }
    if (!rawPath.startsWith('/api')) {
      rawPath = `/api${rawPath.startsWith('/') ? '' : '/'}${rawPath}`;
    }

    const qs = event.rawQuery ? `?${event.rawQuery}` : '';
    const url = `${rawPath}${qs}`;

    let rawBodyStr = '';
    let parsedBody = {};
    if (event.body) {
      rawBodyStr = event.isBase64Encoded
        ? Buffer.from(event.body, 'base64').toString('utf8')
        : String(event.body);
      try {
        parsedBody = JSON.parse(rawBodyStr);
      } catch {
        parsedBody = {};
      }
    }

    const bodyBuffer = Buffer.from(rawBodyStr, 'utf8');
    const normHeaders = Object.fromEntries(
      Object.entries(event.headers || {}).map(([k, v]) => [k.toLowerCase(), String(v)])
    );
    if (bodyBuffer.length > 0 && !normHeaders['content-length']) {
      normHeaders['content-length'] = String(bodyBuffer.length);
    }

    const req = Object.assign(new Readable({ read() {} }), {
      url,
      originalUrl: url,
      method: event.httpMethod || 'GET',
      headers: normHeaders,
      body: parsedBody,
      _body: true,
      connection: { remoteAddress: '127.0.0.1' },
      socket: { remoteAddress: '127.0.0.1' },
    });
    req.push(bodyBuffer);
    req.push(null);

    const resHeaders = {
      'content-type': 'application/json; charset=utf-8',
      'access-control-allow-origin': '*',
    };
    const chunks = [];
    const res = {
      statusCode: 200,
      headersSent: false,
      setHeader(name, val) {
        if (val !== undefined && val !== null) {
          resHeaders[name.toLowerCase()] = Array.isArray(val) ? val.join(', ') : String(val);
        }
      },
      getHeader(name) {
        return resHeaders[name.toLowerCase()];
      },
      removeHeader(name) {
        delete resHeaders[name.toLowerCase()];
      },
      writeHead(code, headers) {
        this.statusCode = code;
        if (headers) {
          Object.entries(headers).forEach(([k, v]) => {
            if (v !== undefined && v !== null) {
              resHeaders[k.toLowerCase()] = Array.isArray(v) ? v.join(', ') : String(v);
            }
          });
        }
      },
      write(chunk) {
        if (chunk) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        }
      },
      end(chunk) {
        if (chunk) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        }
        this.headersSent = true;
        const statusCode = Number(this.statusCode) || 200;
        const body = Buffer.concat(chunks).toString('utf8');
        flushPendingWrites()
          .catch(() => {})
          .finally(() => {
            resolve({
              statusCode,
              headers: resHeaders,
              body,
            });
          });
      },
    };

    try {
      app(req, res);
    } catch (err) {
      resolve({
        statusCode: 500,
        headers: resHeaders,
        body: JSON.stringify({
          error: err.message || 'Serverless execution error',
          keys: Object.keys(serverModule || {}),
        }),
      });
    }
  });
}
