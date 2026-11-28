import type { Request } from 'express';

export interface ClientInfo {
  ip: string | null;
  userAgent: string | null;
}

const MAX_USER_AGENT_LENGTH = 255;

// ip_address dan user_agent diambil dari HTTP request, bukan dari body.
export function getClientInfo(req: Request): ClientInfo {
  const rawUserAgent = req.headers['user-agent'];
  const userAgent =
    typeof rawUserAgent === 'string' && rawUserAgent.length > 0
      ? rawUserAgent.slice(0, MAX_USER_AGENT_LENGTH)
      : null;

  return {
    ip: req.ip ?? req.socket.remoteAddress ?? null,
    userAgent,
  };
}