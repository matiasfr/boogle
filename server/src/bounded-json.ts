import express from 'express';
import type { RequestHandler } from 'express';

/** Express limits the decoded JSON, but waits for EOF on parser errors. Cap the incoming bytes independently. */
export function boundedJson(limit: number, type: string | string[] = 'application/json'): RequestHandler {
  const parse = express.json({ limit, type });
  return (req, res, next) => {
    let bytes = 0;
    let refused = false;
    function tooLarge() {
      refused = true;
      req.off('data', count);
      req.pause();
      res.set('Connection', 'close');
      res.once('finish', () => req.socket.destroy());
      next(Object.assign(new Error('payload too large'), { type: 'entity.too.large' }));
    }
    function count(chunk: Buffer) {
      bytes += chunk.length;
      if (bytes > limit) tooLarge();
    }
    if (req.is(type) && Number(req.headers['content-length']) > limit) return tooLarge();
    req.on('data', count);
    parse(req, res, (error) => {
      req.off('data', count);
      if (!refused) next(error);
    });
  };
}
