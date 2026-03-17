import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  // Auth
  email:          { type: String, required: true, unique: true, trim: true },
  name:           { type: String, required: true, trim: true },
  password:       { type: String, required: true },

  // Profile Completion
  department:     { type: String, default: null },
  branch:         { type: String, default: null },
  semester:       { type: Number, default: null },
  profilePicture: { type: String, default: null },

  isProfileComplete: { type: Boolean, default: false },

  // Bookings
  bookedSlots: [
    {
      slotId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Slot' },
      facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
      startTime: { type: Date },
      endTime:   { type: Date },
    }
  ]

}, { timestamps: true });

export default mongoose.model('Student', studentSchema);
