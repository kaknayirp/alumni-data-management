// lib/internship.ts
// Helper functions for the internships collection

import { getDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export interface Internship {
  _id?: ObjectId;
  title: string;
  company: string;
  location?: string;
  description: string;
  eligibility?: string;
  deadline?: Date;
  applyLink?: string;
  postedBy: string; // alumni user id
  createdAt?: Date;
  updatedAt?: Date;
}

// Create a new internship
export async function createInternship(data: Omit<Internship, 'createdAt' | 'updatedAt' | '_id'>): Promise<Internship> {
  const db = await getDatabase();
  const collection = db.collection<Internship>('internships');
  const now = new Date();
  const doc: Internship = { ...data, createdAt: now, updatedAt: now };
  const result = await collection.insertOne(doc);
  return { ...doc, _id: result.insertedId };
}

// Get all internships (public)
export async function getInternships(): Promise<Internship[]> {
  const db = await getDatabase();
  const collection = db.collection<Internship>('internships');
  return collection.find({}).sort({ createdAt: -1 }).toArray();
}

// Get internships for a specific alumni
export async function getInternshipsByAlumni(alumniId: string): Promise<Internship[]> {
  const db = await getDatabase();
  const collection = db.collection<Internship>('internships');
  return collection.find({ postedBy: alumniId }).sort({ createdAt: -1 }).toArray();
}

// Update an internship (only by owner)
export async function updateInternship(id: string, alumniId: string, updates: Partial<Internship>) {
  const db = await getDatabase();
  const collection = db.collection<Internship>('internships');
  const result = await collection.updateOne({ _id: new ObjectId(id), postedBy: alumniId }, { $set: { ...updates, updatedAt: new Date() } });
  return result.modifiedCount > 0;
}

// Delete an internship (only by owner)
export async function deleteInternship(id: string, alumniId: string) {
  const db = await getDatabase();
  const collection = db.collection<Internship>('internships');
  const result = await collection.deleteOne({ _id: new ObjectId(id), postedBy: alumniId });
  return result.deletedCount > 0;
}
