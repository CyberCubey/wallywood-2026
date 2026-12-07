import { Request, Response } from 'express';
import { prisma } from '../prisma.js';
import { sendDatabaseError } from './dbError.js';
import { parseId } from './validation.js';

//#region Read genres
export const getRecords = async (_req: Request, res: Response) => {
  try {
    return res.json(await prisma.genre.findMany());
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not fetch genres' });
  }
};

export const getRecord = async (req: Request, res: Response) => {
  const slug = typeof req.params.slug === 'string' ? req.params.slug : '';
  try {
    const genre = await prisma.genre.findUnique({
      where: { slug },
      include: {
        posters: {
          include: {
            poster: {
              select: { id: true, name: true, slug: true, image: true, price: true, stock: true },
            },
          },
        },

      },
    } as const);

    if (!genre) return res.status(404).json({ error: 'Genre not found' });
    return res.json({ ...genre, posters: genre.posters.map((relation) => relation.poster) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not get genre' });
  }
};
//#endregion

//#region Change genres
export const createRecord = async (req: Request, res: Response) => {
  const { title, slug } = req.body;
  if (typeof title !== 'string' || !title.trim() || typeof slug !== 'string' || !slug.trim()) {
    return res.status(400).json({ error: 'Title and slug are required' });
  }

  try {
    const genre = await prisma.genre.create({ data: { title, slug } });
    return res.status(201).json(genre);
  } catch (error) {
    return sendDatabaseError(res, error, 'Could not create genre', {
      conflict: 'The genre slug is already in use',
    });
  }
};

export const updateRecord = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid genre id' });
  const { title, slug } = req.body;
  if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
    return res.status(400).json({ error: 'Title must not be empty' });
  }

  if (slug !== undefined && (typeof slug !== 'string' || !slug.trim())) {
    return res.status(400).json({ error: 'Slug must not be empty' });
  }

  try {
    return res.json(await prisma.genre.update({ where: { id }, data: { title, slug } }));
  } catch (error) {
    return sendDatabaseError(res, error, 'Could not update genre', {
      notFound: 'Genre not found',
      conflict: 'The genre slug is already in use',
    });
  }
};

export const deleteRecord = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid genre id' });
  try {
    await prisma.genre.delete({ where: { id } });
    return res.status(204).end();

  } catch (error) {
    return sendDatabaseError(res, error, 'Could not delete genre', {
      notFound: 'Genre not found',
    });
  }
  
};
//#endregion
