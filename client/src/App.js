import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import Breadcrumbs from './components/Breadcrumbs';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/toast.css';
import { AuthProvider } from './context/authContext';
import { NotificationProvider } from './context/notificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import PermissionProtectedRoute from './components/PermissionProtectedRoute';
import { PermissionService } from './services/permissionService';
import Navigation from './components/Navigation';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/UserManagement';
import UserForm from './components/UserForm';
import RolesManagement from './pages/RolesManagement';
import RoleForm from './components/RoleForm';
import JobManagement from './pages/JobManagement';
import JobForm from './components/JobForm';
import ClientManagement from './pages/ClientManagement';
import ClientFormPage from './pages/ClientFormPage';
import Profile from './pages/Profile';
import JobStatusManagement from './pages/JobStatusManagement';
import JobLocationManagement from './pages/JobLocationManagement';
import JobTypeManagement from './pages/JobTypeManagement';
import JobTypeForm from './components/JobTypeForm';
import CurrencyManagement from './pages/CurrencyManagement';
import PayRateTypeManagement from './pages/PayRateTypeManagement';
import PayRateTypeForm from './components/PayRateTypeForm';
import PriorityManagement from './pages/PriorityManagement';
import WorkStatusManagement from './pages/WorkStatusManagement';
import WorkStatusForm from './components/WorkStatusForm';
import ApplicantManagement from './pages/ApplicantManagement';
import ApplicantForm from './components/ApplicantForm';
import ViewApplicant from './components/ViewApplicant';
import LeadsList from './pages/LeadsList';
import CreateLeadPage from './pages/CreateLeadPage';
import EditLeadPage from './pages/EditLeadPage';
import ViewLead from './components/ViewLead';
import ViewClient from './components/ViewClient';
import ViewJobStatus from './components/ViewJobStatus';
import ViewJobType from './components/ViewJobType';
import ViewJobLocation from './components/ViewJobLocation';
import ViewCurrency from './components/ViewCurrency';
import ViewPayRateType from './components/ViewPayRateType';
import ViewPriority from './components/ViewPriority';
import ViewWorkStatus from './components/ViewWorkStatus';
import theme from './theme';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <NotificationProvider>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Navigation />
            <Breadcrumbs />
            <Container maxWidth="xl" sx={{ py: 3 }}>
            <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.USER_READ]}>
                  <UserManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/users/create"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.USER_WRITE]}>
                  <UserForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/users/edit/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.USER_WRITE]}>
                  <UserForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/roles"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.ROLE_READ]}>
                  <RolesManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/roles/create"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.ROLE_WRITE]}>
                  <RoleForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/roles/edit/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.ROLE_WRITE]}>
                  <RoleForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/jobs"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOB_READ, PermissionService.PERMISSIONS.JOB_WRITE]} operator="OR">
                  <JobManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/jobs/create"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOB_WRITE]}>
                  <JobForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/jobs/edit/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOB_WRITE]}>
                  <JobForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/clients"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.CLIENT_READ, PermissionService.PERMISSIONS.CLIENT_WRITE]} operator="OR">
                  <ClientManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/clients/new"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.CLIENT_WRITE]}>
                  <ClientFormPage />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/clients/view/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.CLIENT_READ]}>
                  <ViewClient />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/clients/edit/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.CLIENT_WRITE]}>
                  <ClientFormPage />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/leads"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.LEAD_READ, PermissionService.PERMISSIONS.LEAD_WRITE]} operator="OR">
                  <LeadsList />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/leads/create"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.LEAD_WRITE]}>
                  <CreateLeadPage />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/leads/view/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.LEAD_READ]}>
                  <ViewLead />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/leads/edit/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.LEAD_WRITE]}>
                  <EditLeadPage />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/job-statuses"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOBSTATUS_READ, PermissionService.PERMISSIONS.JOBSTATUS_WRITE]} operator="OR">
                  <JobStatusManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/job-statuses/view/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOBSTATUS_READ]}>
                  <ViewJobStatus />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/joblocations"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOBLOCATION_READ, PermissionService.PERMISSIONS.JOBLOCATION_WRITE]} operator="OR">
                  <JobLocationManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/joblocations/view/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOBLOCATION_READ]}>
                  <ViewJobLocation />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/jobtypes"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOBTYPE_READ, PermissionService.PERMISSIONS.JOBTYPE_WRITE]} operator="OR">
                  <JobTypeManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/jobtypes/create"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOBTYPE_WRITE]}>
                  <JobTypeForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/jobtypes/view/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOBTYPE_READ]}>
                  <ViewJobType />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/jobtypes/edit/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.JOBTYPE_WRITE]}>
                  <JobTypeForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/currencies"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.CURRENCY_READ, PermissionService.PERMISSIONS.CURRENCY_WRITE]} operator="OR">
                  <CurrencyManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/currencies/view/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.CURRENCY_READ]}>
                  <ViewCurrency />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/payratetypes"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.PAYRATETYPE_READ, PermissionService.PERMISSIONS.PAYRATETYPE_WRITE]} operator="OR">
                  <PayRateTypeManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/payratetypes/create"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.PAYRATETYPE_WRITE]}>
                  <PayRateTypeForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/payratetypes/view/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.PAYRATETYPE_READ]}>
                  <ViewPayRateType />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/priorities"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.PRIORITY_READ, PermissionService.PERMISSIONS.PRIORITY_WRITE]} operator="OR">
                  <PriorityManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/priorities/view/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.PRIORITY_READ]}>
                  <ViewPriority />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/work-statuses"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.WORKSTATUS_READ, PermissionService.PERMISSIONS.WORKSTATUS_WRITE]} operator="OR">
                  <WorkStatusManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/work-statuses/create"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.WORKSTATUS_WRITE]}>
                  <WorkStatusForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/work-statuses/view/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.WORKSTATUS_READ]}>
                  <ViewWorkStatus />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/work-statuses/edit/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.WORKSTATUS_WRITE]}>
                  <WorkStatusForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/applicants"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.APPLICANT_READ, PermissionService.PERMISSIONS.APPLICANT_WRITE]} operator="OR">
                  <ApplicantManagement />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/applicants/create"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.APPLICANT_WRITE]}>
                  <ApplicantForm />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/applicants/view/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.APPLICANT_READ]}>
                  <ViewApplicant />
                </PermissionProtectedRoute>
              }
            />
            <Route
              path="/applicants/edit/:id"
              element={
                <PermissionProtectedRoute permissions={[PermissionService.PERMISSIONS.APPLICANT_WRITE]}>
                  <ApplicantForm />
                </PermissionProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Container>
            </LocalizationProvider>
          </NotificationProvider>
        </AuthProvider>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
          toastClassName="custom-toast"
          bodyClassName="custom-toast-body"
          progressClassName="custom-progress-bar"
        />
      </Router>
    </ThemeProvider>
  );
}

export default App;
