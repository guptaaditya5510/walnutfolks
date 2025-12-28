import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { supabase } from '../lib/supabase'
import EmailModal from './EmailModal'
import './EditableChart.css'

interface EditableChartProps {
  title: string
  chartId: string
  initialData: number[]
  labels: string[]
  color: string
}

export default function EditableChart({ 
  title, 
  chartId, 
  initialData, 
  labels,
  color 
}: EditableChartProps) {
  const [data, setData] = useState(initialData)
  const [isEditing, setIsEditing] = useState(false)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [previousValues, setPreviousValues] = useState<number[] | undefined>()

  const loadUserData = async (email: string) => {
    if (!supabase) {
      console.warn('Supabase not configured. Data will not be persisted.')
      return null
    }
    
    try {
      const { data: userData, error } = await supabase
        .from('user_chart_data')
        .select('*')
        .eq('email', email)
        .eq('chart_id', chartId)
        .single()

      if (!error && userData && userData.chart_data) {
        setPreviousValues(userData.chart_data)
        setData(userData.chart_data)
        return userData.chart_data
      }
    } catch (err) {
      // No previous data
    }
    return null
  }

  useEffect(() => {
    // Check if user has saved data in localStorage
    const savedEmail = localStorage.getItem('userEmail')
    if (savedEmail) {
      setUserEmail(savedEmail)
      loadUserData(savedEmail).catch(console.error)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chartId])

  const handleEditClick = async () => {
    if (!userEmail) {
      // Check if email exists in localStorage but not in state
      const savedEmail = localStorage.getItem('userEmail')
      if (savedEmail) {
        setUserEmail(savedEmail)
        const prevData = await loadUserData(savedEmail)
        if (prevData) {
          setPreviousValues(prevData)
        }
        setIsEditing(true)
      } else {
        // Load previous values before showing modal
        setShowEmailModal(true)
      }
    } else {
      // Load previous values for this chart
      await loadUserData(userEmail)
      setIsEditing(true)
    }
  }

  const handleEmailSubmit = async (email: string) => {
    setUserEmail(email)
    localStorage.setItem('userEmail', email)
    
    // Check for previous values
    const prevData = await loadUserData(email)
    
    if (prevData) {
      setPreviousValues(prevData)
      // Show modal with previous values
      setShowEmailModal(false)
      // Ask user if they want to overwrite
      const shouldOverwrite = window.confirm(
        `You have previous values for this chart. Do you want to overwrite them?\nPrevious: ${prevData.join(', ')}\n\nClick OK to edit, Cancel to keep previous values.`
      )
      if (!shouldOverwrite) {
        setData(prevData)
        return
      }
    }
    
    setShowEmailModal(false)
    setIsEditing(true)
  }

  const handleSave = async () => {
    if (!userEmail) return

    if (!supabase) {
      alert('Supabase not configured. Please set up your environment variables.')
      return
    }

    try {
      const { error } = await supabase
        .from('user_chart_data')
        .upsert({
          email: userEmail,
          chart_id: chartId,
          chart_data: data,
          updated_at: new Date().toISOString()
        })

      if (error) throw error
      
      setIsEditing(false)
      alert('Values saved successfully!')
    } catch (err) {
      console.error('Error saving data:', err)
      alert('Error saving data. Please try again.')
    }
  }

  const handleCancel = () => {
    if (previousValues) {
      setData(previousValues)
    } else {
      setData(initialData)
    }
    setIsEditing(false)
  }

  const updateValue = (index: number, value: string) => {
    const numValue = parseFloat(value) || 0
    const newData = [...data]
    newData[index] = numValue
    setData(newData)
  }

  const chartData = labels.map((label, index) => ({
    name: label,
    value: data[index]
  }))

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h3>{title}</h3>
        {!isEditing ? (
          <button onClick={handleEditClick} className="edit-btn">
            Edit Values
          </button>
        ) : (
          <div className="edit-actions">
            <button onClick={handleSave} className="save-btn">
              Save
            </button>
            <button onClick={handleCancel} className="cancel-btn">
              Cancel
            </button>
          </div>
        )}
      </div>

      {isEditing && (
        <div className="edit-panel">
          <p>Edit values:</p>
          <div className="value-inputs">
            {labels.map((label, index) => (
              <div key={index} className="value-input-group">
                <label>{label}</label>
                <input
                  type="number"
                  value={data[index]}
                  onChange={(e) => updateValue(index, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis dataKey="name" stroke="#999" />
          <YAxis stroke="#999" />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1a1a1a', 
              border: '1px solid #333',
              color: '#e0e0e0'
            }} 
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke={color} 
            strokeWidth={2}
            dot={{ fill: color, r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>

      <EmailModal
        isOpen={showEmailModal}
        onClose={() => setShowEmailModal(false)}
        onSubmit={handleEmailSubmit}
        previousValues={previousValues}
        chartName={title}
      />
    </div>
  )
}

