import mongoose from 'mongoose'

const optionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    votes: { type: Number, required: true, default: 0, min: 0 },
  },
  { _id: true }
)

const pollSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    options: { type: [optionSchema], required: true },
  },
  { timestamps: true }
)

export const Poll = mongoose.model('Poll', pollSchema)
