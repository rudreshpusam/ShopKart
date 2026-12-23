import { useSelector, useDispatch } from 'react-redux'
import { createOrder, fetchOrders } from '../redux/slices/orderSlice'
import { clearCartState } from '../redux/slices/cartSlice'
import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import orderService from '../services/orderService'
import toast from 'react-hot-toast'

const useOrders = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { orders, loading, error } = useSelector((state) => state.orders)
  const [currentOrder, setCurrentOrder] = useState(null)
  const [orderStats, setOrderStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0
  })

  // Load user orders
  const loadOrders = useCallback(async () => {
    try {
      const result = await dispatch(fetchOrders()).unwrap()
      return result
    } catch (error) {
      console.error('Failed to load orders:', error)
      return null
    }
  }, [dispatch])

  // Load single order
  const loadOrder = useCallback(async (orderId) => {
    try {
      const order = await orderService.getOrderById(orderId)
      setCurrentOrder(order)
      return order
    } catch (error) {
      toast.error('Failed to load order details')
      return null
    }
  }, [])

  // Place new order
  const placeOrder = useCallback(async (orderData) => {
    try {
      const result = await dispatch(createOrder(orderData)).unwrap()
      dispatch(clearCartState())
      toast.success('Order placed successfully!')
      navigate(`/order/${result.id}`)
      return { success: true, data: result }
    } catch (error) {
      toast.error(error?.message || 'Failed to place order')
      return { success: false, error: error?.message }
    }
  }, [dispatch, navigate])

  // Cancel order
  const cancelOrder = useCallback(async (orderId) => {
    try {
      const response = await orderService.cancelOrder(orderId)
      toast.success('Order cancelled successfully')
      loadOrders() // Refresh orders
      return { success: true, data: response.data }
    } catch (error) {
      toast.error(error?.message || 'Failed to cancel order')
      return { success: false, error: error?.message }
    }
  }, [loadOrders])

  // Track order
  const trackOrder = useCallback(async (orderNumber) => {
    try {
      const response = await orderService.trackOrder(orderNumber)
      return response.data
    } catch (error) {
      toast.error('Failed to track order')
      return null
    }
  }, [])

  // Download invoice
  const downloadInvoice = useCallback(async (orderId) => {
    try {
      const response = await orderService.downloadInvoice(orderId)
      const url = window.URL.createObjectURL(new Blob([response]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `invoice-${orderId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('Invoice downloaded!')
    } catch (error) {
      toast.error('Failed to download invoice')
    }
  }, [])

  // Calculate order statistics
  const calculateStats = useMemo(() => {
    const stats = {
      total: orders?.length || 0,
      pending: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      totalSpent: 0
    }

    orders?.forEach(order => {
      const status = order.status?.toLowerCase()
      if (stats[status] !== undefined) {
        stats[status]++
      }
      if (order.status !== 'CANCELLED') {
        stats.totalSpent += order.finalAmount || 0
      }
    })

    return stats
  }, [orders])

  // Get order by status
  const getOrdersByStatus = useCallback((status) => {
    return orders?.filter(order => order.status === status) || []
  }, [orders])

  // Get recent orders
  const getRecentOrders = useCallback((limit = 5) => {
    return orders?.slice(0, limit) || []
  }, [orders])

  // Check if product is ordered
  const isProductOrdered = useCallback((productId) => {
    return orders?.some(order => 
      order.items?.some(item => item.productId === productId)
    )
  }, [orders])

  // Load orders on mount
  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  return {
    // State
    orders: orders || [],
    currentOrder,
    loading,
    error,
    orderStats: calculateStats,

    // Actions
    loadOrders,
    loadOrder,
    placeOrder,
    cancelOrder,
    trackOrder,
    downloadInvoice,
    getOrdersByStatus,
    getRecentOrders,
    isProductOrdered
  }
}

export default useOrders