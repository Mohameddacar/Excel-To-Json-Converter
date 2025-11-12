'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { supabase } from '@/lib/supabase'

export default function SupabaseTest() {
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'success' | 'error'>('testing')
  const [message, setMessage] = useState<string>('Testing connection...')
  const [details, setDetails] = useState<any>(null)

  useEffect(() => {
    testConnection()
  }, [])

  const testConnection = async () => {
    try {
      const { data, error } = await supabase.from('conversion_history').select('count')
      
      if (error) {
        setConnectionStatus('error')
        setMessage(`Connection failed: ${error.message}`)
        setDetails({ error: error, envVars: checkEnvVars() })
      } else {
        setConnectionStatus('success')
        setMessage('Connection successful!')
        setDetails({ data: data, envVars: checkEnvVars() })
      }
    } catch (err) {
      setConnectionStatus('error')
      setMessage(`Unexpected error: ${err instanceof Error ? err.message : 'Unknown error'}`)
      setDetails({ error: err })
    }
  }

  const checkEnvVars = () => ({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL ? '✓ Set' : '✗ Missing',
    key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✓ Set' : '✗ Missing'
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-2xl mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Supabase Connection Test
              <Badge variant={connectionStatus === 'success' ? 'default' : connectionStatus === 'error' ? 'destructive' : 'secondary'}>
                {connectionStatus}
              </Badge>
            </CardTitle>
            <CardDescription>
              Testing the connection to your Supabase database
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="font-medium">{message}</p>
            </div>
            
            {details && (
              <div className="space-y-2">
                <h4 className="font-medium">Details:</h4>
                <pre className="p-4 bg-slate-100 rounded text-sm overflow-x-auto">
                  {JSON.stringify(details, null, 2)}
                </pre>
              </div>
            )}
            
            <Button onClick={testConnection} className="w-full">
              Test Again
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}