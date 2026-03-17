  import mongoose from 'mongoose';

  const slotSchema = new mongoose.Schema({
    startTime:    { type: Date, required: true },
    endTime:      { type: Date, required: true },
    purpose:      { type: String, required: true, trim: true },
    description:  { type: String, trim: true },
    maxStudents:  { type: Number, required: true },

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

  const facultySchema = new mongoose.Schema({
    // Auth
    email:          { type: String, required: true, unique: true, trim: true },
    name:           { type: String, required: true, trim: true },
    password:       { type: String, required: true },

    // Profile Completion
    department:     { type: String, default: null },
    cabinNumber:    { type: String, default: null },
    academicBlock:  { type: String, default: null },
    profilePicture: { type: String, default: null },

    isProfileComplete: { type: Boolean, default: false },

    // Slots nested
    slots: [slotSchema]

  }, { timestamps: true });

  export default mongoose.model('Faculty', facultySchema);
