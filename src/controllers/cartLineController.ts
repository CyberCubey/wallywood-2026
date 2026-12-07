import { Request, Response } from 'express';
import { prisma } from '../prisma.js';
import { sendDatabaseError } from './dbError.js';
import { isPositiveId, parseId } from './validation.js';


//#region cart-line
export const getRecords = async (_req: Request, res: Response) => {
  try {
    return res.json(await prisma.cartLine.findMany());
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not get cart lines' });
  }};


export const getRecord = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);

  if (!id) return res.status(400).json({ error: 'Wrong cart line id' });

  try {
    const line = await prisma.cartLine.findUnique({ where: { id } });
    if (!line) return res.status(404).json({ error: 'Cart line not found' });
    return res.json(line);

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not get cart line' });
  }
};

export const createRecord = async (req: Request, res: Response) => {
  const { userId, posterId, quantity } = req.body;
  // the user and poster must exist for it to actually work, and quantity must be positive. Because a cart line is suppose to represent one or more posters, 0 meaning there's nothing to actually have
  if (!isPositiveId(userId) || !isPositiveId(posterId) || !isPositiveId(quantity)) {
    return res.status(400).json({ error: 'Valid userId, posterId and quantity are required' });

  }

  

  try {
    const line = await prisma.cartLine.create({ data: { userId, posterId, quantity } });
    return res.status(201).json(line);

  } catch (error) {
    return sendDatabaseError(res, error, 'Couldnt create cart line', {
      invalid: 'check the cart line user and poster ids',
    });

  }
};


export const updateRecord = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  const { userId, posterId, quantity } = req.body;

  if (!id) return res.status(400).json({ error: 'wrong cart line id' });
  if (
    (userId !== undefined && !isPositiveId(userId)) ||
    (posterId !== undefined && !isPositiveId(posterId)) ||
    (quantity !== undefined && !isPositiveId(quantity))
  ) {
    return res.status(400).json({ error: 'Cart line numbers needs to be positive' });

  }

  try {
    return res.json(await prisma.cartLine.update({
      where: { id },
      data: { userId, posterId, quantity },

    }));

  } catch (error) {
    return sendDatabaseError(res, error, 'Couldnt update cart line', {
      notFound: 'Cart line not found',
      invalid: 'Check the cart line',
    });


  }};

export const deleteRecord = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Wrong cart line id' });

  try {
    await prisma.cartLine.delete({ where: { id } });
    return res.status(204).end();

  
  } catch (error) {
    return sendDatabaseError(res, error, 'Couldnt delete cart line', {
      notFound: 'Cart line not found',
    });

  }
};

//#endregion

