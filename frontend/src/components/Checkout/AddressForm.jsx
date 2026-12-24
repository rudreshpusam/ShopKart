import React, { useState, useEffect } from 'react'
import { FiPlus, FiEdit2, FiTrash2, FiCheck } from 'react-icons/fi'
import userService from '../../services/userService'
import toast from 'react-hot-toast'
import { errorMessage } from '../../services/api'
import { Badge, Button, Field } from '../ui'
import { PhoneInput, PincodeInput } from '../ui/DigitsInput'

const AddressForm = ({ selectedAddress, onSelectAddress }) => {
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    streetAddress: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    addressType: 'HOME',
    isDefault: false
  })

  useEffect(() => {
    fetchAddresses()
  }, [])

  const fetchAddresses = async () => {
    try {
      const data = await userService.getAddresses()
      setAddresses(data || [])
      if (selectedAddress && !data.some((a) => a.id === selectedAddress.id)) {
        onSelectAddress(null)
      }
      if (data.length > 0 && (!selectedAddress || !data.some((a) => a.id === selectedAddress.id))) {
        const defaultAddr = data.find(addr => addr.isDefault) || data[0]
        onSelectAddress(defaultAddr)
      }
      setLoading(false)
    } catch (error) {
      toast.error('Failed to load addresses')
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingId) {
        await userService.updateAddress(editingId, formData)
        toast.success('Address updated!')
      } else {
        await userService.addAddress(formData)
        toast.success('Address added!')
      }
      setShowForm(false)
      setEditingId(null)
      resetForm()
      fetchAddresses()
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to save address'))
    }
  }

  const handleEdit = (address) => {
    setFormData(address)
    setEditingId(address.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        await userService.deleteAddress(id)
        toast.success('Address deleted!')
        fetchAddresses()
      } catch (error) {
        toast.error(errorMessage(error, 'Failed to delete address'))
      }
    }
  }

  const resetForm = () => {
    setFormData({
      fullName: '',
      phone: '',
      streetAddress: '',
      city: '',
      state: '',
      pincode: '',
      landmark: '',
      addressType: 'HOME',
      isDefault: false
    })
  }

  const text = (name, label, props = {}) => {
    const { className, ...rest } = props
    return (
      <Field label={label} className={className}>
        <input type="text" value={formData[name] || ''} onChange={(e) => setFormData({ ...formData, [name]: e.target.value })} className="input" {...rest} />
      </Field>
    )
  }

  if (loading) {
    return <div className="space-y-3" role="status" aria-label="Loading addresses">{[1, 2].map((i) => <div key={i} className="skeleton h-28" />)}</div>
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold sm:text-xl">Delivery address</h2>
        {!showForm && <Button variant="soft" size="sm" onClick={() => { setShowForm(true); resetForm(); setEditingId(null) }} icon={<FiPlus />}>Add new</Button>}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-2xl border border-ink-200 bg-ink-50 p-4 sm:p-5">
          <h3 className="mb-4 font-bold">{editingId ? 'Edit address' : 'New address'}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {text('fullName', 'Full name *', { required: true, autoComplete: 'name' })}
            <Field label="Phone *"><PhoneInput value={formData.phone || ''} onChange={(phone) => setFormData({ ...formData, phone })} required /></Field>
            {text('streetAddress', 'Street address *', { required: true, autoComplete: 'street-address', className: 'sm:col-span-2' })}
            {text('city', 'City *', { required: true, autoComplete: 'address-level2' })}
            {text('state', 'State *', { required: true, autoComplete: 'address-level1' })}
            <Field label="Pincode *"><PincodeInput value={formData.pincode || ''} onChange={(pincode) => setFormData({ ...formData, pincode })} required /></Field>
            {text('landmark', 'Landmark (optional)')}
            <Field label="Address type">
              <select value={formData.addressType} onChange={(e) => setFormData({ ...formData, addressType: e.target.value })} className="input">
                <option value="HOME">Home</option><option value="WORK">Work</option><option value="OTHER">Other</option>
              </select>
            </Field>
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => { setShowForm(false); setEditingId(null); resetForm() }}>Cancel</Button>
            <Button type="submit">{editingId ? 'Update' : 'Save'} address</Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {addresses.map((address) => {
          const selected = selectedAddress?.id === address.id
          return (
            <div key={address.id} className={`relative flex items-start gap-4 rounded-2xl border-2 p-4 transition ${selected ? 'border-brand-600 bg-brand-50/60' : 'border-ink-100 hover:border-ink-300'}`}>
              <span aria-hidden="true" className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${selected ? 'border-brand-600 bg-brand-600 text-white' : 'border-ink-300'}`}>{selected && <FiCheck size={12} strokeWidth={3} />}</span>
              <div className="min-w-0 flex-1 text-sm text-ink-600">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <button type="button" aria-pressed={selected} onClick={() => onSelectAddress(address)} className="font-semibold text-ink-900 after:absolute after:inset-0 after:rounded-2xl after:content-['']">{address.fullName}</button>
                  <Badge>{address.addressType}</Badge>
                  {address.isDefault && <Badge tone="success">Default</Badge>}
                </div>
                <p>{address.streetAddress}{address.landmark ? `, near ${address.landmark}` : ''}</p>
                <p>{address.city}, {address.state} - {address.pincode}</p>
                <p className="mt-1">Phone: {address.phone}</p>
              </div>
              <div className="relative z-10 -mr-2 -mt-2 flex">
                <button type="button" onClick={() => handleEdit(address)} className="icon-btn" aria-label={`Edit address of ${address.fullName}`}><FiEdit2 size={16} /></button>
                <button type="button" onClick={() => handleDelete(address.id)} className="icon-btn hover:!bg-red-50 hover:!text-red-700" aria-label={`Delete address of ${address.fullName}`}><FiTrash2 size={16} /></button>
              </div>
            </div>
          )
        })}
      </div>

      {addresses.length === 0 && !showForm && <p className="rounded-2xl border border-dashed border-ink-300 py-10 text-center text-sm text-ink-500">No saved addresses yet. Add one to continue.</p>}
    </div>
  )
}

export default AddressForm
