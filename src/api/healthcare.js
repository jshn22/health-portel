// Simulated API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// Store appointments in memory (in real app, this would be a database)
let appointmentsStore = []

const generateDoctors = (specialty, location) => {
  const doctors = [
    { id: '1', name: 'Sarah Johnson', specialty: 'Cardiology', location: 'New York, NY', experience: 15, available: true, nextAvailable: 'Today 3:00 PM' },
    { id: '2', name: 'Michael Chen', specialty: 'Dermatology', location: 'Los Angeles, CA', experience: 10, available: true, nextAvailable: 'Tomorrow 10:00 AM' },
    { id: '3', name: 'Emily Rodriguez', specialty: 'Pediatrics', location: 'Chicago, IL', experience: 12, available: false, nextAvailable: 'Dec 20, 2024' },
    { id: '4', name: 'James Wilson', specialty: 'Orthopedics', location: 'Houston, TX', experience: 18, available: true, nextAvailable: 'Today 4:00 PM' },
    { id: '5', name: 'Lisa Anderson', specialty: 'Neurology', location: 'Phoenix, AZ', experience: 14, available: true, nextAvailable: 'Tomorrow 2:00 PM' },
    { id: '6', name: 'David Brown', specialty: 'General Practice', location: 'Philadelphia, PA', experience: 8, available: true, nextAvailable: 'Today 11:00 AM' },
  ]

  return doctors.filter(doc => {
    const matchesSpecialty = !specialty || doc.specialty === specialty
    const matchesLocation = !location || doc.location.toLowerCase().includes(location.toLowerCase())
    return matchesSpecialty && matchesLocation
  })
}

export const searchDoctors = async ({ specialty, location }) => {
  await delay(500)
  return generateDoctors(specialty, location)
}

export const getAppointments = async () => {
  await delay(300)
  return appointmentsStore.sort((a, b) => new Date(a.date) - new Date(b.date))
}

export const getUpcomingAppointments = async () => {
  await delay(300)
  const today = new Date()
  return appointmentsStore
    .filter(apt => new Date(apt.date) >= today && apt.status !== 'cancelled')
    .sort((a, b) => new Date(a.date) - new Date(b.date))
}

export const bookAppointment = async (appointmentData) => {
  await delay(800)
  
  const { isReschedule, rescheduleAppointmentId, ...appointmentDetails } = appointmentData
  
  // Check if the time slot is already booked for this doctor (exclude current appointment if rescheduling)
  const conflictingAppointment = appointmentsStore.find(apt => 
    apt.doctorId === appointmentDetails.doctorId &&
    apt.date === appointmentDetails.date &&
    apt.time === appointmentDetails.time &&
    apt.status === 'confirmed' &&
    (!isReschedule || apt.id !== rescheduleAppointmentId)
  )
  
  if (conflictingAppointment) {
    throw new Error('This time slot is already booked. Please select another time.')
  }
  
  if (isReschedule && rescheduleAppointmentId) {
    // Find and update existing appointment
    const appointmentIndex = appointmentsStore.findIndex(apt => apt.id === rescheduleAppointmentId)
    
    if (appointmentIndex !== -1) {
      appointmentsStore[appointmentIndex] = {
        ...appointmentsStore[appointmentIndex],
        ...appointmentDetails,
        date: appointmentDetails.date,
        time: appointmentDetails.time,
        reason: appointmentDetails.reason,
        notes: appointmentDetails.notes,
        updatedAt: new Date().toISOString(),
      }
      return appointmentsStore[appointmentIndex]
    }
  }
  
  // Create new appointment if not rescheduling
  const newAppointment = {
    id: Date.now().toString(),
    ...appointmentDetails,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  }
  
  appointmentsStore.push(newAppointment)
  return newAppointment
}

export const cancelAppointment = async (appointmentId) => {
  await delay(500)
  
  const appointment = appointmentsStore.find(apt => apt.id === appointmentId)
  if (appointment) {
    appointment.status = 'cancelled'
  }
  
  return { success: true, id: appointmentId }
}

export const getVitals = async () => {
  await delay(300)
  return {
    bloodPressure: '120/80',
    heartRate: 72,
    temperature: 98.6,
    weight: 70,
    lastUpdated: new Date().toISOString(),
  }
}

