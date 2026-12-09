import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/toaster'
import { queryClient } from '@/lib/queryClient'
import { AppLayout } from '@/components/layout/AppLayout'
import { CHANGE_PASSWORD_PATH, RequireAuth, RedirectIfAuthed, SessionReady } from '@/features/auth/components/RequireAuth'
import { ChangePasswordPage } from '@/features/auth/components/ChangePasswordPage'
import { PROFILE_PATH, ProfilePage } from '@/features/auth/components/ProfilePage'
import { LoginPage } from '@/features/auth/components/LoginPage'
import { SignUpPage } from '@/features/auth/components/SignUpPage'
import { VerifyEmailPage } from '@/features/auth/components/VerifyEmailPage'
import { ForgotPasswordPage } from '@/features/auth/components/ForgotPasswordPage'
import { ResetPasswordPage } from '@/features/auth/components/ResetPasswordPage'
import { AccountStatusPage } from '@/features/auth/components/AccountStatusPage'
import { AcceptInvitationPage } from '@/features/auth/components/AcceptInvitationPage'
import { OrganizationOnboarding } from '@/features/setup/components/OrganizationOnboarding'
import { RequirePermission, RequireSuperUser } from '@/features/rbac/components/RequirePermission'
import { ALL_PAGES } from '@/app/pages'

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={200}>
        <BrowserRouter>
          <Routes>
            {/* Public auth routes — bounce straight to the dashboard if already signed in. */}
            <Route element={<RedirectIfAuthed />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/verify" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>

            {/* Reachable signed in or not: the email links and the "can't enter" screen. */}
            <Route element={<SessionReady />}>
              <Route path="/accept-invitation" element={<AcceptInvitationPage />} />
              <Route path="/account-status" element={<AccountStatusPage />} />
            </Route>

            {/* Everything else requires a session. */}
            <Route element={<RequireAuth />}>
              <Route path={CHANGE_PASSWORD_PATH} element={<ChangePasswordPage />} />
              <Route element={<AppLayout />}>
                {/* Every signed-in person, whatever their roles. */}
                <Route path={PROFILE_PATH} element={<ProfilePage />} />
                <Route element={<OrganizationOnboarding />}>
                  {ALL_PAGES.map((page) => (
                    <Route
                      key={page.path}
                      element={page.access === 'super-user' ? <RequireSuperUser /> : <RequirePermission resource={page.access} />}
                    >
                      <Route path={page.path} element={page.element} />
                    </Route>
                  ))}
                </Route>
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  )
}
