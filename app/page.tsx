// Landing Page for Alumni Connect

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  GraduationCap,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Briefcase,
  Search,
  Shield,
  LogIn,
} from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-primary" />
            <span className="font-semibold text-lg">Alumni Connect</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button>
                <LogIn className="w-4 h-4 mr-2" />
                Sign In
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 lg:py-32">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl lg:text-6xl font-bold tracking-tight text-balance">
            Connect with Alumni for
            <span className="text-primary"> Career Growth</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
            A platform where students can connect with alumni for mentorship, internships, referrals, and career guidance. Build meaningful relationships that last a lifetime.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login">
              <Button size="lg" className="w-full sm:w-auto">
                Student Login
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Alumni Login
              </Button>
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Contact your administrator if you need an account
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-y border-border bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Why Alumni Connect?</h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              Our platform bridges the gap between students seeking guidance and alumni willing to mentor.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-card">
              <CardHeader>
                <Search className="w-10 h-10 text-primary mb-2" />
                <CardTitle>Find Alumni</CardTitle>
                <CardDescription>
                  Search and discover alumni by company, skills, or domain of expertise.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-card">
              <CardHeader>
                <Sparkles className="w-10 h-10 text-accent mb-2" />
                <CardTitle>Smart Matching</CardTitle>
                <CardDescription>
                  Our ML-powered system recommends alumni based on your skills and interests.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-card">
              <CardHeader>
                <MessageSquare className="w-10 h-10 text-primary mb-2" />
                <CardTitle>Direct Messaging</CardTitle>
                <CardDescription>
                  Connect and chat directly with alumni for personalized guidance.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-card">
              <CardHeader>
                <Shield className="w-10 h-10 text-accent mb-2" />
                <CardTitle>Secure Platform</CardTitle>
                <CardDescription>
                  Your data is protected with secure authentication and privacy controls.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">How It Works</h2>
            <p className="mt-4 text-muted-foreground">
              Get started in three simple steps
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="font-semibold text-lg mb-2">Get Your Account</h3>
              <p className="text-muted-foreground text-sm">
                Your administrator will create your account with your details and credentials.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="font-semibold text-lg mb-2">Discover Alumni</h3>
              <p className="text-muted-foreground text-sm">
                Browse alumni or get AI-powered recommendations based on your profile.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="font-semibold text-lg mb-2">Connect & Grow</h3>
              <p className="text-muted-foreground text-sm">
                Send mentorship requests, chat with alumni, and accelerate your career.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* For Students & Alumni Section */}
      <section className="border-y border-border bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 lg:grid-cols-2">
            <Card className="bg-card">
              <CardHeader>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <GraduationCap className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">For Students</CardTitle>
                <CardDescription className="text-base">
                  Unlock opportunities and get guidance from experienced professionals
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 mt-1 text-primary shrink-0" />
                    <span>Get personalized alumni recommendations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 mt-1 text-primary shrink-0" />
                    <span>Request mentorship from industry experts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 mt-1 text-primary shrink-0" />
                    <span>Get referrals for internships and jobs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 mt-1 text-primary shrink-0" />
                    <span>Learn from real-world experiences</span>
                  </li>
                </ul>
                <Link href="/login">
                  <Button className="mt-6">Student Login</Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardHeader>
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                  <Briefcase className="w-6 h-6 text-accent" />
                </div>
                <CardTitle className="text-2xl">For Alumni</CardTitle>
                <CardDescription className="text-base">
                  Give back to your community and shape the next generation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 mt-1 text-accent shrink-0" />
                    <span>Share your expertise and experiences</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 mt-1 text-accent shrink-0" />
                    <span>Mentor motivated students</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 mt-1 text-accent shrink-0" />
                    <span>Build your professional network</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 mt-1 text-accent shrink-0" />
                    <span>Help students with career guidance</span>
                  </li>
                </ul>
                <Link href="/login">
                  <Button variant="secondary" className="mt-6">Alumni Login</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            Log in to Alumni Connect and take the first step towards building meaningful professional relationships.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login">
              <Button size="lg">
                Sign In Now
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-primary" />
              <span className="font-semibold">Alumni Connect</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/login" className="hover:text-foreground transition-colors">
                Sign In
              </Link>
              <Link href="/setup" className="hover:text-foreground transition-colors">
                Admin Setup
              </Link>
            </div>
            <p className="text-sm text-muted-foreground">
              {new Date().getFullYear()} Alumni Connect. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
