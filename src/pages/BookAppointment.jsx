import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { bookAppointment, searchDoctors, getAppointments } from '../api/healthcare'
import { useAuth } from '../contexts/AuthContext'
import './BookAppointment.css'

const BookAppointment = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  
  const preselectedDoctor = location.state?.doctor
  const isReschedule = location.state?.reschedule
  const rescheduleAppointmentId = location.state?.appointmentId

  const [step, setStep] = useState(preselectedDoctor ? 2 : 1)
  const [selectedDoctor, setSelectedDoctor] = useState(preselectedDoctor || null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTime, setSelectedTime] = useState(null)
  const [formData, setFormData] = useState({
    reason: '',
    notes: '',
  })
  const [bookingError, setBookingError] = useState('')

  const { data: doctors, isLoading } = useQuery({
    queryKey: ['doctors'],
    queryFn: () => searchDoctors({ specialty: '', location: '' }),
    enabled: !preselectedDoctor,
  })

  const { data: existingAppointments } = useQuery({
    queryKey: ['appointments'],
    queryFn: getAppointments,
  })

  const mutation = useMutation({
    mutationFn: bookAppointment,
    onSuccess: () => {
      queryClient.invalidateQueries(['appointments'])
      const message = isReschedule ? 'Appointment rescheduled successfully!' : 'Appointment booked successfully!'
      navigate('/appointments', { state: { message } })
    },
    onError: (error) => {
      setBookingError(error.message)
    }
  })

  // Generate next 30 days
  const getAvailableDates = () => {
    const dates = []
    const today = new Date()
    
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() + i)
      dates.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        date: date.getDate(),
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        fullDate: date.toISOString().split('T')[0]
      })
    }
    
    return dates
  }

  const availableDates = getAvailableDates()

  // Generate time slots (9 AM to 5 PM, every 3 hours)
  const timeSlots = [
    '9:00 AM',
    '12:00 PM', 
    '3:00 PM',
    '6:00 PM'
  ]

  // Check if a time slot is already booked
  const isTimeSlotBooked = (time) => {
    if (!selectedDoctor || !selectedDate) return false
    
    return existingAppointments?.some(apt => 
      apt.doctorId === selectedDoctor.id &&
      apt.date === selectedDate.fullDate &&
      apt.time === time &&
      apt.status === 'confirmed'
    )
  }

  const reasons = [
    'Regular Checkup',
    'Follow-up Visit',
    'New Patient Consultation',
    'Urgent Care',
    'Lab Results Review',
    'Prescription Refill'
  ]

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    } else {
      navigate(-1)
    }
  }

  const handleNext = () => {
    if (step === 1 && !selectedDoctor) {
      alert('Please select a doctor')
      return
    }
    if (step === 2 && !selectedDate) {
      alert('Please select a date')
      return
    }
    if (step === 3 && !selectedTime) {
      alert('Please select a time')
      return
    }
    setStep(step + 1)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setBookingError('')
    
    if (!formData.reason) {
      setBookingError('Please select a reason for visit')
      return
    }

    mutation.mutate({
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      specialty: selectedDoctor.specialty,
      location: selectedDoctor.location,
      date: selectedDate.fullDate,
      time: selectedTime,
      reason: formData.reason,
      notes: formData.notes,
      patientId: user.id,
      patientName: user.name,
      isReschedule,
      rescheduleAppointmentId,
    })
  }

  return (
    <div className="booking-page-new">
      <div className="booking-container">
        <button onClick={handleBack} className="back-button">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M12 4L6 10L12 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back
        </button>

        <div className="booking-main">
          <h1>{isReschedule ? 'Reschedule Appointment' : 'Book an Appointment'}</h1>
          <p className="booking-desc">
            {isReschedule ? 'Select a new date and time for your appointment' : 'Follow the steps to schedule your visit'}
          </p>

          <div className="progress-steps">
            <div className={`progress-step ${step >= 1 ? 'completed' : ''}`}>
              <div className="step-circle">
                {step > 1 ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M13 4L6 11L3 8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <span>1</span>
                )}
              </div>
              <span className="step-label">Select Doctor</span>
            </div>

            <div className={`progress-step ${step >= 2 ? 'completed' : ''} ${step === 2 ? 'active' : ''}`}>
              <div className="step-circle">
                {step > 2 ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M13 4L6 11L3 8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <rect x="3" y="4" width="10" height="9" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M6 2V5M10 2V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                )}
              </div>
              <span className="step-label">Choose Date</span>
            </div>

            <div className={`progress-step ${step >= 3 ? 'completed' : ''} ${step === 3 ? 'active' : ''}`}>
              <div className="step-circle">
                {step > 3 ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M13 4L6 11L3 8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M8 5V8L10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                )}
              </div>
              <span className="step-label">Select Time</span>
            </div>

            <div className={`progress-step ${step >= 4 ? 'completed' : ''} ${step === 4 ? 'active' : ''}`}>
              <div className="step-circle">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M4 2H12V14H4V2Z" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M6 5H10M6 8H10M6 11H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <span className="step-label">Details</span>
            </div>
          </div>

          <div className="step-content">
            {step === 1 && (
              <div className="step-section">
                <h2>Select a Doctor</h2>
                {isLoading ? (
                  <div className="loading-state">Loading doctors...</div>
                ) : (
                  <div className="doctors-grid">
                    {doctors?.map((doctor) => (
                      <div
                        key={doctor.id}
                        className={`doctor-card-option ${selectedDoctor?.id === doctor.id ? 'selected' : ''}`}
                        onClick={() => setSelectedDoctor(doctor)}
                      >
                        <div className="doctor-avatar-new">
                          {doctor.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <h3>Dr. {doctor.name}</h3>
                        <p className="doctor-specialty">{doctor.specialty}</p>
                        <p className="doctor-location">{doctor.location}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="step-section">
                <h2>Choose a Date</h2>
                <p className="step-subtitle">Available dates for Dr. {selectedDoctor?.name}</p>
                <div className="dates-grid">
                  {availableDates.slice(0, 12).map((date) => (
                    <div
                      key={date.fullDate}
                      className={`date-card ${selectedDate?.fullDate === date.fullDate ? 'selected' : ''}`}
                      onClick={() => setSelectedDate(date)}
                    >
                      <span className="date-day">{date.day}</span>
                      <span className="date-number">{date.date}</span>
                      <span className="date-month">{date.month}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="step-section">
                <h2>Select a Time</h2>
                <p className="step-subtitle">Available time slots for {selectedDate?.day}, {selectedDate?.month} {selectedDate?.date}</p>
                <div className="time-grid">
                  {timeSlots.map((slot) => {
                    const isBooked = isTimeSlotBooked(slot)
                    return (
                      <button
                        key={slot}
                        type="button"
                        className={`time-slot-new ${selectedTime === slot ? 'selected' : ''} ${isBooked ? 'booked' : ''}`}
                        onClick={() => !isBooked && setSelectedTime(slot)}
                        disabled={isBooked}
                      >
                        {slot}
                        {isBooked && <span className="booked-label">Booked</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="step-section">
                <h2>Appointment Details</h2>
                <form onSubmit={handleSubmit}>
                  <div className="form-group-new">
                    <label>Reason for Visit *</label>
                    <select
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      required
                    >
                      <option value="">Select a reason</option>
                      {reasons.map((reason) => (
                        <option key={reason} value={reason}>{reason}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group-new">
                    <label>Additional Notes (Optional)</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Any additional information you'd like to share..."
                      rows="4"
                    />
                  </div>

                  <div className="summary-box">
                    <h3>Appointment Summary</h3>
                    <div className="summary-row">
                      <span>Doctor:</span>
                      <span>Dr. {selectedDoctor?.name}</span>
                    </div>
                    <div className="summary-row">
                      <span>Specialty:</span>
                      <span>{selectedDoctor?.specialty}</span>
                    </div>
                    <div className="summary-row">
                      <span>Date:</span>
                      <span>{selectedDate?.day}, {selectedDate?.month} {selectedDate?.date}</span>
                    </div>
                    <div className="summary-row">
                      <span>Time:</span>
                      <span>{selectedTime}</span>
                    </div>
                    <div className="summary-row">
                      <span>Location:</span>
                      <span>{selectedDoctor?.location}</span>
                    </div>
                  </div>

                  {bookingError && (
                    <div className="error-message">
                      {bookingError}
                    </div>
                  )}

                  <div className="button-group">
                    <button type="button" onClick={handleBack} className="btn-secondary-new">
                      Previous
                    </button>
                    <button type="submit" className="btn-primary-new" disabled={mutation.isPending}>
                      {mutation.isPending ? 'Booking...' : 'Confirm Booking'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {step < 4 && (
              <div className="button-group">
                <button onClick={handleBack} className="btn-secondary-new">
                  Previous
                </button>
                <button onClick={handleNext} className="btn-primary-new">
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookAppointment
