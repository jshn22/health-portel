import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getMedicalRecords, getLabResults, getPrescriptions, getVitalsHistory } from '../api/healthcare'
import LoadingSpinner from '../components/LoadingSpinner'
import './MedicalRecords.css'

const MedicalRecords = () => {
  const [activeTab, setActiveTab] = useState('overview')

  const { data: records, isLoading: loadingRecords } = useQuery({
    queryKey: ['medicalRecords'],
    queryFn: getMedicalRecords,
  })

  const { data: labResults, isLoading: loadingLabs } = useQuery({
    queryKey: ['labResults'],
    queryFn: getLabResults,
  })

  const { data: prescriptions, isLoading: loadingPrescriptions } = useQuery({
    queryKey: ['prescriptions'],
    queryFn: getPrescriptions,
  })

  const { data: vitalsHistory, isLoading: loadingVitals } = useQuery({
    queryKey: ['vitalsHistory'],
    queryFn: getVitalsHistory,
  })

  if (loadingRecords || loadingLabs || loadingPrescriptions || loadingVitals) {
    return <LoadingSpinner />
  }

  return (
    <div className="medical-records-page">
      <div className="records-header">
        <div>
          <h1>Medical Records</h1>
          <p className="records-subtitle">View your complete medical history and health information</p>
        </div>
        <button className="btn-primary">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Download Records
        </button>
      </div>

      <div className="records-tabs">
        <button
          className={`records-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`records-tab ${activeTab === 'labs' ? 'active' : ''}`}
          onClick={() => setActiveTab('labs')}
        >
          Lab Results
        </button>
        <button
          className={`records-tab ${activeTab === 'vitals' ? 'active' : ''}`}
          onClick={() => setActiveTab('vitals')}
        >
          Vitals
        </button>
        <button
          className={`records-tab ${activeTab === 'prescriptions' ? 'active' : ''}`}
          onClick={() => setActiveTab('prescriptions')}
        >
          Prescriptions
        </button>
      </div>

      <div className="records-content">
        {activeTab === 'overview' && (
          <div className="overview-section">
            <div className="overview-grid">
              <div className="info-card">
                <h3>Personal Information</h3>
                <div className="info-row">
                  <span className="info-label">Blood Type</span>
                  <span className="info-value">{records?.bloodType || 'O+'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Height</span>
                  <span className="info-value">{records?.height || '5\'10"'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Weight</span>
                  <span className="info-value">{records?.weight || '70 kg'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">BMI</span>
                  <span className="info-value">{records?.bmi || '22.5'}</span>
                </div>
              </div>

              <div className="info-card">
                <h3>Allergies</h3>
                {records?.allergies?.length > 0 ? (
                  <div className="allergies-list">
                    {records.allergies.map((allergy, index) => (
                      <div key={index} className="allergy-item">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <circle cx="8" cy="8" r="6" stroke="#ef4444" strokeWidth="1.5"/>
                          <path d="M8 5V8M8 11H8.01" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                        <span>{allergy}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-data">No known allergies</p>
                )}
              </div>

              <div className="info-card">
                <h3>Chronic Conditions</h3>
                {records?.conditions?.length > 0 ? (
                  <div className="conditions-list">
                    {records.conditions.map((condition, index) => (
                      <div key={index} className="condition-item">
                        {condition}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-data">No chronic conditions</p>
                )}
              </div>

              <div className="info-card">
                <h3>Emergency Contact</h3>
                <div className="info-row">
                  <span className="info-label">Name</span>
                  <span className="info-value">{records?.emergencyContact?.name || 'John Doe'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Relationship</span>
                  <span className="info-value">{records?.emergencyContact?.relationship || 'Spouse'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Phone</span>
                  <span className="info-value">{records?.emergencyContact?.phone || '+1234567890'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'labs' && (
          <div className="labs-section">
            <div className="section-header">
              <h2>Laboratory Results</h2>
              <span className="results-count">{labResults?.length || 0} results</span>
            </div>

            <div className="labs-list">
              {labResults?.map((lab) => (
                <div key={lab.id} className="lab-card">
                  <div className="lab-header">
                    <div>
                      <h3>{lab.testName}</h3>
                      <p className="lab-date">
                        {new Date(lab.date).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>
                    <span className={`lab-status ${lab.status}`}>{lab.status}</span>
                  </div>

                  <div className="lab-results">
                    {lab.results.map((result, index) => (
                      <div key={index} className="result-row">
                        <div className="result-info">
                          <span className="result-name">{result.name}</span>
                          <span className="result-range">Normal: {result.normalRange}</span>
                        </div>
                        <div className="result-value-container">
                          <span className={`result-value ${result.status}`}>
                            {result.value} {result.unit}
                          </span>
                          {result.status !== 'normal' && (
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                              <circle cx="8" cy="8" r="6" stroke="#ef4444" strokeWidth="1.5"/>
                              <path d="M8 5V8M8 11H8.01" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round"/>
                            </svg>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="lab-footer">
                    <span className="lab-doctor">Ordered by Dr. {lab.doctor}</span>
                    <button className="download-btn">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M8 10V2M8 10L5 7M8 10L11 7M2 14H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'vitals' && (
          <div className="vitals-section">
            <div className="section-header">
              <h2>Vitals History</h2>
              <select className="period-select">
                <option>Last 3 months</option>
                <option>Last 6 months</option>
                <option>Last year</option>
              </select>
            </div>

            <div className="vitals-grid">
              <div className="vital-card">
                <div className="vital-header">
                  <h3>Blood Pressure</h3>
                  <span className="vital-current">120/80 mmHg</span>
                </div>
                <div className="vital-chart">
                  <div className="chart-placeholder">
                    {vitalsHistory?.bloodPressure?.map((reading, index) => (
                      <div key={index} className="chart-bar" style={{ height: `${reading.systolic / 2}%` }}></div>
                    ))}
                  </div>
                </div>
                <div className="vital-history">
                  {vitalsHistory?.bloodPressure?.slice(0, 3).map((reading, index) => (
                    <div key={index} className="history-item">
                      <span className="history-date">{new Date(reading.date).toLocaleDateString()}</span>
                      <span className="history-value">{reading.systolic}/{reading.diastolic}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="vital-card">
                <div className="vital-header">
                  <h3>Heart Rate</h3>
                  <span className="vital-current">72 bpm</span>
                </div>
                <div className="vital-chart">
                  <div className="chart-placeholder">
                    {vitalsHistory?.heartRate?.map((reading, index) => (
                      <div key={index} className="chart-bar" style={{ height: `${reading.value / 1.5}%` }}></div>
                    ))}
                  </div>
                </div>
                <div className="vital-history">
                  {vitalsHistory?.heartRate?.slice(0, 3).map((reading, index) => (
                    <div key={index} className="history-item">
                      <span className="history-date">{new Date(reading.date).toLocaleDateString()}</span>
                      <span className="history-value">{reading.value} bpm</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="vital-card">
                <div className="vital-header">
                  <h3>Weight</h3>
                  <span className="vital-current">70 kg</span>
                </div>
                <div className="vital-chart">
                  <div className="chart-placeholder">
                    {vitalsHistory?.weight?.map((reading, index) => (
                      <div key={index} className="chart-bar" style={{ height: `${reading.value}%` }}></div>
                    ))}
                  </div>
                </div>
                <div className="vital-history">
                  {vitalsHistory?.weight?.slice(0, 3).map((reading, index) => (
                    <div key={index} className="history-item">
                      <span className="history-date">{new Date(reading.date).toLocaleDateString()}</span>
                      <span className="history-value">{reading.value} kg</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="vital-card">
                <div className="vital-header">
                  <h3>Temperature</h3>
                  <span className="vital-current">98.6°F</span>
                </div>
                <div className="vital-chart">
                  <div className="chart-placeholder">
                    {vitalsHistory?.temperature?.map((reading, index) => (
                      <div key={index} className="chart-bar" style={{ height: `${reading.value - 90}%` }}></div>
                    ))}
                  </div>
                </div>
                <div className="vital-history">
                  {vitalsHistory?.temperature?.slice(0, 3).map((reading, index) => (
                    <div key={index} className="history-item">
                      <span className="history-date">{new Date(reading.date).toLocaleDateString()}</span>
                      <span className="history-value">{reading.value}°F</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'prescriptions' && (
          <div className="prescriptions-section">
            <div className="section-header">
              <h2>Prescriptions</h2>
              <span className="results-count">{prescriptions?.length || 0} active</span>
            </div>

            <div className="prescriptions-list">
              {prescriptions?.map((prescription) => (
                <div key={prescription.id} className="prescription-card">
                  <div className="prescription-header">
                    <div>
                      <h3>{prescription.medication}</h3>
                      <p className="prescription-dosage">{prescription.dosage}</p>
                    </div>
                    <span className={`prescription-status ${prescription.status}`}>
                      {prescription.status}
                    </span>
                  </div>

                  <div className="prescription-details">
                    <div className="detail-row">
                      <span className="detail-label">Prescribed by</span>
                      <span className="detail-value">Dr. {prescription.doctor}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Date Prescribed</span>
                      <span className="detail-value">
                        {new Date(prescription.prescribedDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Refills Remaining</span>
                      <span className="detail-value">{prescription.refillsRemaining}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Instructions</span>
                      <span className="detail-value">{prescription.instructions}</span>
                    </div>
                  </div>

                  <div className="prescription-actions">
                    <button className="btn-refill">Request Refill</button>
                    <button className="btn-download">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M8 10V2M8 10L5 7M8 10L11 7M2 14H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MedicalRecords
