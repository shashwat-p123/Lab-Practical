import express from 'express';
import { requestLogger } from './middlewares/logger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import userRoutes from './routes/userRoutes.js';
import authRoutes from './routes/authRoutes.js';
import indexRoutes from './routes/indexRoutes.js';

const app = express();

app.use(express.json());
app.use(requestLogger);

app.use('/', indexRoutes);
app.use('/', authRoutes);
app.use('/users', userRoutes);

app.use((req, res, next) => {
    const err = new Error("Route Not Found");
    err.status = 404;
    next(err);
});

app.use(errorHandler);

export default app;
