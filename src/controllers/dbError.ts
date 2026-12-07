import { Response } from 'express';
import { Prisma } from '@prisma/client';

type ErrorMessages = {
  notFound?: string;
  invalid?: string;
  conflict?: string;
};

export const sendDatabaseError = (
  res: Response,
  error: unknown,
  fallback: string,
  messages: ErrorMessages = {},
) => {
  console.error(error);

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025' && messages.notFound) {
      return res.status(404).json({ error: messages.notFound });
    }

    if (error.code === 'P2002' && messages.conflict) {
      return res.status(409).json({ error: messages.conflict });
    }

    if ((error.code === 'P2003' || error.code === 'P2014') && messages.invalid) {
      return res.status(400).json({ error: messages.invalid });
    }

  }

  return res.status(500).json({ error: fallback });
  
};
