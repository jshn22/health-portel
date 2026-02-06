import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import './Profile.css'

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showNotificationModal, setShowNotificationModal] = useState(false)
  const [showPrivacyModal, setShowPrivacyModal] = useState(false)
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    dateOfBirth: user?.dateOfBirth || '',
    address: user?.address || '',
  })
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    appointmentReminders: true,
    healthTips: true,
  })
  
  const [successMessage, setSuccessMessage] = useState('')
  const [error, setError] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    })
  }

  const handleNotificationChange = (e) => {
    setNotificationSettings({
      ...notificationSettings,
      [e.target.name]: e.target.checked
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!formData.name || formData.name.length < 3) {
      setError('Name must be at least 3 characters')
      return
    }

    if (!formData.email || !formData.email.includes('@')) {
      setError('Please enter a valid email')
      return
    }

    try {
      updateProfile(formData)
      setIsEditing(false)
      setSuccessMessage('Profile updated successfully')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError('Failed to update profile')
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setPasswordError('')

    if (passwordData.newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters')
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }

    const result = await changePassword(passwordData.currentPassword, passwordData.newPassword)
    
    if (result.success) {
      setSuccessMessage('Password changed successfully')
      setShowPasswordModal(false)
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setTimeout(() => setSuccessMessage(''), 3000)
    } else {
      setPasswordError(result.error)
    }
  }

  const handleNotificationSubmit = (e) => {
    e.preventDefault()
    // In a real app, this would call an API
    setSuccessMessage('Notification preferences updated')
    setShowNotificationModal(false)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const handlePrivacySubmit = (e) => {
    e.preventDefault()
    // In a real app, this would call an API
    setSuccessMessage('Privacy settings updated')
    setShowPrivacyModal(false)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      dateOfBirth: user?.dateOfBirth || '',
      address: user?.address || '',
    })
    setIsEditing(false)
    setError('')
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>My Profile</h1>
        <p className="profile-subtitle">Manage your personal information</p>
      </div>

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {error && (
        <div className="error-message">{error}</div>
      )}

      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-card-header">
            <h2>Personal Information</h2>
            {!isEditing && (
              <button onClick={() => setIsEditing(true)} className="btn-edit">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M11.333 2.00004C11.5081 1.82494 11.716 1.68605 11.9447 1.59129C12.1735 1.49653 12.4187 1.44775 12.6663 1.44775C12.914 1.44775 13.1592 1.49653 13.3879 1.59129C13.6167 1.68605 13.8246 1.82494 13.9997 2.00004C14.1748 2.17513 14.3137 2.383 14.4084 2.61178C14.5032 2.84055 14.552 3.08575 14.552 3.33337C14.552 3.58099 14.5032 3.82619 14.4084 4.05497C14.3137 4.28374 14.1748 4.49161 13.9997 4.66671L5.33301 13.3334L1.99967 14.3334L2.99967 11L11.333 2.00004Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="form-group">
              <label htmlFor="dateOfBirth">Date of Birth</label>
              <input
                id="dateOfBirth"
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>

            <div className="form-group">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                disabled={!isEditing}
                rows="3"
                placeholder="Enter your address"
              />
            </div>

            {isEditing && (
              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
                <button type="button" onClick={handleCancel} className="btn-secondary">
                  Cancel
                </button>
              </div>
            )}
          </form>
        </div>

        <div className="profile-card">
          <h2>Medical Information</h2>
          <div className="medical-info">
            <div className="info-item">
              <span className="label">Blood Group:</span>
              <span className="value">O+</span>
            </div>
            <div className="info-item">
              <span className="label">Height:</span>
              <span className="value">5'10"</span>
            </div>
            <div className="info-item">
              <span className="label">Weight:</span>
              <span className="value">70 kg</span>
            </div>
            <div className="info-item">
              <span className="label">Allergies:</span>
              <span className="value">None reported</span>
            </div>
            <div className="info-item">
              <span className="label">Emergency Contact:</span>
              <span className="value">+1234567890</span>
            </div>
          </div>
        </div>

        <div className="profile-card">
          <h2>Account Settings</h2>
          <div className="settings-list">
            <button className="setting-item" onClick={() => setShowPasswordModal(true)}>
              <div className="setting-info">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <rect x="5" y="9" width="10" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M7 9V6C7 4.34315 8.34315 3 10 3C11.6569 3 13 4.34315 13 6V9" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
                <div>
                  <h4>Change Password</h4>
                  <p>Update your password regularly</p>
                </div>
              </div>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            <button className="setting-item" onClick={() => setShowNotificationModal(true)}>
              <div className="setting-info">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M15 7C15 5.67392 14.4732 4.40215 13.5355 3.46447C12.5979 2.52678 11.3261 2 10 2C8.67392 2 7.40215 2.52678 6.46447 3.46447C5.52678 4.40215 5 5.67392 5 7C5 13 2 15 2 15H18C18 15 15 13 15 7Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M11.73 18C11.5542 18.3031 11.3019 18.5547 10.9982 18.7295C10.6946 18.9044 10.3504 18.9965 10 18.9965C9.64964 18.9965 9.30541 18.9044 9.00179 18.7295C8.69818 18.5547 8.44583 18.3031 8.27002 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <div>
                  <h4>Notification Preferences</h4>
                  <p>Manage your notification settings</p>
                </div>
              </div>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            <button className="setting-item" onClick={() => setShowPrivacyModal(true)}>
              <div className="setting-info">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 2L3 5V9C3 13.55 6.84 17.74 10 18C13.16 17.74 17 13.55 17 9V5L10 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <div>
                  <h4>Privacy Settings</h4>
                  <p>Control your data and privacy</p>
                </div>
              </div>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Change Password</h2>
              <button className="modal-close" onClick={() => {
                setShowPasswordModal(false)
                setPasswordError('')
                setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
              }}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label htmlFor="currentPassword">Current Password</label>
                <input
                  id="currentPassword"
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <input
                  id="newPassword"
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                />
              </div>
              
              {passwordError && (
                <div className="error-message modal-error">{passwordError}</div>
              )}
              
              <div className="modal-actions">
                <button type="button" onClick={() => {
                  setShowPasswordModal(false)
                  setPasswordError('')
                  setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
                }} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notification Preferences Modal */}
      {showNotificationModal && (
        <div className="modal-overlay" onClick={() => setShowNotificationModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Notification Preferences</h2>
              <button className="modal-close" onClick={() => setShowNotificationModal(false)}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            <form onSubmit={handleNotificationSubmit}>
              <div className="toggle-group">
                <label className="toggle-item">
                  <div className="toggle-info">
                    <h4>Email Notifications</h4>
                    <p>Receive updates via email</p>
                  </div>
                  <input
                    type="checkbox"
                    name="emailNotifications"
                    checked={notificationSettings.emailNotifications}
                    onChange={handleNotificationChange}
                    className="toggle-checkbox"
                  />
                </label>

                <label className="toggle-item">
                  <div className="toggle-info">
                    <h4>SMS Notifications</h4>
                    <p>Receive text message alerts</p>
                  </div>
                  <input
                    type="checkbox"
                    name="smsNotifications"
                    checked={notificationSettings.smsNotifications}
                    onChange={handleNotificationChange}
                    className="toggle-checkbox"
                  />
                </label>

                <label className="toggle-item">
                  <div className="toggle-info">
                    <h4>Appointment Reminders</h4>
                    <p>Get reminded about upcoming appointments</p>
                  </div>
                  <input
                    type="checkbox"
                    name="appointmentReminders"
                    checked={notificationSettings.appointmentReminders}
                    onChange={handleNotificationChange}
                    className="toggle-checkbox"
                  />
                </label>

                <label className="toggle-item">
                  <div className="toggle-info">
                    <h4>Health Tips</h4>
                    <p>Receive daily health tips</p>
                  </div>
                  <input
                    type="checkbox"
                    name="healthTips"
                    checked={notificationSettings.healthTips}
                    onChange={handleNotificationChange}
                    className="toggle-checkbox"
                  />
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowNotificationModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Preferences
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Privacy Settings Modal */}
      {showPrivacyModal && (
        <div className="modal-overlay" onClick={() => setShowPrivacyModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Privacy Settings</h2>
              <button className="modal-close" onClick={() => setShowPrivacyModal(false)}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            <form onSubmit={handlePrivacySubmit}>
              <div className="privacy-options">
                <div className="privacy-item">
                  <h4>Data Sharing</h4>
                  <p>Control how your data is shared with healthcare providers</p>
                  <select className="privacy-select">
                    <option value="all">Share with all providers</option>
                    <option value="selected">Share with selected providers only</option>
                    <option value="none">Don't share</option>
                  </select>
                </div>

                <div className="privacy-item">
                  <h4>Medical History Visibility</h4>
                  <p>Who can view your medical history</p>
                  <select className="privacy-select">
                    <option value="all">All healthcare providers</option>
                    <option value="primary">Primary care provider only</option>
                    <option value="none">Private</option>
                  </select>
                </div>

                <div className="privacy-item">
                  <h4>Account Deletion</h4>
                  <p>Permanently delete your account and all associated data</p>
                  <button type="button" className="btn-danger">
                    Delete Account
                  </button>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowPrivacyModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile
