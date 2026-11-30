import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'

const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const CitizensPage = lazy(() => import('./pages/CitizensPage'))
const CitizenPage = lazy(() => import('./pages/CitizenPage'))
const NewCitizenPage = lazy(() => import('./pages/NewCitizenPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="citizens" element={<CitizensPage />} />
        <Route path="citizens/new" element={<NewCitizenPage />} />
        <Route path="citizens/:id" element={<CitizenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
