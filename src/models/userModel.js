import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  googleId: {
    type: String,
    required: true,
    unique: true,
  },
  displayName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  profilePhoto: {
    type: String,
  },
  age: {
    type: Number,
  },
  gender: {
    type: String,
  },
  context: {
    type: String,
    default: '',
  },
  accessToken: {
    type: String,
    required: true,
  },
  refreshToken: {
    type: String,
  },
  tokenExpiry: {
    type: Date,
  },
  scopes: [{
    type: String,
  }],
  userId: {
      type: String,
      required: true,
      unique: true,
      default: function() {
          return this.googleId;
      }
  }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

export default User;