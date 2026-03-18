import { Router } from 'express'
import cassoRouter from './casso.routes.js'

const apiRouter = Router()

apiRouter.use(cassoRouter)

export default apiRouter
