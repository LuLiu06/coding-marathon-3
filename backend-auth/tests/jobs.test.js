require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const Job = require('../models/jobModel');
const User = require('../models/userModel');

let token; // 

describe('API V2 /api/jobs (with auth)', () => {
  beforeAll(async () => {
    const uri = process.env.TEST_MONGO_URI;
    await mongoose.connect(uri);
  });

  beforeEach(async () => {
    
    await Job.deleteMany();
    await User.deleteMany();

    
    const signupRes = await request(app)
      .post('/api/users/signup')
      .send({
        name: 'Test User',
        username: 'testuser',
        password: 'password123',
        phone_number: '1234567890',
        gender: 'other',
        date_of_birth: '2000-01-01',
        membership_status: 'basic',
        bio: 'Just a test user.',
        address: 'Espoo'  
      });
    token = signupRes.body.token;
   
    
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('should create a job with valid token', async () => {
    const payload = {
      title: 'Backend Developer',
      type: 'Full-time',
      description: 'Build APIs using Node.js',
      company: {
        name: 'Tech Co',
        contactEmail: 'hr@tech.co',
        contactPhone: '5551234'
      },
      location: 'Espoo',
      salary: 4500,
      experienceLevel: 'Mid',
      requirements: ['Node.js', 'MongoDB', 'REST']
    };

    const createRes = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send(payload);

    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.title).toBe('Backend Developer');
  });

  it('should not allow creating job without token', async () => {
    const payload = {
      title: 'Unauthorized Job',
      type: 'Part-time',
      description: 'Should fail',
      company: {
        name: 'Hack Co',
        contactEmail: 'bad@hack.co',
        contactPhone: '0000000'
      },
      location: 'Nowhere',
      salary: 0,
      experienceLevel: 'Entry',
      requirements: ['None']
    };

    const res = await request(app)
      .post('/api/jobs')
      .send(payload);

    expect(res.statusCode).toBe(401); // Unauthorized
  });

  it('should return list of jobs', async () => {
   
    await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'QA Engineer',
        type: 'Contract',
        description: 'Test apps',
        company: {
          name: 'Test Corp',
          contactEmail: 'qa@test.com',
          contactPhone: '111222333'
        },
        location: 'Remote',
        salary: 3000,
        experienceLevel: 'Entry',
        requirements: ['Testing', 'Jest']
      });

    
    const res = await request(app)
      .get('/api/jobs');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe('QA Engineer');
  });
});
