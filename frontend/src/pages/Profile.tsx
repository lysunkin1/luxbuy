import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export function Profile() {
  const { user, setUser, logout } = useAuthStore()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [name, setName] = useState(user?.full_name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [pwError, setPwError] = useState('')
  const [profileMsg, setProfileMsg] = useState('')

  const updateProfile = useMutation({
    mutationFn: () => authApi.updateMe({ full_name: name, phone: phone || undefined }),
    onSuccess: (updated) => {
      setUser(updated)
      setProfileMsg('Profile updated successfully')
      setTimeout(() => setProfileMsg(''), 3000)
    },
  })

  const changePassword = useMutation({
    mutationFn: () => authApi.changePassword({ current_password: currentPw, new_password: newPw }),
    onSuccess: () => {
      setCurrentPw('')
      setNewPw('')
      setPwError('Password changed successfully')
      setTimeout(() => setPwError(''), 3000)
    },
    onError: () => setPwError('Current password is incorrect'),
  })

  const handleLogout = async () => {
    try { await authApi.logout() } catch {}
    logout()
    navigate('/')
  }

  if (!user) return null

  return (
    <div className="max-w-2xl mx-auto px-6 py-16 animate-fade-in">
      <p className="text-[10px] tracking-luxury uppercase text-luxury-gold mb-3">Account</p>
      <h1 className="section-title mb-12">My Profile</h1>

      {/* Profile info */}
      <section className="border border-luxury-border p-6 mb-6">
        <p className="text-[10px] tracking-widest uppercase text-luxury-muted mb-6">
          Personal Information
        </p>
        <div className="space-y-4">
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div>
            <label className="text-xs tracking-widest uppercase text-luxury-muted">Email</label>
            <p className="input-luxury mt-1.5 opacity-50 cursor-not-allowed">{user.email}</p>
          </div>
          <Input
            label="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+33 1 23 45 67 89"
          />

          {profileMsg && (
            <p className="text-xs text-green-400 font-light">{profileMsg}</p>
          )}

          <Button
            variant="gold"
            loading={updateProfile.isPending}
            onClick={() => updateProfile.mutate()}
          >
            Save Changes
          </Button>
        </div>
      </section>

      {/* Change password */}
      <section className="border border-luxury-border p-6 mb-6">
        <p className="text-[10px] tracking-widest uppercase text-luxury-muted mb-6">
          Change Password
        </p>
        <div className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={currentPw}
            onChange={(e) => setCurrentPw(e.target.value)}
          />
          <Input
            label="New Password"
            type="password"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            placeholder="Minimum 8 characters"
          />

          {pwError && (
            <p className={`text-xs font-light ${pwError.includes('successfully') ? 'text-green-400' : 'text-luxury-error'}`}>
              {pwError}
            </p>
          )}

          <Button
            variant="outline"
            loading={changePassword.isPending}
            onClick={() => {
              if (!currentPw || !newPw) return
              changePassword.mutate()
            }}
          >
            Update Password
          </Button>
        </div>
      </section>

      {/* Account info */}
      <section className="border border-luxury-border p-6 mb-6">
        <p className="text-[10px] tracking-widest uppercase text-luxury-muted mb-4">
          Account Details
        </p>
        <div className="space-y-2">
          {[
            { label: 'Role', value: user.role },
            { label: 'Status', value: user.is_active ? 'Active' : 'Inactive' },
            { label: 'Member Since', value: new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between text-xs py-2 border-b border-luxury-border">
              <span className="text-luxury-muted capitalize tracking-wider">{label}</span>
              <span className="text-luxury-cream font-light capitalize">{value}</span>
            </div>
          ))}
        </div>
      </section>

      <Button variant="ghost" onClick={handleLogout} className="text-luxury-error hover:text-luxury-error">
        Sign Out
      </Button>
    </div>
  )
}
