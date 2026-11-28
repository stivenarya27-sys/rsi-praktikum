import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import StallListPage from './pages/StallListPage'
import StallDetailPage from './pages/StallDetailPage'
import StallFormPage from './pages/StallFormPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForbiddenPage from './pages/ForbiddenPage'
import NotFoundPage from './pages/NotFoundPage'
import AuditLogPage from './pages/AuditLogPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<StallListPage />} />
        <Route path="stalls/:id" element={<StallDetailPage />} />

        <Route element={<ProtectedRoute roles={['owner', 'admin']} />}>
          <Route path="stalls/new" element={<StallFormPage />} />
          <Route path="stalls/:id/edit" element={<StallFormPage />} />
        </Route>
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="audit" element={<AuditLogPage />} />
        </Route>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forbidden" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}