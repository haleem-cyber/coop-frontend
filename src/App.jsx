import { useEffect, useState } from 'react'
import Dashboard from './components/Dashboard.jsx'
import LandingPage from './components/LandingPage.jsx'
import MemberPortal from './components/MemberPortal.jsx'
import OnboardingPage from './components/OnboardingPage.jsx'
import PlatformAdmin from './components/PlatformAdmin.jsx'
import PricingCallPage from './components/PricingCallPage.jsx'
import { loadTenant, saveTenant } from './utils/tenantStorage.js'
import './App.css'

function currentRoute() {
  if (window.location.pathname === '/onboarding') return 'onboarding'
  if (window.location.pathname === '/dashboard') return 'dashboard'
  if (window.location.pathname === '/member-portal') return 'member-portal'
  if (window.location.pathname === '/platform-admin') return 'platform-admin'
  if (window.location.pathname === '/pricing-call') return 'pricing-call'
  return 'landing'
}

export default function App() {
  const [route, setRoute] = useState(currentRoute)
  const [tenant, setTenant] = useState(loadTenant)

  useEffect(() => {
    const handleHistory = () => setRoute(currentRoute())
    window.addEventListener('popstate', handleHistory)
    return () => window.removeEventListener('popstate', handleHistory)
  }, [])

  const navigate = (pathname) => {
    window.history.pushState({}, '', pathname)
    setRoute(currentRoute())
    window.scrollTo(0, 0)
  }

  const createWorkspace = (newTenant) => {
    if (!saveTenant(newTenant)) return false
    setTenant(newTenant)
    navigate('/dashboard')
    return true
  }

  const updateTenant = (nextTenant) => {
    if (!saveTenant(nextTenant)) return false
    setTenant(nextTenant)
    return true
  }

  if (route === 'onboarding') {
    return <OnboardingPage onBack={() => navigate('/')} onCreateWorkspace={createWorkspace} />
  }

  if (route === 'platform-admin') {
    return <PlatformAdmin tenant={tenant} onBack={() => navigate('/dashboard')} onUpdateTenant={updateTenant} />
  }

  if (route === 'member-portal') {
    return <MemberPortal tenant={tenant} onBack={() => navigate('/')} />
  }

  if (route === 'pricing-call') {
    return <PricingCallPage tenant={tenant} onBack={() => navigate('/')} />
  }

  if (route === 'dashboard') {
    return <Dashboard tenant={tenant} onUpdateTenant={updateTenant} onHome={() => navigate('/')} onPlatformAdmin={() => navigate('/platform-admin')} />
  }

  return <LandingPage onGetStarted={() => navigate('/onboarding')} onPreview={() => navigate('/dashboard')} onMemberPortal={() => navigate('/member-portal')} onPricing={() => navigate('/pricing-call')} />
}
