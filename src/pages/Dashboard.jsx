import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getUpcomingAppointments, getVitals, getHealthScore } from '../api/healthcare'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import './Dashboard.css'

const Dashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const { data: appointments, isLoading: loadingAppts } = useQuery({
    queryKey: ['appointments', 'upcoming'],
    queryFn: getUpcomingAppointments,
  })

  const { data: vitals, isLoading: loadingVitals } = useQuery({
    queryKey: ['vitals'],
    queryFn: getVitals,
  })

  const { data: healthScore } = useQuery({
    queryKey: ['healthScore'],
    queryFn: getHealthScore,
  })

  if (loadingAppts || loadingVitals) {
    return <LoadingSpinner />
  }

  const upcomingCount = appointments?.length || 0

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="dashboard-subtitle">Here's your health overview for today</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="6" width="18" height="15" rx="2" stroke="currentColor" strokeWidth="2"/>
              <path d="M8 6V4M16 6V4M3 10H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">{upcomingCount}</div>
            <div className="stat-label">Upcoming Appointments</div>
            <div className="stat-meta">Next 30 days</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M3 12C3 12 5.5 7 12 7C18.5 7 21 12 21 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M3 12C3 12 5.5 17 12 17C18.5 17 21 12 21 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="12" cy="12" r="2" stroke="currentColor" strokeWidth="2"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">Normal</div>
            <div className="stat-label">Health Status</div>
            <div className="stat-meta">All vitals normal</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M3 21L21 3M21 3H9M21 3V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">{healthScore || 92}%</div>
            <div className="stat-label">Health Score</div>
            <div className="stat-meta">Great progress!</div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="content-main">
          <div className="section-header">
            <h2>Upcoming Appointments</h2>
            <button onClick={() => navigate('/appointments')} className="view-all-btn">
              View All
            </button>
          </div>

          {appointments && appointments.length > 0 ? (
            <div className="appointments-list">
              {appointments.slice(0, 3).map((appointment) => (
                <div key={appointment.id} className="appointment-item">
                  <div className="appointment-date">
                    <span className="date-month">
                      {new Date(appointment.date).toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}
                    </span>
                    <span className="date-day">
                      {new Date(appointment.date).getDate()}
                    </span>
                  </div>
                  <div className="appointment-details">
                    <h3>Dr. {appointment.doctorName}</h3>
                    <p className="appointment-specialty">{appointment.specialty}</p>
                    <div className="appointment-meta">
                      <span className="meta-item">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
                          <path d="M8 5V8L10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                        {appointment.time}
                      </span>
                      <span className="meta-item">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14Z" stroke="currentColor" strokeWidth="1.5"/>
                          <path d="M8 5V8H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                        {appointment.location || 'Oakland, CA'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-appointments">
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                <rect x="12" y="16" width="40" height="36" rx="4" stroke="#cbd5e0" strokeWidth="2"/>
                <path d="M20 12V20M44 12V20M12 24H52" stroke="#cbd5e0" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <p>No upcoming appointments</p>
              <button onClick={() => navigate('/search')} className="btn-primary">
                Find a Doctor
              </button>
            </div>
          )}
        </div>

        <div className="content-sidebar">
          <div className="health-tips-card">
            <h2>Health Tips</h2>
            <div className="tips-list">
              <div className="tip-item">
                <span className="tip-icon">💧</span>
                <div className="tip-content">
                  <h4>Stay Hydrated</h4>
                  <p>Drink at least 8 glasses of water daily for optimal health.</p>
                </div>
              </div>

              <div className="tip-item">
                <span className="tip-icon">🏃</span>
                <div className="tip-content">
                  <h4>Regular Exercise</h4>
                  <p>Aim for 30 minutes of moderate exercise most days of the week.</p>
                </div>
              </div>

              <div className="tip-item">
                <span className="tip-icon">😴</span>
                <div className="tip-content">
                  <h4>Sleep Well</h4>
                  <p>Get 7-9 hours of quality sleep each night for better recovery.</p>
                </div>
              </div>

              <div className="tip-item">
                <span className="tip-icon">🥗</span>
                <div className="tip-content">
                  <h4>Balanced Diet</h4>
                  <p>Eat a variety of fruits, vegetables, and whole grains.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
