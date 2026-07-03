// app/api/internships/route.ts
// Handles GET (list all internships) and POST (create new internship) for alumni

import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createInternship, getInternships } from '@/lib/internship';

export async function GET(_request: NextRequest) {
  try {
    const internships = await getInternships();
    return NextResponse.json({ internships });
  } catch (error) {
    console.error('Error fetching internships:', error);
    return NextResponse.json({ error: 'Failed to fetch internships' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'alumni') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const newInternship = await createInternship({
      title: body.title,
      company: body.company,
      location: body.location,
      description: body.description,
      eligibility: body.eligibility,
      deadline: body.deadline ? new Date(body.deadline) : undefined,
      applyLink: body.applyLink,
      postedBy: user.userId,
    });
    return NextResponse.json({ internship: newInternship }, { status: 201 });
  } catch (error) {
    console.error('Error creating internship:', error);
    return NextResponse.json({ error: 'Failed to create internship' }, { status: 500 });
  }
}
