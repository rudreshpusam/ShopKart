import React, { useState, useEffect } from 'react'
import { FiPlus, FiEdit2, FiTrash2, FiCheck } from 'react-icons/fi'
import userService from '../../services/userService'
import toast from 'react-hot-toast'
import { errorMessage } from '../../services/api'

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

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-20 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-800">Delivery Address</h3>
        <button
          onClick={() => { setShowForm(!showForm); resetForm(); setEditingId(null) }}
          className="flex items-center text-blue-600 hover:text-blue-800 font-semibold"
        >
          <FiPlus className="mr-1" /> Add New
        </button>
      </div>

      {/* Address Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border border-blue-200 rounded-lg bg-blue-50">
          <h4 className="font-semibold mb-4">
            {editingId ? 'Edit Address' : 'New Address'}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Street Address *</label>
              <input
                type="text"
                value={formData.streetAddress}
                onChange={(e) => setFormData({...formData, streetAddress: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({...formData, city: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({...formData, state: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pincode *</label>
              <input
                type="text"
                value={formData.pincode}
                onChange={(e) => setFormData({...formData, pincode: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                maxLength="6"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Landmark (Optional)</label>
              <input
                type="text"
                value={formData.landmark}
                onChange={(e) => setFormData({...formData, landmark: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address Type</label>
              <select
                value={formData.addressType}
                onChange={(e) => setFormData({...formData, addressType: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="HOME">Home</option>
                <option value="WORK">Work</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end space-x-3 mt-4">
            <button
              type="button"
              onClick={() => { setShowForm(false); resetForm() }}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {editingId ? 'Update' : 'Save'} Address
            </button>
          </div>
        </form>
      )}

      {/* Address List */}
      <div className="space-y-3">
        {addresses.map((address) => (
          <div
            key={address.id}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
              selectedAddress?.id === address.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
            onClick={() => onSelectAddress(address)}
          >
            <div className="flex justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-semibold text-gray-800">{address.fullName}</span>
                  <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">{address.addressType}</span>
                  {address.isDefault && (
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">Default</span>
                  )}
                </div>
                <p className="text-gray-600 text-sm">{address.streetAddress}</p>
                <p className="text-gray-600 text-sm">
                  {address.city}, {address.state} - {address.pincode}
                </p>
                {address.landmark && (
                  <p className="text-gray-500 text-sm">Landmark: {address.landmark}</p>
                )}
                <p className="text-gray-600 text-sm mt-1">Phone: {address.phone}</p>
              </div>
              <div className="flex items-start space-x-2 ml-4">
                {selectedAddress?.id === address.id && (
                  <FiCheck className="text-blue-600" size={20} />
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); handleEdit(address) }}
                  className="text-gray-400 hover:text-blue-600"
                >
                  <FiEdit2 size={16} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(address.id) }}
                  className="text-gray-400 hover:text-red-600"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {addresses.length === 0 && !showForm && (
        <div className="text-center py-8 text-gray-500">
          <p>No addresses found. Please add a delivery address.</p>
        </div>
      )}
    </div>
  )
}

export default AddressForm