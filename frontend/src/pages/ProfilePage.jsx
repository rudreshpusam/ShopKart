import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FiUser, FiEdit2, FiX, FiMapPin, FiLock, FiStar, FiAlertTriangle, FiTrash2 } from 'react-icons/fi'
import userService from '../services/userService'
import reviewService from '../services/reviewService'
import { errorMessage } from '../services/api'
import { setUser, logout } from '../redux/slices/authSlice'
import { clearCartState } from '../redux/slices/cartSlice'
import { resetWishlist } from '../redux/slices/wishlistSlice'
import AddressForm from '../components/Checkout/AddressForm'
import { formatDateShort } from '../utils/formatters'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'profile', label: 'Profile', icon: <FiUser /> },
  { id: 'addresses', label: 'Addresses', icon: <FiMapPin />, customerOnly: true },
  { id: 'password', label: 'Change Password', icon: <FiLock /> },
  { id: 'reviews', label: 'My Reviews', icon: <FiStar />, customerOnly: true },
  { id: 'account', label: 'Account', icon: <FiAlertTriangle />, customerOnly: true }
]

const input = 'w-full px-3 py-2 border rounded-lg disabled:bg-gray-100 focus:outline-none focus:border-blue-500'

const ProfileTab = () => {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', bio: '', gender: '', dateOfBirth: '' })

  const fill = (p) => setForm({
    firstName: p.firstName || '', lastName: p.lastName || '', phone: p.phone || '',
    bio: p.bio || '', gender: p.gender || '', dateOfBirth: p.dateOfBirth || ''
  })

  useEffect(() => {
    userService.getProfile()
      .then((p) => { setProfile(p); fill(p) })
      .catch(() => fill(user || {}))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim() || undefined]))
      const updated = await userService.updateProfile(payload)
      setProfile(updated)
      fill(updated)
      dispatch(setUser({ ...user, firstName: updated.firstName, lastName: updated.lastName, phone: updated.phone }))
      toast.success('Profile updated')
      setIsEditing(false)
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to update profile'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold">
            {(form.firstName || user?.firstName || '?').charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-xl font-semibold">{profile?.firstName || user?.firstName} {profile?.lastName || user?.lastName}</h3>
            <p className="text-gray-500 text-sm">{profile?.email || user?.email}</p>
            {profile?.createdAt && <p className="text-gray-400 text-xs">Member since {formatDateShort(profile.createdAt)}</p>}
          </div>
        </div>
        <button type="button" onClick={() => { setIsEditing(!isEditing); if (isEditing && profile) fill(profile) }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg ${isEditing ? 'bg-red-100 text-red-600' : 'bg-blue-600 text-white'}`}>
          {isEditing ? <><FiX /> Cancel</> : <><FiEdit2 /> Edit</>}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="text-sm">First Name<input name="firstName" value={form.firstName} onChange={set} disabled={!isEditing} className={input} minLength={2} maxLength={50} required /></label>
        <label className="text-sm">Last Name<input name="lastName" value={form.lastName} onChange={set} disabled={!isEditing} className={input} minLength={2} maxLength={50} required /></label>
        <label className="text-sm">Email<input value={profile?.email || user?.email || ''} disabled className={input} /></label>
        <label className="text-sm">Phone<input name="phone" value={form.phone} onChange={set} disabled={!isEditing} className={input} pattern="[0-9]{10}" title="10 digit phone number" /></label>
        <label className="text-sm">Gender
          <select name="gender" value={form.gender} onChange={set} disabled={!isEditing} className={input}>
            <option value="">Prefer not to say</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
          </select>
        </label>
        <label className="text-sm">Date of Birth<input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={set} disabled={!isEditing} className={input} /></label>
        <label className="text-sm md:col-span-2">Bio<textarea name="bio" value={form.bio} onChange={set} disabled={!isEditing} rows={3} maxLength={500} className={input} /></label>
      </div>
      {isEditing && (
        <button type="submit" disabled={saving} className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      )}
    </form>
  )
}

const AddressesTab = () => {
  const [refreshKey, setRefreshKey] = useState(0)
  const [selected, setSelected] = useState(null)

  const handleSelect = async (address) => {
    setSelected(address)
    if (address && !address.isDefault) {
      try {
        await userService.setDefaultAddress(address.id)
        toast.success('Default address updated')
        setRefreshKey((k) => k + 1)
      } catch (error) {
        toast.error(errorMessage(error, 'Could not set default address'))
      }
    }
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">Click an address to make it your default delivery address.</p>
      <AddressForm key={refreshKey} selectedAddress={selected} onSelectAddress={handleSelect} />
    </div>
  )
}

const PasswordTab = () => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [saving, setSaving] = useState(false)
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.newPassword !== form.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    setSaving(true)
    try {
      await userService.changePassword(form)
      toast.success('Password changed')
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      toast.error(errorMessage(error, 'Could not change password'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <label className="block text-sm">Current password<input type="password" name="currentPassword" value={form.currentPassword} onChange={set} required autoComplete="current-password" className={input} /></label>
      <label className="block text-sm">New password<input type="password" name="newPassword" value={form.newPassword} onChange={set} required minLength={6} maxLength={40} autoComplete="new-password" className={input} /></label>
      <label className="block text-sm">Confirm new password<input type="password" name="confirmPassword" value={form.confirmPassword} onChange={set} required minLength={6} maxLength={40} autoComplete="new-password" className={input} /></label>
      <button type="submit" disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50">{saving ? 'Saving...' : 'Change Password'}</button>
    </form>
  )
}

const ReviewsTab = () => {
  const [reviews, setReviews] = useState(null)

  const load = () => reviewService.getUserReviews()
    .then((data) => setReviews(data?.content || data || []))
    .catch(() => setReviews([]))

  useEffect(() => { load() }, [])

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return
    try {
      await reviewService.deleteReview(id)
      toast.success('Review deleted')
      load()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete review'))
    }
  }

  if (reviews === null) return <p className="text-gray-500">Loading...</p>
  if (reviews.length === 0) return <p className="text-gray-500">You haven't reviewed any products yet. You can review products from your delivered orders.</p>
  return (
    <div className="divide-y">
      {reviews.map((r) => (
        <div key={r.id} className="py-4 flex justify-between gap-4">
          <div>
            <Link to={`/product/${r.productId}`} className="font-medium text-blue-600 hover:underline">{r.productName}</Link>
            <div className="flex items-center gap-2 mt-1">
              <span className="bg-green-600 text-white text-xs px-2 py-0.5 rounded">{r.rating} ★</span>
              <span className="font-medium">{r.title}</span>
            </div>
            {r.comment && <p className="text-gray-600 text-sm mt-1">{r.comment}</p>}
            <p className="text-xs text-gray-400 mt-1">{formatDateShort(r.createdAt)} · {r.helpfulCount || 0} found helpful</p>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <Link to={`/product/${r.productId}`} className="text-blue-600">Edit</Link>
            <button onClick={() => remove(r.id)} className="text-red-600 flex items-center gap-1"><FiTrash2 /> Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}

const AccountTab = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [confirmText, setConfirmText] = useState('')

  const handleDelete = async () => {
    try {
      await userService.deleteAccount()
      dispatch(logout())
      dispatch(clearCartState())
      dispatch(resetWishlist())
      toast.success('Your account has been deleted')
      navigate('/')
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete the account'))
    }
  }

  return (
    <div className="max-w-md">
      <h3 className="font-bold text-red-600 mb-2">Delete account</h3>
      <p className="text-sm text-gray-600 mb-4">
        Your account will be deactivated and you will be logged out. You won't be able to log in again with this email.
        Your past orders are kept for our records.
      </p>
      <label className="block text-sm mb-3">Type <span className="font-mono font-bold">DELETE</span> to confirm
        <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} className={input} />
      </label>
      <button onClick={handleDelete} disabled={confirmText !== 'DELETE'}
        className="bg-red-600 text-white px-6 py-2 rounded-lg disabled:opacity-40">Delete my account</button>
    </div>
  )
}

const ProfilePage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useSelector((state) => state.auth)
  const isAdmin = !!user?.roles?.includes('ROLE_ADMIN')
  // Admins only keep their profile and password; shopping tabs are for customers
  const tabs = TABS.filter((t) => !(isAdmin && t.customerOnly))
  const tab = tabs.some((t) => t.id === searchParams.get('tab')) ? searchParams.get('tab') : 'profile'

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
        <aside className="bg-white rounded-lg shadow-md p-2 h-fit">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setSearchParams({ tab: t.id })}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left ${tab === t.id ? 'bg-blue-50 text-blue-600 font-semibold' : 'hover:bg-gray-50'}`}>
              {t.icon} {t.label}
            </button>
          ))}
          <hr className="my-2" />
          {isAdmin ? (
            <Link to="/admin" className="block px-4 py-2 text-sm text-blue-600 hover:underline">Admin Panel</Link>
          ) : (
            <>
              <Link to="/orders" className="block px-4 py-2 text-sm text-gray-600 hover:text-blue-600">My Orders</Link>
              <Link to="/wishlist" className="block px-4 py-2 text-sm text-gray-600 hover:text-blue-600">My Wishlist</Link>
              <Link to="/payments" className="block px-4 py-2 text-sm text-gray-600 hover:text-blue-600">My Payments</Link>
            </>
          )}
        </aside>
        <section className="md:col-span-3 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold mb-6">{TABS.find((t) => t.id === tab)?.label}</h2>
          {tab === 'profile' && <ProfileTab />}
          {tab === 'addresses' && <AddressesTab />}
          {tab === 'password' && <PasswordTab />}
          {tab === 'reviews' && <ReviewsTab />}
          {tab === 'account' && <AccountTab />}
        </section>
      </div>
    </div>
  )
}

export default ProfilePage
