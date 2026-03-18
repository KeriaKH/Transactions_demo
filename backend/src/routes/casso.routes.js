import { Router } from 'express'
import { createSession, getTransactions,createGrantToken, getAccessToken, logoutSession } from '../controllers/casso.controller.js'

const cassoRouter = Router()

cassoRouter.post('/casso/session', createSession)
cassoRouter.get('/casso', getTransactions)
cassoRouter.post('/casso/grant-token', createGrantToken)
cassoRouter.post('/casso/exchange-token', getAccessToken)
cassoRouter.post('/casso/logout', logoutSession)

export default cassoRouter
