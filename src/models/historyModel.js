import mongoose from 'mongoose';

const historySchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true,
    },
    query: {
        type: String,
        required: true,
    },
    answer: {
        type: String,
        required: true,
    },
    contextIds: {
        type: [String],
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

const History = mongoose.model('History', historySchema, 'history');

export default History;