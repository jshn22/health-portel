import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('healthcare_user')
    const token = localStorage.getItem('healthcare_token')
    
    if (storedUser && token) {
      const userData = JSON.parse(storedUser)
      setUser(userData)
      setIsAuthenticated(true)
    }
    setLoading(false)
  }, [])

  const signup = async (userData) => {
    const { name, email, password, phone, dateOfBirth } = userData

    // Validation
    if (!name || name.length < 3) {
      return { success: false, error: 'Name must be at least 3 characters' }
    }

    if (!email || !email.includes('@')) {
      return { success: false, error: 'Please enter a valid email' }
    }

    if (!password || password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters' }
    }

    // Check if user already exists
    const existingUsers = JSON.parse(localStorage.getItem('healthcare_users') || '[]')
    const userExists = existingUsers.find(u => u.email === email)

    if (userExists) {
      return { success: false, error: 'Email already registered' }
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      phone: phone || '',
      dateOfBirth: dateOfBirth || '',
      createdAt: new Date().toISOString(),
    }

    // Store password separately (in real app, this would be hashed on backend)
    const userWithPassword = {
      ...newUser,
      password
    }

    existingUsers.push(userWithPassword)
    localStorage.setItem('healthcare_users', JSON.stringify(existingUsers))

    // Auto login after signup
    const token = btoa(`${email}:${Date.now()}`)
    localStorage.setItem('healthcare_user', JSON.stringify(newUser))
    localStorage.setItem('healthcare_token', token)
    
    setUser(newUser)
    setIsAuthenticated(true)

    return { success: true }
  }

  const login = async (email, password) => {
    // Validation
    if (!email || !password) {
      return { success: false, error: 'Please enter email and password' }
    }

    // Check credentials
    const existingUsers = JSON.parse(localStorage.getItem('healthcare_users') || '[]')
    const user = existingUsers.find(u => u.email === email && u.password === password)

    if (!user) {
      return { success: false, error: 'Invalid email or password' }
    }

    // Remove password from user object before storing
    const { password: _, ...userWithoutPassword } = user

    const token = btoa(`${email}:${Date.now()}`)
    localStorage.setItem('healthcare_user', JSON.stringify(userWithoutPassword))
    localStorage.setItem('healthcare_token', token)
    
    setUser(userWithoutPassword)
    setIsAuthenticated(true)

    return { success: true }
  }

  const logout = () => {
    localStorage.removeItem('healthcare_user')
    localStorage.removeItem('healthcare_token')
    setUser(null)
    setIsAuthenticated(false)
  }

  const updateProfile = (updates) => {
    const updatedUser = { ...user, ...updates }
    localStorage.setItem('healthcare_user', JSON.stringify(updatedUser))
    
    // Update in users list too
    const existingUsers = JSON.parse(localStorage.getItem('healthcare_users') || '[]')
    const userIndex = existingUsers.findIndex(u => u.id === user.id)
    if (userIndex !== -1) {
      existingUsers[userIndex] = { ...existingUsers[userIndex], ...updates }
      localStorage.setItem('healthcare_users', JSON.stringify(existingUsers))
    }
    
    setUser(updatedUser)
  }

  const changePassword = async (currentPassword, newPassword) => {
    const existingUsers = JSON.parse(localStorage.getItem('healthcare_users') || '[]')
    const userIndex = existingUsers.findIndex(u => u.id === user.id)
    
    if (userIndex === -1) {
      return { success: false, error: 'User not found' }
    }

    const userAccount = existingUsers[userIndex]
    
    // Verify current password
    if (userAccount.password !== currentPassword) {
      return { success: false, error: 'Current password is incorrect' }
    }

    // Update password
    existingUsers[userIndex].password = newPassword
    localStorage.setItem('healthcare_users', JSON.stringify(existingUsers))
    
    return { success: true }
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      loading, 
      login,
      signup, 
      logout, 
      updateProfile,
      changePassword
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