export const getHealthScore = async () => {
  await delay(300)
  return 92
}

export const getMedicalRecords = async () => {
  await delay(300)
  return {
    bloodType: 'O+',
    height: '5\'10"',
    weight: '70 kg',
    bmi: '22.5',
    allergies: ['Penicillin', 'Peanuts'],
    conditions: ['Hypertension'],
    emergencyContact: {
      name: 'Jane Doe',
      relationship: 'Spouse',
      phone: '+1234567890'
    }
  }
}

export const getLabResults = async () => {
  await delay(400)
  return [
    {
      id: '1',
      testName: 'Complete Blood Count (CBC)',
      date: '2026-01-15',
      status: 'normal',
      doctor: 'Sarah Johnson',
      results: [
        { name: 'White Blood Cells', value: '7.5', unit: 'K/uL', normalRange: '4.5-11.0', status: 'normal' },
        { name: 'Red Blood Cells', value: '5.2', unit: 'M/uL', normalRange: '4.5-5.9', status: 'normal' },
        { name: 'Hemoglobin', value: '14.8', unit: 'g/dL', normalRange: '13.5-17.5', status: 'normal' },
        { name: 'Platelets', value: '250', unit: 'K/uL', normalRange: '150-400', status: 'normal' },
      ]
    },
    {
      id: '2',
      testName: 'Lipid Panel',
      date: '2026-01-10',
      status: 'abnormal',
      doctor: 'Michael Chen',
      results: [
        { name: 'Total Cholesterol', value: '220', unit: 'mg/dL', normalRange: '<200', status: 'high' },
        { name: 'LDL Cholesterol', value: '140', unit: 'mg/dL', normalRange: '<100', status: 'high' },
        { name: 'HDL Cholesterol', value: '45', unit: 'mg/dL', normalRange: '>40', status: 'normal' },
        { name: 'Triglycerides', value: '175', unit: 'mg/dL', normalRange: '<150', status: 'high' },
      ]
    }
  ]
}

export const getPrescriptions = async () => {
  await delay(300)
  return [
    {
      id: '1',
      medication: 'Lisinopril',
      dosage: '10mg, once daily',
      doctor: 'Sarah Johnson',
      prescribedDate: '2026-01-01',
      refillsRemaining: 3,
      instructions: 'Take once daily in the morning with or without food',
      status: 'active'
    },
    {
      id: '2',
      medication: 'Metformin',
      dosage: '500mg, twice daily',
      doctor: 'Michael Chen',
      prescribedDate: '2025-12-15',
      refillsRemaining: 2,
      instructions: 'Take with meals to reduce stomach upset',
      status: 'active'
    },
    {
      id: '3',
      medication: 'Atorvastatin',
      dosage: '20mg, once daily',
      doctor: 'Sarah Johnson',
      prescribedDate: '2025-11-20',
      refillsRemaining: 0,
      instructions: 'Take in the evening',
      status: 'expired'
    }
  ]
}

export const getVitalsHistory = async () => {
  await delay(300)
  return {
    bloodPressure: [
      { date: '2026-02-01', systolic: 120, diastolic: 80 },
      { date: '2026-01-15', systolic: 118, diastolic: 78 },
      { date: '2026-01-01', systolic: 122, diastolic: 82 },
      { date: '2025-12-15', systolic: 125, diastolic: 85 },
      { date: '2025-12-01', systolic: 119, diastolic: 79 },
    ],
    heartRate: [
      { date: '2026-02-01', value: 72 },
      { date: '2026-01-15', value: 70 },
      { date: '2026-01-01', value: 75 },
      { date: '2025-12-15', value: 73 },
      { date: '2025-12-01', value: 71 },
    ],
    weight: [
      { date: '2026-02-01', value: 70 },
      { date: '2026-01-15', value: 71 },
      { date: '2026-01-01', value: 72 },
      { date: '2025-12-15', value: 71.5 },
      { date: '2025-12-01', value: 73 },
    ],
    temperature: [
      { date: '2026-02-01', value: 98.6 },
      { date: '2026-01-15', value: 98.4 },
      { date: '2026-01-01', value: 98.7 },
      { date: '2025-12-15', value: 98.5 },
      { date: '2025-12-01', value: 98.6 },
    ]
  }
}