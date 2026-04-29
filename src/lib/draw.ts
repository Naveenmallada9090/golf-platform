import { supabase } from './supabase'
import { Winner } from '@/types'

export async function runMonthlyDraw(drawType: 'random' | 'algorithmic' = 'random', monthYear: string) {
  // Generate draw numbers
  const numbers = generateDrawNumbers(drawType)

  // Create draw record
  const { data: draw, error: drawError } = await supabase
    .from('draws')
    .insert({
      month_year: monthYear,
      numbers,
      draw_type: drawType,
      status: 'simulation'
    })
    .select()
    .single()

  if (drawError) throw drawError

  // Calculate prize pool (simplified - in real app, based on subscriptions)
  const totalPool = 1000 // placeholder
  const fiveMatch = totalPool * 0.4
  const fourMatch = totalPool * 0.35
  const threeMatch = totalPool * 0.25

  // Insert prize pool
  const { error: poolError } = await supabase
    .from('prize_pools')
    .insert({
      draw_id: draw.id,
      total_amount: totalPool,
      five_match_amount: fiveMatch,
      four_match_amount: fourMatch,
      three_match_amount: threeMatch
    })

  if (poolError) throw poolError

  // Find winners
  const winners = await calculateWinners(draw.id, numbers, fiveMatch, fourMatch, threeMatch)

  return { draw, winners }
}

function generateDrawNumbers(type: 'random' | 'algorithmic'): number[] {
  if (type === 'random') {
    const numbers = new Set<number>()
    while (numbers.size < 5) {
      numbers.add(Math.floor(Math.random() * 45) + 1)
    }
    return Array.from(numbers).sort((a, b) => a - b)
  } else {
    // Algorithmic: for now, same as random
    return generateDrawNumbers('random')
  }
}

async function calculateWinners(drawId: string, drawNumbers: number[], fiveMatch: number, fourMatch: number, threeMatch: number): Promise<Winner[]> {
  // Get all users with scores
  const { data: allScores, error } = await supabase
    .from('scores')
    .select('user_id, score')

  if (error) throw error

  // Group scores by user
  const userScores = new Map<string, number[]>()
  allScores?.forEach(s => {
    if (!userScores.has(s.user_id)) {
      userScores.set(s.user_id, [])
    }
    userScores.get(s.user_id)!.push(s.score)
  })

  const winners: Winner[] = []

  for (const [userId, scores] of userScores) {
    if (scores.length < 5) continue // only users with 5 scores participate

    const matches = scores.filter(score => drawNumbers.includes(score)).length

    if (matches >= 3) {
      const prizeAmount = matches === 5 ? fiveMatch : matches === 4 ? fourMatch : threeMatch

      winners.push({
        id: '', // will be set by DB
        draw_id: drawId,
        user_id: userId,
        match_type: matches as 3 | 4 | 5,
        prize_amount: prizeAmount / winners.filter(w => w.match_type === matches).length || prizeAmount, // split if multiple
        status: 'pending',
        proof_url: null,
        created_at: ''
      })
    }
  }

  // Insert winners
  if (winners.length > 0) {
    const { data, error: winnerError } = await supabase
      .from('winners')
      .insert(winners.map(w => ({
        draw_id: w.draw_id,
        user_id: w.user_id,
        match_type: w.match_type,
        prize_amount: w.prize_amount,
        status: w.status
      })))
      .select()

    if (winnerError) throw winnerError

    return data || []
  }

  return []
}

export async function publishDraw(drawId: string) {
  const { error } = await supabase
    .from('draws')
    .update({ status: 'published' })
    .eq('id', drawId)

  if (error) throw error
}