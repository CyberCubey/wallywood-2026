import { Request, Response } from 'express';
import { prisma } from '../prisma.js';

import { sendDatabaseError } from './dbError.js';
import { parseId } from './validation.js';


const validGenreIds = (value: unknown) =>
  Array.isArray(value) && value.every((id) => Number.isSafeInteger(id) && id > 0);

//#region read
export const getRecords = async (req: Request, res: Response) => {
  const genreSlug = typeof req.query.genreSlug === 'string' ? req.query.genreSlug : undefined;
  const limit = req.query.limit === undefined ? 0 : Number(req.query.limit);
  if (!Number.isInteger(limit) || limit < 0) {
    return res.status(400).json({ error: 'Limit must be a positive number' });
  }

  try {
    let posters = await prisma.poster.findMany({
      where: genreSlug ? { genres: { some: { genre: { slug: genreSlug } } } } : undefined,
      include: { genres: { include: { genre: true } } },
    });
    // shuffle before limiting so the page can show random
    if (req.query.random === '1' || req.query.random === 'true') {
      posters = posters.sort(() => Math.random() - 0.5);
    }

    if (limit) posters = posters.slice(0, limit);
    return res.json(posters.map((poster) => ({
      ...poster,
      genres: poster.genres.map((relation) => relation.genre),
    })
  ));

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not fetch posters' });
  }};


export const getRecord = async (req: Request, res: Response) => {
  const slug = typeof req.params.slug === 'string' ? req.params.slug : '';
  try {
    const poster = await prisma.poster.findFirst({
      where: { slug },
      include: { genres: { include: { genre: true } } },
    } as const);


    if (!poster) return res.status(404).json({ error: 'Poster not found' });
    return res.json({ ...poster, genres: poster.genres.map((relation) => relation.genre) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not fetch poster' });
  }
};
//#endregion


//#region change-posters
export const createRecord = async (req: Request, res: Response) => {
  const { name, slug, description, image, width, height, price, stock, genreIds = [] } = req.body;
  if (
    typeof name !== 'string' || !name.trim() ||
    typeof slug !== 'string' || !slug.trim() ||
    typeof price !== 'number' || price < 0 ||
    !Number.isInteger(stock) || stock < 0 ||
    !validGenreIds(genreIds)
  ) {
    return res.status(400).json({ error: 'Invalid poster' });

  }

  try {
    const poster = await prisma.poster.create({
      data: {
        name, slug, description, image, width, height, price, stock,
        // l the new poster to each genre id in the request.
        genres: { create: genreIds.map((genreId: number) => ({ genre: { connect: { id: genreId } } })) },
      }, // got help from AI
      include: { genres: { include: { genre: true } } },
    } as const);
    return res.status(201).json({ ...poster, genres: poster.genres.map((relation) => relation.genre) });
  } catch (error) {
    return sendDatabaseError(res, error, 'Could not create poster', {
      invalid: 'Check the poster genre ids',
    });


  }};

export const updateRecord = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid poster id' });
  const { name, slug, description, image, width, height, price, stock, genreIds } = req.body;

  if (genreIds !== undefined && !validGenreIds(genreIds)) {
    return res.status(400).json({ error: 'genreIds must be an array of ids' });
  } // got help from AI
  if (price !== undefined && (typeof price !== 'number' || price < 0)) {
    return res.status(400).json({ error: 'Price must be a positive number' });
  }
  if (stock !== undefined && (!Number.isInteger(stock) || stock < 0)) {
    return res.status(400).json({ error: 'Stock must be a positive number' });
  }

  try {
    const poster = await prisma.poster.update({
      where: { id },
      data: {
        name, slug, description, image, width, height, price, stock,
        ...(genreIds === undefined ? {} : {
          genres: {
            deleteMany: {},
            create: genreIds.map((genreId: number) => ({ genre: { connect: { id: genreId } } })),
          },

        }),
        },

      include: { genres: { include: { genre: true } } },
    } as const);
    return res.json({ ...poster, genres: poster.genres.map((relation) => relation.genre) });
  } catch (error) {
    return sendDatabaseError(res, error, 'Could not update poster', {
      notFound: 'Poster not found',
      invalid: 'Check the poster genre ids',
    });

  }
};

export const deleteRecord = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid poster id' });
  try {
    await prisma.poster.delete({ where: { id } });
    return res.status(204).end();
  } catch (error) {
    return sendDatabaseError(res, error, 'Could not delete poster', {
      notFound: 'Poster not found',
    });
  }
  
};
//#endregion
