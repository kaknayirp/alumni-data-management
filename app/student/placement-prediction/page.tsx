// Student Placement Probability Page
'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, TrendingUp, AlertTriangle, CheckCircle, Lightbulb, BookOpen, Briefcase, Code, FileX } from 'lucide-react'
import Link from 'next/link'

interface PredictionData {
  isComplete: boolean
  message?: string
  probability?: number
  riskLevel?: string
  features?: {
    cgpa: number
    internships: number
    projects: number
    backlogs: number
  }
  recommendations?: string[]
}

export default function PlacementPredictionPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<PredictionData | null>(null)

  useEffect(() => {
    fetchPrediction()
  }, [])

  const fetchPrediction = async () => {
    try {
      const res = await fetch('/api/student/placement-prediction')
      if (res.ok) {
        const result = await res.json()
        setData(result)
      }
    } catch (error) {
      console.error('Error fetching placement prediction:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    )
  }

  // Profile not completed state
  if (data && !data.isComplete) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            Placement Predictor
          </h1>
          <p className="text-muted-foreground">
            Analyze your profile using our placement classification engine
          </p>
        </div>

        <Card className="border-warning/30 bg-warning/5">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-8 w-8 text-warning" />
              <div>
                <CardTitle>Academic Profile Incomplete</CardTitle>
                <CardDescription>We need more details to run our predictive classifier.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {data.message || 'Please complete your academic profile with details like CGPA, internships, projects, and active backlogs to calculate your placement probability.'}
            </p>
            <div className="pt-2">
              <Button asChild>
                <Link href="/student/profile">Update Academic Profile</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Successful prediction state
  const prob = data?.probability || 0
  const features = data?.features
  const recommendations = data?.recommendations || []

  // Dynamic status styling
  let ringColor = 'stroke-success'
  let textColor = 'text-success'
  let tierName = 'High Probability'
  let tierDesc = 'Excellent placement readiness. Your profile has strong academic and project credentials.'

  if (prob < 45) {
    ringColor = 'stroke-destructive'
    textColor = 'text-destructive'
    tierName = 'Low Probability'
    tierDesc = 'Critical placement readiness. We recommend reviewing the feedback below to clear hurdles and boost your employability.'
  } else if (prob < 70) {
    ringColor = 'stroke-warning'
    textColor = 'text-warning'
    tierName = 'Medium Probability'
    tierDesc = 'Moderate placement readiness. Enhancing your profile can significantly improve your odds.'
  }

  // Calculate SVG dash offset (radius = 50, circumference = 2 * PI * 50 = 314.16)
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (prob / 100) * circumference

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-primary" />
          Placement Predictor
        </h1>
        <p className="text-muted-foreground">
          Calculated using a supervised logistic regression classifier based on historical alumni stats
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Gauge card */}
        <Card className="md:col-span-1 flex flex-col justify-between">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-lg">Placement Odds</CardTitle>
            <CardDescription>Model Likelihood</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center pb-6">
            {/* SVG Progress Circle */}
            <div className="relative w-40 h-40">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                {/* Background circle */}
                <circle
                  className="stroke-muted"
                  strokeWidth="8"
                  fill="transparent"
                  r={radius}
                  cx="60"
                  cy="60"
                />
                {/* Progress circle */}
                <circle
                  className={`transition-all duration-1000 ease-in-out ${ringColor}`}
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  r={radius}
                  cx="60"
                  cy="60"
                />
              </svg>
              {/* Percentage label in middle */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{prob}%</span>
                <span className={`text-xs font-semibold uppercase ${textColor}`}>{tierName.split(' ')[0]}</span>
              </div>
            </div>

            <div className="text-center mt-4">
              <h3 className={`font-semibold text-lg ${textColor}`}>{tierName}</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-[200px] mx-auto">
                {tierDesc}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Feature stats cards */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Academic & Career Profile Metrics</CardTitle>
            <CardDescription>Features used by the classifier model</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {/* CGPA */}
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
              <div className="p-2 rounded-full bg-blue-500/10 text-blue-500">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Cumulative GPA</p>
                <p className="font-semibold text-lg">{features?.cgpa.toFixed(2)} / 10</p>
              </div>
            </div>

            {/* Internships */}
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
              <div className="p-2 rounded-full bg-green-500/10 text-green-500">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Internships Completed</p>
                <p className="font-semibold text-lg">{features?.internships}</p>
              </div>
            </div>

            {/* Projects */}
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
              <div className="p-2 rounded-full bg-amber-500/10 text-amber-500">
                <Code className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Projects Completed</p>
                <p className="font-semibold text-lg">{features?.projects}</p>
              </div>
            </div>

            {/* Backlogs */}
            <div className={`flex items-center gap-3 p-3 rounded-lg border ${features && features.backlogs > 0 ? 'bg-destructive/5 border-destructive/20' : 'bg-card'}`}>
              <div className={`p-2 rounded-full ${features && features.backlogs > 0 ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'}`}>
                <FileX className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Active Backlogs</p>
                <p className={`font-semibold text-lg ${features && features.backlogs > 0 ? 'text-destructive' : ''}`}>{features?.backlogs}</p>
              </div>
            </div>
          </CardContent>
          <div className="px-6 pb-6 text-right">
            <Button variant="outline" size="sm" asChild>
              <Link href="/student/profile">Update Profile Data</Link>
            </Button>
          </div>
        </Card>
      </div>

      {/* Recommendations card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            AI Career Insights & Recommendations
          </CardTitle>
          <CardDescription>Actionable advice to increase your recruitment probability</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {recommendations.map((tip, i) => (
              <li key={i} className="flex gap-3 items-start text-sm">
                {prob >= 70 ? (
                  <CheckCircle className="h-5 w-5 text-success shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
                )}
                <span className="text-muted-foreground">{tip}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
