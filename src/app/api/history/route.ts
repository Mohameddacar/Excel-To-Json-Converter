import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { data, error } = await supabase
      .from('conversion_history')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch conversion history' },
        { status: 500 }
      )
    }

    // Transform data to match expected format
    const transformedData = data?.map(item => ({
      id: item.id,
      fileName: item.file_name,
      jsonOutput: item.json_output,
      rowCount: item.row_count,
      createdAt: item.created_at
    })) || []

    return NextResponse.json(transformedData)
  } catch (error) {
    console.error('Error fetching history:', error)
    return NextResponse.json(
      { error: 'Failed to fetch conversion history' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { fileName, jsonOutput, rowCount } = await request.json()

    if (!fileName || !jsonOutput || rowCount === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('conversion_history')
      .insert({
        user_id: user.id,
        file_name: fileName,
        json_output: jsonOutput,
        row_count: rowCount
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { error: 'Failed to save conversion history' },
        { status: 500 }
      )
    }

    // Transform response to match expected format
    const transformedData = {
      id: data.id,
      fileName: data.file_name,
      jsonOutput: data.json_output,
      rowCount: data.row_count,
      createdAt: data.created_at
    }

    return NextResponse.json(transformedData)
  } catch (error) {
    console.error('Error saving history:', error)
    return NextResponse.json(
      { error: 'Failed to save conversion history' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (id) {
      // Delete specific item (only if it belongs to the user)
      const { error } = await supabase
        .from('conversion_history')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) {
        console.error('Supabase error:', error)
        return NextResponse.json(
          { error: 'Failed to delete conversion history item' },
          { status: 500 }
        )
      }
    } else {
      // Clear all user's history
      const { error } = await supabase
        .from('conversion_history')
        .delete()
        .eq('user_id', user.id)

      if (error) {
        console.error('Supabase error:', error)
        return NextResponse.json(
          { error: 'Failed to clear conversion history' },
          { status: 500 }
        )
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting history:', error)
    return NextResponse.json(
      { error: 'Failed to delete conversion history' },
      { status: 500 }
    )
  }
}