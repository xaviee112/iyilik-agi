import { handleChatRequest } from '../chatHandler.js';

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelResponseLike;
  json: (body: unknown) => void;
  end: () => void;
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Yalnızca POST istekleri desteklenmektedir.' });
    return;
  }

  let parsedBody: unknown = req.body;
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body);
    } catch {
      res.status(400).json({ error: 'Geçersiz JSON isteği.' });
      return;
    }
  }

  const result = await handleChatRequest(parsedBody);
  res.status(result.status).json(result.body);
}
