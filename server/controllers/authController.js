import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }
    
    const user = await User.create({ name, email, password });
    
    res.status(201).json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, isProfileComplete: user.isProfileComplete },
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    res.json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, isProfileComplete: user.isProfileComplete },
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
