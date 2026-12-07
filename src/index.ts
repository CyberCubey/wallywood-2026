import 'dotenv/config';
import express from 'express';
import { resolve } from 'node:path';
import { genreRoutes } from './routes/genreRoutes.js';
import { posterRoutes } from './routes/posterRoutes.js';
import { cartLineRoutes } from './routes/cartLineRoutes.js';
import { genrePosterRelRoutes } from './routes/genrePosterRelRoutes.js';

const app = express();

// "Parse JSON" request bodies so controllers can read req.body.
app.use(express.json());
//#region Page and API routes
app.get('/', (_req, res) => res.sendFile(resolve(process.cwd(), 'index.html')));
app.get('/favicon.svg', (_req, res) => res.sendFile(resolve(process.cwd(), 'assets', 'favicon.svg')));
app.use('/api/genres', genreRoutes);
app.use('/api/posters', posterRoutes);
app.use('/api/cartlines', cartLineRoutes);
app.use('/api/genre-poster-relations', genrePosterRelRoutes);
//#endregion

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`Wallywood API running on http://localhost:${port}`);
});



