import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { ToastProvider } from './components/Toast';

// Layouts
import { AppLayout } from './layouts/AppLayout';
import { ClinicLayout } from './layouts/ClinicLayout';
import { ProtectedRoute } from './components/ProtectedRoute';

// Public pages
import { Landing } from './pages/public/Landing';
import { Blog } from './pages/public/Blog';
import { BlogPostPage } from './pages/public/BlogPost';
import { PublicDirectory } from './pages/public/Directory';

// Auth
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';

// Pet Parent pages
import { PetParentDashboard } from './pages/pet-parent/Dashboard';
import { Pets } from './pages/pet-parent/Pets';
import { HealthVault } from './pages/pet-parent/HealthVault';
import { Community } from './pages/pet-parent/Community';
import { Adoption } from './pages/pet-parent/Adoption';
import { PetParentReminders } from './pages/pet-parent/Reminders';
import { AIChat } from './pages/pet-parent/AIChat';
import { VetDirectory } from './pages/pet-parent/VetDirectory';
import { Profile } from './pages/pet-parent/Profile';
import { Vaccinations } from './pages/pet-parent/Vaccinations';
import { Medications } from './pages/pet-parent/Medications';
import { PetParentMessages } from './pages/pet-parent/Messages';

// Clinic pages
import { ClinicDashboard } from './pages/clinic/Dashboard';
import { ClinicPatients } from './pages/clinic/Patients';
import { ClinicAppointments } from './pages/clinic/Appointments';
import { ClinicReminders } from './pages/clinic/Reminders';
import { ClinicReports } from './pages/clinic/Reports';
import { ClinicSettings } from './pages/clinic/Settings';
import { ClinicConsultation } from './pages/clinic/Consultation';
import { ClinicInventory } from './pages/clinic/Inventory';
import { ClinicPayments } from './pages/clinic/Payments';
import { ClinicMessages } from './pages/clinic/Messages';

function App() {
    const { checkSession } = useAuthStore();

    useEffect(() => {
        checkSession();
    }, [checkSession]);

    return (
        <ToastProvider>
            <BrowserRouter>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Landing />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/blog/:slug" element={<BlogPostPage />} />
                    <Route path="/directory" element={<PublicDirectory />} />

                    {/* Pet Parent Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['pet_parent', 'admin']} />}>
                        <Route path="/app" element={<AppLayout />}>
                            <Route index element={<PetParentDashboard />} />
                            <Route path="pets" element={<Pets />} />
                            <Route path="pets/:petId" element={<Pets />} />
                            <Route path="health" element={<HealthVault />} />
                            <Route path="reminders" element={<PetParentReminders />} />
                            <Route path="vaccinations" element={<Vaccinations />} />
                            <Route path="medications" element={<Medications />} />
                            <Route path="messages" element={<PetParentMessages />} />
                            <Route path="ai-chat" element={<AIChat />} />
                            <Route path="vets" element={<VetDirectory />} />
                            <Route path="community" element={<Community />} />
                            <Route path="adoption" element={<Adoption />} />
                            <Route path="profile" element={<Profile />} />
                        </Route>
                    </Route>

                    {/* Clinic Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['vet_admin', 'clinic_staff', 'admin']} />}>
                        <Route path="/clinic" element={<ClinicLayout />}>
                            <Route index element={<ClinicDashboard />} />
                            <Route path="patients" element={<ClinicPatients />} />
                            <Route path="appointments" element={<ClinicAppointments />} />
                            <Route path="consultations" element={<ClinicConsultation />} />
                            <Route path="inventory" element={<ClinicInventory />} />
                            <Route path="payments" element={<ClinicPayments />} />
                            <Route path="messages" element={<ClinicMessages />} />
                            <Route path="reminders" element={<ClinicReminders />} />
                            <Route path="reports" element={<ClinicReports />} />
                            <Route path="settings" element={<ClinicSettings />} />
                        </Route>
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </ToastProvider>
    );
}

export default App;
