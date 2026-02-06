import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { searchDoctors } from '../api/healthcare'
import LoadingSpinner from '../components/LoadingSpinner'
import './Search.css'

const Search = () => {
  const [specialty, setSpecialty] = useState('')
  const [location, setLocation] = useState('')
  const navigate = useNavigate()

  const { data: doctors, isLoading } = useQuery({
    queryKey: ['doctors', specialty, location],
    queryFn: () => searchDoctors({ specialty, location }),
  })

  const handleBookAppointment = (doctor) => {
    navigate('/book', { state: { doctor } })
  }

  return (
    <div className="search-page">
      <h1>Find a Doctor</h1>

      <div className="search-filters">
        <div className="filter-group">
          <label htmlFor="specialty">Specialty</label>
          <select
            id="specialty"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
          >
            <option value="">All Specialties</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Dermatology">Dermatology</option>
            <option value="Neurology">Neurology</option>
            <option value="Pediatrics">Pediatrics</option>
            <option value="Orthopedics">Orthopedics</option>
            <option value="General Practice">General Practice</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="location">Location</label>
          <input
            id="location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City or ZIP code"
          />
        </div>
      </div>

      {isLoading && <LoadingSpinner />}

      {!isLoading && doctors && (
        <div className="doctors-list">
          {doctors.length === 0 ? (
            <div className="empty-state">
              <p>No doctors found matching your criteria</p>
            </div>
          ) : (
            doctors.map((doctor) => (
              <div key={doctor.id} className="doctor-card">
                <div className="doctor-info">
                  <h3>Dr. {doctor.name}</h3>
                  <p className="specialty">{doctor.specialty}</p>
                  <p className="location">{doctor.location}</p>
                  <p className="experience">{doctor.experience} years experience</p>
                  
                  <div className="availability">
                    <span className={`status ${doctor.available ? 'available' : 'unavailable'}`}>
                      {doctor.available ? 'Available' : 'Busy'}
                    </span>
                    {doctor.nextAvailable && (
                      <span className="next-slot">Next: {doctor.nextAvailable}</span>
                    )}
                  </div>
                </div>

                <div className="doctor-actions">
                  <button 
                    onClick={() => handleBookAppointment(doctor)}
                    className="btn-primary"
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default Search
