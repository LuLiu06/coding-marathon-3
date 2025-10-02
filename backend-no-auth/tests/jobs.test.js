require ('dotenv').config();
const request=require('supertest');
const mongoose=require('mongoose');
const app=require("../app");
const Job=require("../models/jobModel");

describe('API V1 /api/jobs',()=>{
    beforeAll(async()=>{
        const uri=process.env.TEST_MONGO_URI || 'mongodb://localhost:27017/coding-marathon3-test';
        await mongoose.connect(uri);
    });
    
    afterEach(async()=>{
        await Job.deleteMany();
    });

    afterAll(async()=>{
        await mongoose.connection.db.dropDatabase();
        await mongoose.disconnect();
    });

    it ('should create a job and retrieve it',async()=>{
        const payload={
            title:'Frontend Developer',
            type:'Full-time',
            description:'Build UI with React',
            company:{
                name: 'Awesome Co',
                contactEmail: 'hr@awesome.co',
                contactPhone: '12345678'
            },
            location: 'Helsinki',
            salary: 4000,
            experienceLevel: 'Entry',
            requirements: ['React', 'CSS', 'JS']
        };

        const createRes=await request(app)
          .post('/api/jobs')
          .send(payload);
        
        expect (createRes.statusCode).toBe(201);
        expect(createRes.body._id).toBeDefined();
        expect(createRes.body.title).toBe(payload.title);

        const listRes=await request(app).get('/api/jobs');

        expect(listRes.statusCode).toBe(200);
        expect(Array.isArray(listRes.body)).toBe(true);
        expect(listRes.body.length).toBe(1);
        expect(listRes.body[0].title).toBe(payload.title);
    });
});