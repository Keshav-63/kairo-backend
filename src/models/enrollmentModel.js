import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    audioPath: {
        type: String,
    },
    embedding: {
        type: Array,
    },
}, { timestamps: true });

// Compound index to ensure a user can't enroll the same name twice
enrollmentSchema.index({ userId: 1, name: 1 }, { unique: true });

const Enrollment = mongoose.model('Enrollment', enrollmentSchema, 'enrollments');

export default Enrollment;