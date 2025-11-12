import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    // Test Supabase connection
    const { data, error } = await supabase.from('conversion_history').select('count')
    
    if (error) {
      return NextResponse.json({ 
        error: 'Supabase connection failed', 
        details: error.message,
        env: {
          url: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'set' : 'not set',
          key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'set' : 'not set'
        }
      }, { status: 500 })
    }

    return NextResponse.json({ 
      message: 'Supabase connection successful',
      data: data,
      env: {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'set' : 'not set',
        key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'set' : 'not set'
      }
    })
  } catch (error) {
    return NextResponse.json({ 
      error: 'Test failed', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}