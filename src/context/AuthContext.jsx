import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem('restaurant-user') || 'null')
  } catch (error) {
    console.error('Could not restore the staff session.', error)
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser)
  // useEffect(() => {
  //   const handleSessionExpired = () => setUser(null)
  //   window.addEventListener('restaurant-session-expired', handleSessionExpired)
  //   return () => window.removeEventListener('restaurant-session-expired', handleSessionExpired)
  // }, [])

  const value = useMemo(() => ({
    user,
    signIn(nextUser) {
      localStorage.setItem('restaurant-user', JSON.stringify(nextUser))
      setUser(nextUser)
    },
    signOut() {
      localStorage.removeItem('restaurant-user')
      setUser(null)
    },
  }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
