import express from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'

import { Poll } from '../models/Poll.js'
import { Vote } from '../models/Vote.js'
import { getClientIp } from '../utils/ip.js'

export const pollsRouter = express.Router()

const createPollSchema = z.object({
  question: z.string().trim().min(3).max(240),
  options: z.array(z.string().trim().min(1).max(120)).min(2).max(20),
})

const voteSchema = z.object({
  optionIndex: z.number().int().nonnegative(),
})

/**
 * @openapi
 * components:
 *   schemas:
 *     PollOption:
 *       type: object
 *       properties:
 *         _id: { type: string }
 *         text: { type: string }
 *         votes: { type: integer, minimum: 0 }
 *     Poll:
 *       type: object
 *       properties:
 *         _id: { type: string }
 *         question: { type: string }
 *         options:
 *           type: array
 *           items: { $ref: '#/components/schemas/PollOption' }
 *         createdAt: { type: string }
 *         updatedAt: { type: string }
 */

/**
 * @openapi
 * /polls:
 *   post:
 *     summary: Create a poll
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [question, options]
 *             properties:
 *               question: { type: string }
 *               options:
 *                 type: array
 *                 items: { type: string }
 *     responses:
 *       201:
 *         description: Created
 */
pollsRouter.post('/', async (req, res, next) => {
  try {
    const parsed = createPollSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message })
    }

    const poll = await Poll.create({
      question: parsed.data.question,
      options: parsed.data.options.map((text) => ({ text, votes: 0 })),
    })

    return res.status(201).json({ poll })
  } catch (err) {
    return next(err)
  }
})

/**
 * @openapi
 * /polls:
 *   get:
 *     summary: List all polls
 *     responses:
 *       200:
 *         description: OK
 */
pollsRouter.get('/', async (req, res, next) => {
  try {
    const polls = await Poll.find({})
      .sort({ createdAt: -1 })
      .select({ question: 1, options: 1, createdAt: 1 })
      .lean()

    const shaped = polls.map((p) => ({
      ...p,
      totalVotes: (p.options || []).reduce((sum, o) => sum + (o.votes || 0), 0),
    }))

    return res.json({ polls: shaped })
  } catch (err) {
    return next(err)
  }
})

/**
 * @openapi
 * /polls/{id}:
 *   get:
 *     summary: Get poll details with vote counts
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: OK
 */
pollsRouter.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid poll id' })
    }

    const poll = await Poll.findById(id).lean()
    if (!poll) return res.status(404).json({ message: 'Poll not found' })

    return res.json({ poll })
  } catch (err) {
    return next(err)
  }
})

/**
 * @openapi
 * /polls/{id}/vote:
 *   post:
 *     summary: Vote on an option (one vote per IP per poll)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [optionIndex]
 *             properties:
 *               optionIndex: { type: integer, minimum: 0 }
 *     responses:
 *       200:
 *         description: OK
 *       409:
 *         description: Already voted from this IP
 */
pollsRouter.post('/:id/vote', async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid poll id' })
    }

    const parsed = voteSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message })
    }

    const ip = getClientIp(req) || 'unknown'

    const poll = await Poll.findById(id)
    if (!poll) return res.status(404).json({ message: 'Poll not found' })

    const optionIndex = parsed.data.optionIndex
    if (optionIndex < 0 || optionIndex >= poll.options.length) {
      return res.status(400).json({ message: 'Invalid optionIndex' })
    }

    try {
      await Vote.create({ pollId: poll._id, ip })
    } catch (e) {
      if (e?.code === 11000) {
        return res.status(409).json({ message: 'Already voted from this IP' })
      }
      throw e
    }

    poll.options[optionIndex].votes += 1
    await poll.save()

    return res.json({ poll })
  } catch (err) {
    return next(err)
  }
})
