import mongoose from 'mongoose'

const voteSchema = new mongoose.Schema(
  {
    pollId: { type: mongoose.Schema.Types.ObjectId, ref: 'Poll', required: true },
    ip: { type: String, required: true },
  },
  { timestamps: true }
)

voteSchema.index({ pollId: 1, ip: 1 }, { unique: true })

export const Vote = mongoose.model('Vote', voteSchema)
