import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { getAppointments, cancelAppointment } from '../api/healthcare'
import LoadingSpinner from '../components/LoadingSpinner'
import './Appointments.css'

const Appointments = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('upcoming')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message)
      setTimeout(() => setSuccessMessage(''), 5000)
    }
  }, [location])

  const { data: allAppointments, isLoading } = useQuery({
    queryKey: ['appointments'],
    queryFn: () => getAppointments(),
  })

  const cancelMutation = useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => {
      queryClient.invalidateQueries(['appointments'])
      setSuccessMessage('Appointment cancelled successfully')
      setTimeout(() => setSuccessMessage(''), 5000)
    },
  })

  const handleCancel = (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      cancelMutation.mutate(appointmentId)
    }
  }

  if (isLoading) {
    return <LoadingSpinner />
  }

  const now = new Date()
  const upcomingAppointments = allAppointments?.filter(apt => 
    new Date(apt.date) >= now && apt.status !== 'cancelled'
  ) || []

  const pastAppointments = allAppointments?.filter(apt => 
    new Date(apt.date) < now || apt.status === 'cancelled'
  ) || []

  const displayAppointments = activeTab === 'upcoming' 
    ? upcomingAppointments 
    : pastAppointments

  return (
    <div className="appointments-page">
      <div className="page-header">
        <div>
          <h1>My Appointments</h1>
          <p className="page-subtitle">Manage your upcoming and past appointments</p>
        </div>
        <button 
          onClick={() => navigate('/search')} 
          className="btn-primary"
        >
          Book New Appointment
        </button>
      </div>

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming ({upcomingAppointments.length})
        </button>
        <button
          className={`tab ${activeTab === 'past' ? 'active' : ''}`}
          onClick={() => setActiveTab('past')}
        >
          Past ({pastAppointments.length})
        </button>
      </div>

      <div className="appointments-container">
        {displayAppointments.length === 0 ? (
          <div className="empty-state">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <rect x="12" y="16" width="40" height="36" rx="4" stroke="#cbd5e0" strokeWidth="2"/>
              <path d="M20 12V20M44 12V20M12 24H52" stroke="#cbd5e0" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <p>No {activeTab} appointments</p>
            {activeTab === 'upcoming' && (
              <button onClick={() => navigate('/search')} className="btn-primary">
                Find a Doctor
              </button>
            )}
          </div>
        ) : (
          <div className="appointments-grid">
            {displayAppointments.map((appointment) => (
              <div key={appointment.id} className="appointment-card-new">
                <div className="appointment-date-badge">
                  <span className="badge-month">
                    {new Date(appointment.date).toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}
                  </span>
                  <span className="badge-day">
                    {new Date(appointment.date).getDate()}
                  </span>
                  <span className="badge-year">
                    {new Date(appointment.date).getFullYear()}
                  </span>
                </div>

                <div className="appointment-info">
                  <div className="appointment-header-row">
                    <h3>Dr. {appointment.doctorName}</h3>
                  </div>
                  <p className="appointment-specialty">{appointment.specialty}</p>

                  <div className="appointment-details-row">
                    <div className="detail-item">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <rect x="3" y="4" width="10" height="9" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M5 2V5M11 2V5M3 6.5H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      <span>
                        {new Date(appointment.date).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          month: 'long', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                      </span>
                    </div>

                    <div className="detail-item">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M8 5V8L10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      <span>{appointment.time}</span>
                    </div>

                    <div className="detail-item">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14Z" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M8 4V8L11 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      <span>{appointment.location || 'Oakland, CA'}</span>
                    </div>
                  </div>

                  {appointment.reason && (
                    <div className="appointment-reason">
                      <strong>Reason:</strong> {appointment.reason}
                    </div>
                  )}
                </div>

                {activeTab === 'upcoming' && appointment.status === 'confirmed' && (
                  <div className="appointment-actions">
                    <button
                      onClick={() => navigate('/book', { state: { reschedule: true, appointmentId: appointment.id, doctor: { id: appointment.doctorId, name: appointment.doctorName, specialty: appointment.specialty, location: appointment.location } } })}
                      className="btn-reschedule"
                    >
                      Reschedule
                    </button>
                    <button
                      onClick={() => handleCancel(appointment.id)}
                      className="btn-cancel"
                      disabled={cancelMutation.isPending}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Appointments
