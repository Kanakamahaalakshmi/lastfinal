import express from 'express';
import { z } from 'zod';
import { prisma } from '../index.js';

const router = express.Router();

// Validation schemas
const personalityResultSchema = z.object({
  test_session_id: z.string(),
  student_id: z.string().optional(),
  name: z.string(),
  roll_no: z.string(),
  openness_score: z.number(),
  conscientiousness_score: z.number(),
  extraversion_score: z.number(),
  agreeableness_score: z.number(),
  neuroticism_score: z.number(),
  analysis_text: z.any(),
  detailed_analysis: z.any()
});

const personalityResponseSchema = z.object({
  test_session_id: z.string(),
  question_id: z.string(),
  response_value: z.number()
});

// Get all personality questions
router.get('/questions', async (req, res) => {
  try {
    const questions = await prisma.personalityQuestions.findMany({
      orderBy: { question_order: 'asc' }
    });
    res.json(questions);
  } catch (error) {
    console.error('Error fetching personality questions:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// Save personality responses
router.post('/responses', async (req, res) => {
  try {
    const responses = z.array(personalityResponseSchema).parse(req.body);
    
    const savedResponses = await prisma.personalityResponses.createMany({
      data: responses
    });

    res.status(201).json(savedResponses);
  } catch (error) {
    console.error('Error saving personality responses:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid input data',
        details: error.errors
      });
    }
    res.status(500).json({ error: 'Failed to save responses' });
  }
});

// Get personality responses by session
router.get('/responses/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const responses = await prisma.personalityResponses.findMany({
      where: { test_session_id: sessionId }
    });

    res.json(responses);
  } catch (error) {
    console.error('Error fetching personality responses:', error);
    res.status(500).json({ error: 'Failed to fetch responses' });
  }
});

// Save personality results
router.post('/results', async (req, res) => {
  try {
    const resultData = personalityResultSchema.parse(req.body);
    
    const result = await prisma.personalityResults.create({
      data: resultData
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Error saving personality results:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid input data',
        details: error.errors
      });
    }
    res.status(500).json({ error: 'Failed to save results' });
  }
});

// Get personality results
router.get('/results', async (req, res) => {
  try {
    const results = await prisma.personalityResults.findMany({
      orderBy: { created_at: 'desc' }
    });
    res.json(results);
  } catch (error) {
    console.error('Error fetching personality results:', error);
    res.status(500).json({ error: 'Failed to fetch results' });
  }
});

// Get personality result by roll number
router.get('/results/roll/:rollNo', async (req, res) => {
  try {
    const { rollNo } = req.params;
    const result = await prisma.personalityResults.findFirst({
      where: { roll_no: rollNo }
    });

    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }

    res.json(result);
  } catch (error) {
    console.error('Error fetching personality result:', error);
    res.status(500).json({ error: 'Failed to fetch result' });
  }
});

// Get personality result by session ID
router.get('/results/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const result = await prisma.personalityResults.findUnique({
      where: { test_session_id: sessionId }
    });

    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }

    res.json(result);
  } catch (error) {
    console.error('Error fetching personality result:', error);
    res.status(500).json({ error: 'Failed to fetch result' });
  }
});

export default router;
