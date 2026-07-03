// ML Recommendation System
// Uses cosine similarity to recommend alumni to students based on matching skills/interests

interface StudentProfile {
  skills: string[]
  interests: string[]
}

interface AlumniProfile {
  _id: string
  name: string
  company: string
  jobRole: string
  skills: string[]
  experience: number
  linkedinUrl?: string
}

// Convert text array to word frequency vector
function createWordVector(words: string[]): Map<string, number> {
  const vector = new Map<string, number>()
  
  words.forEach(word => {
    const normalizedWord = word.toLowerCase().trim()
    if (normalizedWord) {
      vector.set(normalizedWord, (vector.get(normalizedWord) || 0) + 1)
    }
  })
  
  return vector
}

// Calculate cosine similarity between two vectors
function cosineSimilarity(vectorA: Map<string, number>, vectorB: Map<string, number>): number {
  // Get all unique terms
  const allTerms = new Set([...vectorA.keys(), ...vectorB.keys()])
  
  let dotProduct = 0
  let magnitudeA = 0
  let magnitudeB = 0
  
  allTerms.forEach(term => {
    const a = vectorA.get(term) || 0
    const b = vectorB.get(term) || 0
    
    dotProduct += a * b
    magnitudeA += a * a
    magnitudeB += b * b
  })
  
  magnitudeA = Math.sqrt(magnitudeA)
  magnitudeB = Math.sqrt(magnitudeB)
  
  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0
  }
  
  return dotProduct / (magnitudeA * magnitudeB)
}

// Calculate keyword matching score
function keywordMatchScore(studentWords: string[], alumniWords: string[]): number {
  const studentSet = new Set(studentWords.map(w => w.toLowerCase().trim()))
  const alumniSet = new Set(alumniWords.map(w => w.toLowerCase().trim()))
  
  let matches = 0
  studentSet.forEach(word => {
    if (alumniSet.has(word)) {
      matches++
    }
  })
  
  // Return ratio of matches to student's total words
  return studentSet.size > 0 ? matches / studentSet.size : 0
}

// Main recommendation function
export function getRecommendedAlumni(
  student: StudentProfile,
  alumniList: AlumniProfile[],
  topN: number = 5
): Array<AlumniProfile & { score: number; matchReason: string }> {
  // Combine student's skills and interests
  const studentProfile = [...student.skills, ...student.interests]
  const studentVector = createWordVector(studentProfile)
  
  const scoredAlumni = alumniList.map(alumni => {
    // Combine alumni skills for comparison
    const alumniProfile = [...alumni.skills]
    const alumniVector = createWordVector(alumniProfile)
    
    // Calculate cosine similarity
    const similarityScore = cosineSimilarity(studentVector, alumniVector)
    
    // Calculate keyword matching bonus
    const keywordScore = keywordMatchScore(studentProfile, alumniProfile)
    
    // Combine scores (weighted average)
    const finalScore = (similarityScore * 0.6) + (keywordScore * 0.4)
    
    // Determine match reason
    const matchingSkills = student.skills.filter(skill => 
      alumni.skills.some(aSkill => aSkill.toLowerCase().includes(skill.toLowerCase()))
    )
    
    const matchReason = matchingSkills.length > 0 
      ? `Matches your skills: ${matchingSkills.slice(0, 3).join(', ')}`
      : `Works in ${alumni.company} as ${alumni.jobRole}`
    
    return {
      ...alumni,
      score: Math.round(finalScore * 100),
      matchReason
    }
  })
  
  // Sort by score descending and return top N
  return scoredAlumni
    .sort((a, b) => b.score - a.score)
    .slice(0, topN)
}
