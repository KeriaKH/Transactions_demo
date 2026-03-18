import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import apiRouter from './src/routes/index.js'
import { closeMongo, connectMongo } from './src/config/mongo.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use(cookieParser())

app.use('/api', apiRouter)

app.use('/api', (_req, res) => {
  res.status(404).json({ ok: false, message: 'API route not found' })
})

const startServer = async () => {
  try {
    await connectMongo()

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

process.on('SIGINT', async () => {
  await closeMongo()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await closeMongo()
  process.exit(0)
})

startServer()
