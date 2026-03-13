import cookieParser from 'cookie-parser';
import 'dotenv/config';
import express from 'express';
import { connectDB } from './src/config/db.js';
import { routes } from './src/routes/index.routes.js';
import cors from 'cors';

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: 'http://localhost:5173', // Vite default port
    credentials: true,
  })
);
app.use('/api', routes);
const PORT = process.env.PORT;
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`servidor corriendo en el puerto ${PORT}`);
    });
  } catch (error) {
    process.exit(1);
  }
};
startServer();
