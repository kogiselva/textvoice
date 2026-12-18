import mongoose from 'mongoose';

const speechHistorySchema = new mongoose.Schema(
  {
    textPreview: {
      type: String,
      required: true,
      maxlength: 200,
    },
    charCount: {
      type: Number,
      required: true,
      min: 1,
      max: 5000,
    },
    language: {
      type: String,
      required: true,
      trim: true,
    },
    voice: {
      type: String,
      required: true,
      trim: true,
    },
    provider: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const SpeechHistory =
  mongoose.models.SpeechHistory ||
  mongoose.model('SpeechHistory', speechHistorySchema);
