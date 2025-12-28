import { useState } from 'react'
import EditableChart from './components/EditableChart'
import SimpleChart from './components/SimpleChart'
import './App.css'

function App() {
  const [callVolumeData] = useState([
    { name: 'Mon', value: 120 },
    { name: 'Tue', value: 145 },
    { name: 'Wed', value: 98 },
    { name: 'Thu', value: 167 },
    { name: 'Fri', value: 134 },
    { name: 'Sat', value: 89 },
    { name: 'Sun', value: 76 }
  ])

  const [avgCallDurationData] = useState([
    { name: 'Mon', value: 4.2 },
    { name: 'Tue', value: 5.1 },
    { name: 'Wed', value: 3.8 },
    { name: 'Thu', value: 4.9 },
    { name: 'Fri', value: 4.5 },
    { name: 'Sat', value: 3.2 },
    { name: 'Sun', value: 2.9 }
  ])

  const [successRateData] = useState([
    { name: 'Mon', value: 87 },
    { name: 'Tue', value: 92 },
    { name: 'Wed', value: 85 },
    { name: 'Thu', value: 94 },
    { name: 'Fri', value: 89 },
    { name: 'Sat', value: 91 },
    { name: 'Sun', value: 88 }
  ])

  // Initial data for editable chart
  const initialResponseTime = [1.2, 1.5, 1.1, 1.8, 1.3, 1.4, 1.6]
  const responseTimeLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <h1>Voice Agent Analytics</h1>
          <p className="subtitle">Monitor and analyze your voice agent performance</p>
        </div>
      </header>

      <main className="main">
        <div className="container">
          <div className="charts-grid">
            <EditableChart
              title="Average Response Time (seconds)"
              chartId="response_time"
              initialData={initialResponseTime}
              labels={responseTimeLabels}
              color="#4caf50"
            />

            <SimpleChart
              title="Daily Call Volume"
              data={callVolumeData}
              color="#2196f3"
            />

            <SimpleChart
              title="Average Call Duration (minutes)"
              data={avgCallDurationData}
              color="#ff9800"
            />

            <SimpleChart
              title="Success Rate (%)"
              data={successRateData}
              color="#9c27b0"
            />
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p>Voice Agent Analytics Dashboard</p>
        </div>
      </footer>
    </div>
  )
}

export default App
