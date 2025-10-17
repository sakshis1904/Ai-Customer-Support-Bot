import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import apiRoutes from './routes/api.js';

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '200kb' }));

app.use('/api', apiRoutes);

app.get('/', (req, res) => res.send('AI Customer Support Bot API'));
export default app;
