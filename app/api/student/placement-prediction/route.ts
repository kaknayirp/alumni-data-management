// Student Placement Probability Classifier API Route
import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function GET() {
  try {
    const currentUser = await getCurrentUser()

    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    if (currentUser.role !== 'student') {
      return NextResponse.json(
        { error: 'Only students can check placement probability' },
        { status: 403 }
      )
    }

    const db = await getDatabase()
    const usersCollection = db.collection('users')

    const student = await usersCollection.findOne({ 
      _id: new ObjectId(currentUser.userId) 
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Student profile not found' },
        { status: 404 }
      )
    }

    // Extract features. Set defaults to undefined to check completeness.
    const { cgpa, internships, projects, backlogs, skills = [] } = student

    const isProfileComplete = 
      cgpa !== undefined && cgpa !== null &&
      internships !== undefined && internships !== null &&
      projects !== undefined && projects !== null &&
      backlogs !== undefined && backlogs !== null

    if (!isProfileComplete) {
      return NextResponse.json({
        isComplete: false,
        message: 'Please complete your academic profile (CGPA, Internships, Projects, and Backlogs) to calculate placement probability.'
      })
    }

    // Feature values
    const numCgpa = Number(cgpa)
    const numInternships = Number(internships)
    const numProjects = Number(projects)
    const numBacklogs = Number(backlogs)

    // Logistic Regression prediction algorithm
    // z = beta_0 + beta_1*CGPA + beta_2*Internships + beta_3*Projects + beta_4*Backlogs
    const intercept = -4.0
    const wCgpa = 0.6
    const wInternships = 0.8
    const wProjects = 0.4
    const wBacklogs = -1.2

    const z = intercept + (wCgpa * numCgpa) + (wInternships * numInternships) + (wProjects * numProjects) + (wBacklogs * numBacklogs)
    const probability = 1 / (1 + Math.exp(-z))
    const percentage = Math.round(probability * 100)

    // Classify risk level
    let riskLevel = 'medium'
    if (percentage >= 70) {
      riskLevel = 'high_probability'
    } else if (percentage < 45) {
      riskLevel = 'low_probability'
    }

    // Generate actionable recommendations/tips
    const recommendations: string[] = []

    if (numBacklogs > 0) {
      recommendations.push(
        'Clear your active backlogs immediately. Most recruitment processes enforce a strict zero-active-backlogs criteria.'
      )
    }

    if (numCgpa < 7.0) {
      recommendations.push(
        'Focus on upgrading your CGPA in the upcoming semester. A CGPA of 7.0 or higher is typically the minimum cutoff for major recruiters.'
      )
    }

    if (numInternships === 0) {
      recommendations.push(
        'Apply for internships or freelance gigs. Having at least 1 real-world internship increases your placement odds by up to 2.2x.'
      )
    }

    if (numProjects < 2) {
      recommendations.push(
        'Build at least 2 comprehensive, end-to-end projects. Adding them to GitHub and your resume provides tangible proof of your coding competence.'
      )
    }

    if (skills.length < 3) {
      recommendations.push(
        'Expand your core tech stack. Add specific programming languages and frameworks (e.g., Python, SQL, React) to pass resume-filtering algorithms.'
      )
    }

    // Default recommendation if profile is already excellent
    if (recommendations.length === 0) {
      recommendations.push(
        'Your profile looks strong! Schedule mock interviews with senior alumni to refine your system design and communication skills.'
      )
      recommendations.push(
        'Stay updated with competitive coding challenges (LeetCode/HackerRank) to excel in technical assessments.'
      )
    }

    return NextResponse.json({
      isComplete: true,
      probability: percentage,
      riskLevel,
      features: {
        cgpa: numCgpa,
        internships: numInternships,
        projects: numProjects,
        backlogs: numBacklogs,
      },
      recommendations
    })

  } catch (error) {
    console.error('Placement prediction error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
