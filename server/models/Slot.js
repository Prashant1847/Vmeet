import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema({
  startTime:    { type: Date, required: true },
  endTime:      { type: Date, required: true },
  purpose:      { type: String, required: true, trim: true },
  description:  { type: String, trim: true },
  maxStudents:  { type: Number, required: true },
  facultyId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },

  enrolledStudents: [
    {
      studentId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
      name:           { type: String },
      profilePicture: { type: String },
      branch:         { type: String },
      semester:       { type: Number },
    }
  ],

  isFull: { type: Boolean, default: false },

}, { timestamps: true });

export default mongoose.model('Slot', slotSchema);
