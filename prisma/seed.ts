import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { prisma } from '../src/prisma.js';

// read one of the sample JSON files from the data folder like genre.json for data and information
function readData<T>(file: string): T {
  const path = resolve(process.cwd(), 'data', file);
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

//#region seed-data
type SeedUser = {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  isActive: boolean;
};

type SeedGenre = { id: number; title: string; slug: string; createdAt: string; updatedAt: string };
type SeedPoster = {
  id: number;
  name: string;
  slug: string;

  description: string | null;
  image: string | null;
  width: number | null;
  height: number | null;

  price: number;
  stock: number;

  createdAt: string;
  updatedAt: string;

};


type SeedRelation = { genreId: number; posterId: number };
type SeedCartLine = { id: number; userId: number; posterId: number; quantity: number; createdAt: string };
// had some help from AI involving errors.

const users = readData<SeedUser[]>('user.json');
const genres = readData<SeedGenre[]>('genre.json');
const posters = readData<SeedPoster[]>('poster.json');
const relations = readData<SeedRelation[]>('genrePosterRel.json');
const cartLines = readData<SeedCartLine[]>('cartlines.json');
//#endregion


//#region save data
const seed = async () => {
  await prisma.$transaction([
    prisma.cartLine.deleteMany(),
    prisma.genrePosterRel.deleteMany(),
    prisma.poster.deleteMany(),
    prisma.genre.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  // only use fields that exist in the User model
  await prisma.user.createMany({
    data: users.map(({ id, firstname, lastname, email, isActive }) => ({
      id,
      firstname,
      lastname,
      email,
      isActive,
    })),
  }

);

  await prisma.genre.createMany({
    data: genres.map((genre) => ({
      ...genre,

      createdAt: new Date(genre.createdAt),
      updatedAt: new Date(genre.updatedAt),
    })),
  });

  await prisma.poster.createMany({
    data: posters.map((poster) => ({
      ...poster,
      createdAt: new Date(poster.createdAt),
      updatedAt: new Date(poster.updatedAt),
    })),
  });

  await prisma.genrePosterRel.createMany({ data: relations });

  await prisma.cartLine.createMany({
    data: cartLines.map((line) => ({ ...line, createdAt: new Date(line.createdAt) })),
  });
};

seed()
  .then(async () => {
    console.log('Wallywood data seeded');
    await prisma.$disconnect();
  })

  
  .catch(async (error) => {
    console.error('Could not seed Wallywood data:', error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
//#endregion
