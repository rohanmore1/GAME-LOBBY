import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Suspense, lazy, useMemo } from 'react'
import Header from './components/Header'
import ImageSlider from './components/ImageSlider'
import Footer from './components/Footer'
import GamingPlatform from './components/GamingPlatform'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AuthenticationErrorPage from './components/AuthenticationErrorPage'
import './components/shared.css'
import { EnhancedAuthProvider } from './components/Aviator2D/contexts/EnhancedAuthContext'

// Lazy load game components
const HeliXGame = lazy(() => import('./components/HeliXGame'))
const Aviator3DGame = lazy(() => import('./components/Aviator3DGame'))
const BlastoffGame = lazy(() => import('./components/BlastoffGame'))
const Aviator2DGame = lazy(() => import('./components/Aviator2DGame'))
const PushpaGame = lazy(() => import('./components/PushpaGame'))

// Reusable loading component
const GameLoadingFallback = ({ gameName }: { gameName: string }) => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#1a1a1a', color: 'white', fontSize: '18px' }}>Loading {gameName}...</div>
)

// Main App Content Component
function AppContent() {
  const { showErrorPage } = useAuth();

  // Memoize the lobby component to prevent unnecessary re-renders
  const LobbyComponent = useMemo(() => (
    <div className="app">
      <Header />
      <ImageSlider />
      <GamingPlatform />
      <Footer />
    </div>
  ), []);

  // Memoize error page handlers to prevent unnecessary re-renders
  const errorPageHandlers = useMemo(() => ({
    onRetry: () => window.location.reload(),
    onExit: () => window.location.href = '/'
  }), []);

  if (showErrorPage) {
    return (
      <AuthenticationErrorPage
        onRetry={errorPageHandlers.onRetry}
        onExit={errorPageHandlers.onExit}
      />
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <AuthenticationErrorPage
            onRetry={errorPageHandlers.onRetry}
            onExit={errorPageHandlers.onExit}
          />
        } />
        <Route path="/lobby" element={
          <ProtectedRoute>
            {LobbyComponent}
          </ProtectedRoute>
        } />
        <Route path="/:token/:providerId" element={
          <ProtectedRoute>
            {LobbyComponent}
          </ProtectedRoute>
        } />
        <Route path="/:token/:providerId/01" element={
          <ProtectedRoute>
            <Suspense fallback={<GameLoadingFallback gameName="HeliX Game" />}>
              <HeliXGame />
            </Suspense>
          </ProtectedRoute>
        } />
        <Route path="/:token/:providerId/02" element={
          <ProtectedRoute>
            <Suspense fallback={<GameLoadingFallback gameName="Aviator3D Game" />}>
              <Aviator3DGame />
            </Suspense>
          </ProtectedRoute>
        } />
        <Route path="/:token/:providerId/03" element={
          <ProtectedRoute>
            <Suspense fallback={<GameLoadingFallback gameName="Blastoff Game" />}>
              <BlastoffGame />
            </Suspense>
          </ProtectedRoute>
        } />
        <Route path="/:token/:providerId/04" element={
          <ProtectedRoute>
            <Suspense fallback={<GameLoadingFallback gameName="Aviator2D Game" />}>
              <EnhancedAuthProvider>
                <Aviator2DGame />
              </EnhancedAuthProvider>
            </Suspense>
          </ProtectedRoute>
        } />

        <Route path="/:token/:providerId/05" element={
          <ProtectedRoute>
            <Suspense fallback={<GameLoadingFallback gameName="Pushpa Game" />}>
              <EnhancedAuthProvider>
                <PushpaGame />
              </EnhancedAuthProvider>
            </Suspense>
          </ProtectedRoute>
        } />
        <Route path="/:token/:providerId/helix" element={
          <ProtectedRoute>
            <Suspense fallback={<GameLoadingFallback gameName="HeliX Game" />}>
              <HeliXGame />
            </Suspense>
          </ProtectedRoute>
        } />
        <Route path="/:token/:providerId/aviator" element={
          <ProtectedRoute>
            <Suspense fallback={<GameLoadingFallback gameName="Aviator2D Game" />}>
              <EnhancedAuthProvider>
                <Aviator2DGame />
              </EnhancedAuthProvider>
            </Suspense>
          </ProtectedRoute>
        } />
        <Route path="/helix" element={
          <Suspense fallback={<GameLoadingFallback gameName="HeliX Game" />}>
            <HeliXGame />
          </Suspense>
        } />
        <Route path="/aviator3d" element={
          <Suspense fallback={<GameLoadingFallback gameName="Aviator3D Game" />}>
            <Aviator3DGame />
          </Suspense>
        } />
        <Route path="/blastoff" element={
          <Suspense fallback={<GameLoadingFallback gameName="Blastoff Game" />}>
            <BlastoffGame />
          </Suspense>
        } />
        <Route path="/aviator" element={
          <Suspense fallback={<GameLoadingFallback gameName="Aviator2D Game" />}>
            <EnhancedAuthProvider>
              <Aviator2DGame />
            </EnhancedAuthProvider>
          </Suspense>
        } />
      </Routes>
    </Router >
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App