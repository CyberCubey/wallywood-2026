import { Request, Response } from 'express';
import { prisma } from '../prisma.js';
import { sendDatabaseError } from './dbError.js';
import { isPositiveId, parseId } from './validation.js';

//#region genre-poster
export const getRecords = async (_req: Request, res: Response) => {
  try {
    return res.json(await prisma.genrePosterRel.findMany());
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not fetch genre-poster relations' });
  }
};

export const getRecord = async (req: Request, res: Response) => {
  const genreId = parseId(req.params.genreId);
  const posterId = parseId(req.params.posterId);
  if (!genreId || !posterId) {
    return res.status(400).json({ error: 'Invalid genreId or posterId' });
  }

  try {
    const relation = await prisma.genrePosterRel.findUnique({
      // Both ids make up the key
      where: { genreId_posterId: { genreId, posterId } },
    });

    if (!relation) return res.status(404).json({ error: 'Relation not found' });
    return res.json(relation);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not fetch relation' });
  }
};


export const createRecord = async (req: Request, res: Response) => {
  const { genreId, posterId } = req.body;
  if (!isPositiveId(genreId) || !isPositiveId(posterId)) {
    return res.status(400).json({ error: 'Valid genreId and posterId are needed/required' });
  }


  try {
    const relation = await prisma.genrePosterRel.create({ data: { genreId, posterId } });
    return res.status(201).json(relation);
  } catch (error) {
    return sendDatabaseError(res, error, 'Could not create', {
      invalid: 'invalid',
    });

  }};

export const updateRecord = async (req: Request, res: Response) => {
  const genreId = parseId(req.params.genreId);
  const posterId = parseId(req.params.posterId);
  const newGenreId = req.body.newGenreId ?? genreId;
  const newPosterId = req.body.newPosterId ?? posterId;


  if (!genreId || !posterId || !isPositiveId(newGenreId) || !isPositiveId(newPosterId)) {
    return res.status(400).json({ error: 'Invalid genreId or posterId' });
  }

  try {
    return res.json(await prisma.genrePosterRel.update({
      where: { genreId_posterId: { genreId, posterId } },
      data: { genreId: newGenreId, posterId: newPosterId },
    }));

  } catch (error) {
    return sendDatabaseError(res, error, 'Could not update', {
      notFound: 'Relation not found',
      invalid: 'invalid',
    });

  }
};

export const deleteRecord = async (req: Request, res: Response) => {
  const genreId = parseId(req.params.genreId);
  const posterId = parseId(req.params.posterId);
  if (!genreId || !posterId) {
    return res.status(400).json({ error: 'Invalid genreId or posterId' });

  }

  try {
    await prisma.genrePosterRel.delete({
      where: { genreId_posterId: { genreId, posterId } },
    });

    return res.status(204).end();
  } catch (error) {
    return sendDatabaseError(res, error, 'Could not delete', {
      notFound: 'not found',
    });
  }
};
//#endregion
