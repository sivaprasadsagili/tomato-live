import { useState, useEffect } from 'react'
import * as XLSX from 'xlsx'
import {
  LayoutDashboard, Users, Utensils, CalendarDays, Truck,
  CreditCard, BarChart3, Settings, Search, Bell, Menu,
  ChevronDown, Clock, CheckCircle2, AlertCircle, IndianRupee,
  Package, TrendingUp, LogOut, MapPin
} from 'lucide-react'
import './App.css'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts'


const menu = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Customers', icon: Users },
  { name: 'Tiffin Plans', icon: Utensils },
  { name: 'Subscriptions', icon: CalendarDays },
  { name: 'Kitchen', icon: Package },
  { name: 'Deliveries', icon: Truck },
  { name: 'Live Tracking', icon: MapPin },
  { name: 'Payments', icon: CreditCard },
  { name: 'Reports', icon: BarChart3 },
  { name: 'Settings', icon: Settings },
]


const orders = [
  { id: '#TL1001', customer: 'Rahul Sharma', plan: 'Monthly Lunch', time: '12:30 PM', status: 'Preparing' },
  { id: '#TL1002', customer: 'Priya Reddy', plan: 'Monthly Full Day', time: '12:45 PM', status: 'Ready' },
  { id: '#TL1003', customer: 'Arjun Kumar', plan: 'Weekly Lunch', time: '01:00 PM', status: 'Delivered' },
  { id: '#TL1004', customer: 'Sneha Rao', plan: 'Monthly Dinner', time: '07:30 PM', status: 'Pending' },
  { id: '#TL1005', customer: 'Vikram Singh', plan: 'Monthly Lunch', time: '01:15 PM', status: 'Preparing' },
]

function App() {
  const [active, setActive] = useState('Dashboard')
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
// Live Tracking
const [trackingOrderId, setTrackingOrderId] = useState('')
const [activeTrackingOrderId, setActiveTrackingOrderId] = useState('')
const [trackingData, setTrackingData] = useState(null)
const [trackingError, setTrackingError] = useState('')
const [trackingConnected, setTrackingConnected] = useState(false)
  const [customers, setCustomers] = useState([])
const [loadingCustomers, setLoadingCustomers] = useState(false)
const [customerError, setCustomerError] = useState('')
const [showCustomerForm, setShowCustomerForm] = useState(false)
const [editingCustomerId, setEditingCustomerId] = useState(null)
const [customerForm, setCustomerForm] = useState({
  name: '',
  phone: '',
  email: '',
  address: ''
})


const [savingCustomer, setSavingCustomer] = useState(false)

// Tiffin Plans
const [plans, setPlans] = useState([])
const [loadingPlans, setLoadingPlans] = useState(false)
const [planError, setPlanError] = useState('')
const [showPlanForm, setShowPlanForm] = useState(false)
const [editingPlanId, setEditingPlanId] = useState(null)

const [planForm, setPlanForm] = useState({
  name: '',
  description: '',
  price: '',
  active: true
})

const [savingPlan, setSavingPlan] = useState(false)
// Subscriptions
const [subscriptions, setSubscriptions] = useState([])
const [loadingSubscriptions, setLoadingSubscriptions] = useState(false)
const [subscriptionError, setSubscriptionError] = useState('')
const [showSubscriptionForm, setShowSubscriptionForm] = useState(false)
const [editingSubscriptionId, setEditingSubscriptionId] = useState(null)
const [savingSubscription, setSavingSubscription] = useState(false)

// Kitchen Management
const [kitchenTasks, setKitchenTasks] = useState([])
const [loadingKitchen, setLoadingKitchen] = useState(false)
const [kitchenError, setKitchenError] = useState('')
const [showKitchenForm, setShowKitchenForm] = useState(false)
const [editingKitchenId, setEditingKitchenId] = useState(null)
const [savingKitchen, setSavingKitchen] = useState(false)

const [kitchenForm, setKitchenForm] = useState({
  mealDate: '',
  mealType: 'Veg',
  quantity: '',
  status: 'Pending',
  notes: ''
})

// Delivery Management
const [deliveries, setDeliveries] = useState([])
const [payments, setPayments] = useState([])
const [reportDate, setReportDate] = useState('')
const reportPayments = reportDate
  ? payments.filter(p => p.paymentDate?.split('T')[0] === reportDate)
  : payments
const [showPaymentForm, setShowPaymentForm] = useState(false)
const [paymentForm, setPaymentForm] = useState({
  subscriptionId: '',
  amount: '',
  paymentMethod: 'UPI',
  status: 'Completed'
})
const [editingPaymentId, setEditingPaymentId] = useState(null)
const [loadingDeliveries, setLoadingDeliveries] = useState(false)
const [deliveryError, setDeliveryError] = useState('')
const [showDeliveryForm, setShowDeliveryForm] = useState(false)
const [editingDeliveryId, setEditingDeliveryId] = useState(null)
const [savingDelivery, setSavingDelivery] = useState(false)

const [deliveryForm, setDeliveryForm] = useState({
  mealDate: '',
  mealType: 'Veg',
  quantity: '',
  deliveryPerson: '',
  deliveryAddress: '',
  deliveryStatus: 'Assigned',
  notes: ''
})

const [subscriptionForm, setSubscriptionForm] = useState({
  customerId: '',
  planId: '',
  startDate: '',
  endDate: '',
  status: 'Active'
})

useEffect(() => {
  if (active === 'Tiffin Plans') {
    loadPlans()
  }
}, [active])

useEffect(() => {
if (active === 'Subscriptions' || active === 'Reports') {
    loadCustomers()
    loadPlans()
    loadSubscriptions()
  }
}, [active])

useEffect(() => {
  if (active === 'Kitchen') {
    loadKitchenTasks()
  }
}, [active])

useEffect(() => {
  if (active === 'Deliveries') {
    loadDeliveries()
  }
}, [active])

useEffect(() => {
  if (active === 'Payments' || active === 'Reports') {
    loadPayments()
  }
}, [active])

useEffect(() => {
  if (active === 'Dashboard') {
    loadCustomers()
    loadPlans()
    loadSubscriptions()
    loadKitchenTasks()
    loadDeliveries()
  }
}, [active])

// Live rider tracking connection
useEffect(() => {
  if (active !== 'Live Tracking' || !activeTrackingOrderId) {
    return
  }

  setTrackingData(null)
  setTrackingError('')
  setTrackingConnected(false)

  const eventSource = new EventSource(
    `http://localhost:8080/api/orders/${encodeURIComponent(activeTrackingOrderId)}/track`
  )

  eventSource.addEventListener('order-update', (event) => {
    try {
      const data = JSON.parse(event.data)
      setTrackingData(data)
      setTrackingError('')
      setTrackingConnected(true)
    } catch (error) {
      setTrackingError('Unable to read tracking information.')
    }
  })

  eventSource.onerror = () => {
    setTrackingConnected(false)
    setTrackingError('Connection failed. Check the order ID and backend.')
  }

  return () => {
    eventSource.close()
    setTrackingConnected(false)
  }
}, [active, activeTrackingOrderId])

async function loadPlans() {
  try {
    setLoadingPlans(true)
    setPlanError('')

    const response = await fetch('http://localhost:8080/api/plans')

    if (!response.ok) {
      throw new Error('Failed to load plans')
    }

    setPlans(await response.json())
  } catch (error) {
    setPlanError(error.message)
  } finally {
    setLoadingPlans(false)
  }
}
async function loadSubscriptions() {
  try {
    setLoadingSubscriptions(true)
    setSubscriptionError('')

    const response = await fetch(
      'http://localhost:8080/api/subscriptions'
    )

    if (!response.ok) {
      throw new Error('Failed to load subscriptions')
    }

    setSubscriptions(await response.json())
  } catch (error) {
    setSubscriptionError(error.message)
  } finally {
    setLoadingSubscriptions(false)
  }
}

async function loadKitchenTasks() {
  try {
    setLoadingKitchen(true)
    setKitchenError('')

    const response = await fetch(
      'http://localhost:8080/api/kitchen'
    )

    if (!response.ok) {
      throw new Error('Failed to load kitchen tasks')
    }

    setKitchenTasks(await response.json())
  } catch (error) {
    setKitchenError(error.message)
  } finally {
    setLoadingKitchen(false)
  }
}

async function loadDeliveries() {
  try {
    setLoadingDeliveries(true)
    setDeliveryError('')

    const response = await fetch('http://localhost:8080/api/deliveries')

    if (!response.ok) {
      throw new Error('Failed to load deliveries')
    }

    const data = await response.json()
    setDeliveries(data)
  } catch (error) {
    setDeliveryError(error.message)
  } finally {
    setLoadingDeliveries(false)
  }
}

async function loadPayments() {
  try {
    const response = await fetch('http://localhost:8080/api/payments')

    if (!response.ok) {
      throw new Error('Failed to load payments')
    }

    const data = await response.json()
    setPayments(data)
  } catch (error) {
    console.error('Error loading payments:', error)
  }
}

function editPayment(payment) {
  setEditingPaymentId(payment.id)

  setPaymentForm({
    subscriptionId: payment.subscriptionId,
    amount: payment.amount,
    paymentMethod: payment.paymentMethod,
    status: payment.status
  })

  setShowPaymentForm(true)
}

async function deletePayment(id) {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this payment?'
  )

  if (!confirmDelete) return

  try {
    const response = await fetch(
      `http://localhost:8080/api/payments/${id}`,
      { method: 'DELETE' }
    )

    if (!response.ok) {
      throw new Error('Failed to delete payment')
    }

    await loadPayments()
    alert('Payment deleted successfully!')
  } catch (error) {
    alert(error.message)
  }
}

async function savePayment(e) {
  e.preventDefault()

  try {
    const isEditing = editingPaymentId !== null

    const response = await fetch(
      isEditing
        ? `http://localhost:8080/api/payments/${editingPaymentId}`
        : 'http://localhost:8080/api/payments',
      {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...paymentForm,
          subscriptionId: Number(paymentForm.subscriptionId),
          amount: Number(paymentForm.amount)
        })
      }
    )

    if (!response.ok) {
      throw new Error('Failed to save payment')
    }

    await loadPayments()
    setShowPaymentForm(false)
    setEditingPaymentId(null)
    setPaymentForm({
      subscriptionId: '',
      amount: '',
      paymentMethod: 'UPI',
      status: 'Completed'
    })

    alert(isEditing ? 'Payment updated successfully!' : 'Payment added successfully!')
  } catch (error) {
    alert(error.message)
  }
}
async function saveDelivery(e) {
  e.preventDefault()

  try {
    setSavingDelivery(true)
    setDeliveryError('')

    const url = editingDeliveryId
      ? `http://localhost:8080/api/deliveries/${editingDeliveryId}`
      : 'http://localhost:8080/api/deliveries'

    const response = await fetch(url, {
      method: editingDeliveryId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...deliveryForm,
        quantity: Number(deliveryForm.quantity)
      })
    })

    if (!response.ok) {
      throw new Error('Failed to save delivery')
    }

    setShowDeliveryForm(false)
    setEditingDeliveryId(null)
    setDeliveryForm({
      mealDate: '',
      mealType: 'Veg',
      quantity: '',
      deliveryPerson: '',
      deliveryAddress: '',
      deliveryStatus: 'Assigned',
      notes: ''
    })

    await loadDeliveries()
  } catch (error) {
    setDeliveryError(error.message)
  } finally {
    setSavingDelivery(false)
  }
}

function editDelivery(delivery) {
  setEditingDeliveryId(delivery.id)

  setDeliveryForm({
    mealDate: delivery.mealDate || '',
    mealType: delivery.mealType || 'Veg',
    quantity: delivery.quantity || '',
    deliveryPerson: delivery.deliveryPerson || '',
    deliveryAddress: delivery.deliveryAddress || '',
    deliveryStatus: delivery.deliveryStatus || 'Assigned',
    notes: delivery.notes || ''
  })

  setShowDeliveryForm(true)
}

async function deleteDelivery(id) {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this delivery?'
  )

  if (!confirmDelete) return

  try {
    const response = await fetch(
      `http://localhost:8080/api/deliveries/${id}`,
      { method: 'DELETE' }
    )

    if (!response.ok) {
      throw new Error('Failed to delete delivery')
    }

    await loadDeliveries()
  } catch (error) {
    setDeliveryError(error.message)
  }
}

async function saveKitchenTask(e) {
  e.preventDefault()

  try {
    setSavingKitchen(true)
    setKitchenError('')

    const response = await fetch(
      editingKitchenId
        ? `http://localhost:8080/api/kitchen/${editingKitchenId}`
        : 'http://localhost:8080/api/kitchen',
      {
        method: editingKitchenId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...kitchenForm,
          quantity: Number(kitchenForm.quantity)
        })
      }
    )

    if (!response.ok) {
      throw new Error('Failed to save kitchen task')
    }

    setKitchenForm({
      mealDate: '',
      mealType: 'Veg',
      quantity: '',
      status: 'Pending',
      notes: ''
    })

    setEditingKitchenId(null)
    setShowKitchenForm(false)
    await loadKitchenTasks()

  } catch (error) {
    setKitchenError(error.message)
  } finally {
    setSavingKitchen(false)
  }
}

function editKitchenTask(task) {
  setKitchenForm({
    mealDate: task.mealDate,
    mealType: task.mealType,
    quantity: task.quantity,
    status: task.status,
    notes: task.notes || ''
  })

  setEditingKitchenId(task.id)
  setShowKitchenForm(true)
}

async function deleteKitchenTask(id) {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this kitchen task?'
  )

  if (!confirmDelete) return

  try {
    const response = await fetch(
      `http://localhost:8080/api/kitchen/${id}`,
      { method: 'DELETE' }
    )

    if (!response.ok) {
      throw new Error('Failed to delete kitchen task')
    }

    await loadKitchenTasks()
  } catch (error) {
    setKitchenError(error.message)
  }
}

async function savePlan(e) {
  e.preventDefault()

  try {
    setSavingPlan(true)
    setPlanError('')

    const response = await fetch(
      editingPlanId
        ? `http://localhost:8080/api/plans/${editingPlanId}`
        : 'http://localhost:8080/api/plans',
      {
        method: editingPlanId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...planForm,
          price: Number(planForm.price)
        })
      }
    )

    if (!response.ok) {
      throw new Error('Failed to save plan')
    }

    setPlanForm({
      name: '',
      description: '',
      price: '',
      active: true
    })

    setEditingPlanId(null)
    setShowPlanForm(false)

    await loadPlans()

    alert('Plan saved successfully!')
  } catch (error) {
    setPlanError(error.message)
  } finally {
    setSavingPlan(false)
  }
}

async function saveSubscription(e) {
  e.preventDefault()

  try {
    setSavingSubscription(true)
    setSubscriptionError('')

    const response = await fetch(
      editingSubscriptionId
        ? `http://localhost:8080/api/subscriptions/${editingSubscriptionId}`
        : 'http://localhost:8080/api/subscriptions',
      {
        method: editingSubscriptionId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...subscriptionForm,
          customerId: Number(subscriptionForm.customerId),
          planId: Number(subscriptionForm.planId)
        })
      }
    )

    if (!response.ok) {
      throw new Error('Failed to save subscription')
    }

    setSubscriptionForm({
      customerId: '',
      planId: '',
      startDate: '',
      endDate: '',
      status: 'Active'
    })

    setEditingSubscriptionId(null)
    setShowSubscriptionForm(false)

    await loadSubscriptions()

    alert('Subscription saved successfully!')
  } catch (error) {
    setSubscriptionError(error.message)
  } finally {
    setSavingSubscription(false)
  }
}

function editSubscription(subscription) {
  setEditingSubscriptionId(subscription.id)

  setSubscriptionForm({
    customerId: String(subscription.customerId),
    planId: String(subscription.planId),
    startDate: subscription.startDate,
    endDate: subscription.endDate,
    status: subscription.status
  })

  setShowSubscriptionForm(true)
}

function editPlan(plan) {
  setEditingPlanId(plan.id)

  setPlanForm({
    name: plan.name,
    description: plan.description || '',
    price: plan.price,
    active: plan.active
  })

  setShowPlanForm(true)
}

async function deleteSubscription(id) {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this subscription?'
  )

  if (!confirmDelete) return

  try {
    const response = await fetch(
      `http://localhost:8080/api/subscriptions/${id}`,
      { method: 'DELETE' }
    )

    if (!response.ok) {
      throw new Error('Failed to delete subscription')
    }

    await loadSubscriptions()
    alert('Subscription deleted successfully!')
  } catch (error) {
    setSubscriptionError(error.message)
  }
}

async function deletePlan(id) {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this plan?'
  )

  if (!confirmDelete) return

  try {
    const response = await fetch(
      `http://localhost:8080/api/plans/${id}`,
      { method: 'DELETE' }
    )

    if (!response.ok) {
      throw new Error('Failed to delete plan')
    }

    await loadPlans()
    alert('Plan deleted successfully!')
  } catch (error) {
    setPlanError(error.message)
  }
}

useEffect(() => {
  if (active === 'Customers') {
    loadCustomers()
  }
}, [active])

async function loadCustomers() {
  try {
    setLoadingCustomers(true)
    setCustomerError('')

    const response = await fetch('http://localhost:8080/api/customers')

    if (!response.ok) {
      throw new Error('Failed to load customers')
    }

    const data = await response.json()
    setCustomers(data)
  } catch (error) {
    setCustomerError(error.message)
  } finally {
    setLoadingCustomers(false)
  }
}
async function saveCustomer(e) {
  e.preventDefault()

  try {
    setSavingCustomer(true)
    setCustomerError('')

    const response = await fetch(
  editingCustomerId
    ? `http://localhost:8080/api/customers/${editingCustomerId}`
    : 'http://localhost:8080/api/customers',
  {
    method: editingCustomerId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(customerForm)
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || 'Failed to save customer')
    }

    setCustomerForm({
      name: '',
      phone: '',
      email: '',
      address: ''
    })

    setShowCustomerForm(false)
    setEditingCustomerId(null)
    await loadCustomers()

    alert('Customer added successfully!')
  } catch (error) {
    setCustomerError(error.message)
  } finally {
    setSavingCustomer(false)
  }
}
function editCustomer(customer) {
  setEditingCustomerId(customer.id)

  setCustomerForm({
    name: customer.name,
    phone: customer.phone,
    email: customer.email || '',
    address: customer.address || ''
  })

  setShowCustomerForm(true)
}
async function deleteCustomer(id) {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this customer?'
  )

  if (!confirmDelete) return

  try {
    const response = await fetch(
      `http://localhost:8080/api/customers/${id}`,
      { method: 'DELETE' }
    )

    if (!response.ok) {
      throw new Error('Failed to delete customer')
    }

    await loadCustomers()
    alert('Customer deleted successfully!')
  } catch (error) {
    setCustomerError(error.message)
  }
}

  const filteredOrders = orders.filter(order =>
    `${order.id} ${order.customer} ${order.plan}`
      .toLowerCase().includes(search.toLowerCase())
  )

const today = new Date()
const todayDate = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0')
].join('-')

const totalRevenue = payments
  .filter(p => p.status?.toLowerCase() === 'completed')
  .reduce((total, p) => total + Number(p.amount || 0), 0)

const stats = [
  {
    title: 'Total Customers',
    value: customers.length,
    change: 'Live',
    icon: Users
  },

{
  title: 'Total Revenue',
  value: `₹${totalRevenue.toLocaleString('en-IN')}`,
  change: 'Completed Payments',
  icon: IndianRupee
},
  {
    title: 'Active Subscriptions',
    value: subscriptions.filter(s => s.status?.toLowerCase() === 'active').length,
    change: 'Live',
    icon: CalendarDays
  },
  {
    title: 'Total Tiffin Plans',
    value: plans.length,
    change: 'Live',
    icon: Utensils
  },
  {
    title: "Today's Kitchen Tasks",
    value: kitchenTasks.filter(t => t.mealDate === todayDate).length,
    change: 'Live',
    icon: Utensils
  },
  {
    title: "Today's Deliveries",
    value: deliveries.filter(d => d.mealDate === todayDate).length,
    change: 'Live',
    icon: Truck
  },
  {
    title: 'Pending Deliveries',
    value: deliveries.filter(d => d.deliveryStatus?.toLowerCase() !== 'delivered').length,
    change: 'Live',
    icon: Package
  }
]

const customerGrowthData = Array.from({ length: 6 }, (_, index) => {
  const date = new Date()
  date.setDate(1)
  date.setMonth(date.getMonth() - (5 - index))

  const count = customers.filter(customer => {
    const created = new Date(customer.createdAt)

    return (
      created.getMonth() === date.getMonth() &&
      created.getFullYear() === date.getFullYear()
    )
  }).length

  return {
    month: date.toLocaleString('en-IN', { month: 'short' }),
    customers: count
  }
})

const subscriptionStatusData = [
  {
    name: 'Active',
    value: subscriptions.filter(s => s.status?.toLowerCase() === 'active').length
  },
  {
    name: 'Expired',
    value: subscriptions.filter(s => s.status?.toLowerCase() === 'expired').length
  },
  {
    name: 'Cancelled',
    value: subscriptions.filter(s => s.status?.toLowerCase() === 'cancelled').length
  }
]

const subscriptionColors = ['#16a34a', '#f59e0b', '#ef4444']

const kitchenStatusData = [
  {
    name: 'Pending',
    value: kitchenTasks.filter(t => t.status?.toLowerCase() === 'pending').length
  },
  {
    name: 'In Progress',
    value: kitchenTasks.filter(t => t.status?.toLowerCase() === 'in progress').length
  },
  {
    name: 'Completed',
    value: kitchenTasks.filter(t => t.status?.toLowerCase() === 'completed').length
  }
]

const kitchenColors = ['#f59e0b', '#3b82f6', '#16a34a']

const deliveryStatusData = [
  {
    name: 'Assigned',
    value: deliveries.filter(d => d.deliveryStatus?.toLowerCase() === 'assigned').length
  },
  {
    name: 'In Transit',
    value: deliveries.filter(d => d.deliveryStatus?.toLowerCase() === 'in transit').length
  },
  {
    name: 'Delivered',
    value: deliveries.filter(d => d.deliveryStatus?.toLowerCase() === 'delivered').length
  }
]

const deliveryColors = ['#f59e0b', '#3b82f6', '#16a34a']

function exportReports() {
  const data = reportPayments.map(p => ({
    PaymentID: p.id,
    SubscriptionID: p.subscriptionId,
    Amount: p.amount,
    PaymentMethod: p.paymentMethod,
    Status: p.status,
    PaymentDate: p.paymentDate
  }))

  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Reports')
  XLSX.writeFile(workbook, 'Tomato_Live_Reports.xlsx')
}



  return (
    <div className="app">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">🍅</div>
          <div>
            <h2>Tomato Live</h2>
            <span>Food Management</span>
          </div>
        </div>

        <div className="menu-label">MENU</div>
        <nav>
          {menu.map(item => {
            const Icon = item.icon
            return (
              <button
                key={item.name}
                className={`nav-item ${active === item.name ? 'active' : ''}`}
                onClick={() => {
                  setActive(item.name)
                  setSidebarOpen(false)
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">AD</div>
            <div>
              <strong>Admin User</strong>
              <span>Administrator</span>
            </div>
            <LogOut size={17} />
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu />
          </button>
          <div>
            <h2>{active}</h2>
            <p>Welcome back! Here's what's happening today.</p>
          </div>
          <div className="top-actions">
            <label className="search">
              <Search size={18} />
              <input
                placeholder="Search orders..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>
            <button className="notification"><Bell size={19} /><i /></button>
            <div className="top-avatar">AD <ChevronDown size={14} /></div>
          </div>
        </header>

        {active === 'Dashboard' ? (
          <div className="content">
            <div className="welcome">
              <div>
                <h1>Good morning, Admin! 👋</h1>
                <p>Here's your restaurant overview for today.</p>
              </div>
              <div className="date"><CalendarDays size={17} /> {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
            </div>

            <section className="stats">
              {stats.map(item => {
                const Icon = item.icon
                return (
                  <article className="stat-card" key={item.title}>
                    <div className="stat-top">
                      <div className="stat-icon"><Icon size={21} /></div>
                      <span className="growth"><TrendingUp size={14} /> {item.change}</span>
                    </div>
                    <p>{item.title}</p>
                    <h2>{item.value}</h2>
                  </article>
                )
              })}
            </section>
		
<section className="panel">
  <div className="panel-header">
    <h2>Customer Growth</h2>
    <span>Last 6 Months</span>
  </div>

  <div style={{ width: '100%', height: 300 }}>
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={customerGrowthData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="customers"
          stroke="#16a34a"
          strokeWidth={3}
          dot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
</section>


<section className="panel">
  <div className="panel-header">
    <h2>Subscription Status</h2>
    <span>Current Overview</span>
  </div>

  <div style={{ width: '100%', height: 300 }}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={subscriptionStatusData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label
        >
          {subscriptionStatusData.map((entry, index) => (
            <Cell
              key={entry.name}
              fill={subscriptionColors[index]}
            />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  </div>
</section>


<section className="panel">
  <div className="panel-header">
    <h2>Kitchen Overview</h2>
    <span>Task Status</span>
  </div>

  <div style={{ width: '100%', height: 300 }}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={kitchenStatusData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label
        >
          {kitchenStatusData.map((entry, index) => (
            <Cell
              key={entry.name}
              fill={kitchenColors[index]}
            />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  </div>
</section>

<section className="panel">
  <div className="panel-header">
    <h2>Delivery Overview</h2>
    <span>Delivery Status</span>
  </div>

  <div style={{ width: '100%', height: 300 }}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={deliveryStatusData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label
        >
          {deliveryStatusData.map((entry, index) => (
            <Cell
              key={entry.name}
              fill={deliveryColors[index]}
            />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  </div>
</section>




            <section className="middle-grid">
              <article className="panel">
                <div className="panel-heading">
                  <div><h3>Order Overview</h3><p>Today's order activity</p></div>
                  <span className="live">● Live</span>
                </div>
                <div className="order-summary">
                  <div><span className="dot orange" /><p>Pending</p><strong>18</strong></div>
                  <div><span className="dot blue" /><p>Preparing</p><strong>32</strong></div>
                  <div><span className="dot green" /><p>Delivered</p><strong>92</strong></div>
                </div>
                <div className="progress"><span /></div>
                <p className="progress-label">65% of today's orders completed</p>
              </article>

              <article className="panel revenue">
                <div className="panel-heading">
                  <div><h3>Revenue Summary</h3><p>This month's earnings</p></div>
                  <IndianRupee size={23} />
                </div>
                <h1>₹4,82,650</h1>
                <span className="growth"><TrendingUp size={14} /> 12.8% compared to last month</span>
                <div className="revenue-bars">
                  {[35, 55, 42, 72, 48, 85, 65, 95, 58, 78, 62, 90].map((height, i) =>
                    <div key={i} style={{ height: `${height}%` }} />
                  )}
                </div>
                <div className="months"><span>Jan</span><span>Jun</span><span>Dec</span></div>
              </article>
            </section>

            <section className="panel table-panel">
              <div className="panel-heading">
                <div><h3>Recent Orders</h3><p>Monitor your latest customer orders</p></div>
                <button className="view-btn" onClick={() => setActive('Kitchen')}>View All Orders →</button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>ORDER ID</th><th>CUSTOMER</th><th>PLAN</th><th>DELIVERY TIME</th><th>STATUS</th></tr></thead>
                  <tbody>
                    {filteredOrders.map(order => (
                      <tr key={order.id}>
                        <td className="order-id">{order.id}</td>
                        <td>{order.customer}</td>
                        <td>{order.plan}</td>
                        <td><Clock size={14} /> {order.time}</td>
                        <td><span className={`status ${order.status.toLowerCase()}`}>{order.status}</span></td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && <tr><td colSpan="5">No matching orders found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bottom-grid">
              <article className="panel">
                <h3>Kitchen Status</h3>
                <p className="muted">Current preparation progress</p>
                <div className="kitchen-row"><span>Lunch Preparation</span><strong>85%</strong></div>
                <div className="progress"><span style={{ width: '85%' }} /></div>
                <div className="kitchen-row"><span>Dinner Preparation</span><strong>20%</strong></div>
                <div className="progress"><span style={{ width: '20%' }} /></div>
              </article>
              <article className="panel">
                <h3>Quick Summary</h3>
                <div className="summary-line"><CheckCircle2 /> Completed deliveries <strong>92</strong></div>
                <div className="summary-line"><AlertCircle /> Pending payments <strong>₹8,500</strong></div>
                <div className="summary-line"><Package /> New subscriptions <strong>14</strong></div>
              </article>
            </section>
            <footer>© 2026 Tomato Live. All rights reserved.</footer>
          </div>
) : active === 'Tiffin Plans' ? (
  <div className="content">
    <section className="panel table-panel">
      <div className="panel-heading">
        <div>
          <h3>Tiffin Plan Management</h3>
          <p>Manage your available tiffin plans</p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="view-btn" onClick={loadPlans}>
            Refresh
          </button>

          <button
            className="primary-btn"
            style={{ marginTop: 0 }}
            onClick={() => {
              setEditingPlanId(null)
              setPlanForm({
                name: '',
                description: '',
                price: '',
                active: true
              })
              setShowPlanForm(true)
            }}
          >
            + Add Plan
          </button>
        </div>
      </div>

      {showPlanForm && (
        <form className="customer-form" onSubmit={savePlan}>
          <h3>{editingPlanId ? 'Edit Tiffin Plan' : 'Add New Tiffin Plan'}</h3>

          <input
            placeholder="Plan Name"
            value={planForm.name}
            onChange={e => setPlanForm({ ...planForm, name: e.target.value })}
            required
          />

          <input
            placeholder="Description"
            value={planForm.description}
            onChange={e => setPlanForm({ ...planForm, description: e.target.value })}
          />

          <input
            type="number"
            placeholder="Price (₹)"
            min="1"
            step="0.01"
            value={planForm.price}
            onChange={e => setPlanForm({ ...planForm, price: e.target.value })}
            required
          />

          <select
            value={String(planForm.active)}
            onChange={e => setPlanForm({
              ...planForm,
              active: e.target.value === 'true'
            })}
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <button className="primary-btn" type="submit" disabled={savingPlan}>
            {savingPlan ? 'Saving...' : 'Save Plan'}
          </button>

          <button
            type="button"
            className="view-btn"
            onClick={() => {
              setShowPlanForm(false)
              setEditingPlanId(null)
            }}
          >
            Cancel
          </button>
        </form>
      )}

      {loadingPlans ? (
        <p>Loading plans...</p>
      ) : planError ? (
        <p style={{ color: 'red' }}>{planError}</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>PLAN NAME</th>
                <th>DESCRIPTION</th>
                <th>PRICE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {plans.map(plan => (
                <tr key={plan.id}>
                  <td>{plan.id}</td>
                  <td>{plan.name}</td>
                  <td>{plan.description || '-'}</td>
                  <td>₹{plan.price}</td>
                  <td>
                    <span className={`status ${plan.active ? 'delivered' : 'pending'}`}>
                      {plan.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className="view-btn"
                      onClick={() => editPlan(plan)}
                    >
                      Edit
                    </button>

                    <button
                      className="view-btn"
                      onClick={() => deletePlan(plan.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {plans.length === 0 && (
                <tr>
                  <td colSpan="6">No tiffin plans found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  </div>
        ) : active === 'Customers' ? (
  <div className="content">
    <section className="panel table-panel">
      <div className="panel-heading">
        <div>
          <h3>Customer Management</h3>
          <p>Manage your registered customers</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
  <button className="view-btn" onClick={loadCustomers}>
    Refresh
  </button>

  <button
  type="button"
  className="primary-btn"
  style={{ marginTop: 0 }}
  onClick={() => setShowCustomerForm(true)}
>
  + Add Customer
</button>
</div>
      </div>
      {showCustomerForm && (
  <form className="customer-form" onSubmit={saveCustomer}>
    <h3>Add New Customer</h3>

    <input
      placeholder="Customer Name"
      value={customerForm.name}
      onChange={e => setCustomerForm({ ...customerForm, name: e.target.value })}
      required
    />

    <input
      placeholder="10-digit Phone Number"
      value={customerForm.phone}
      maxLength="10"
      pattern="[0-9]{10}"
      onChange={e => setCustomerForm({ ...customerForm, phone: e.target.value })}
      required
    />

    <input
      type="email"
      placeholder="Email Address"
      value={customerForm.email}
      onChange={e => setCustomerForm({ ...customerForm, email: e.target.value })}
    />

    <input
      placeholder="Address"
      value={customerForm.address}
      onChange={e => setCustomerForm({ ...customerForm, address: e.target.value })}
    />

    <button className="primary-btn" type="submit" disabled={savingCustomer}>
      {savingCustomer ? 'Saving...' : 'Save Customer'}
    </button>

    <button
      type="button"
      className="view-btn"
      onClick={() => setShowCustomerForm(false)}
    >
      Cancel
    </button>
  </form>
)}

      {loadingCustomers ? (
        <p>Loading customers...</p>
      ) : customerError ? (
        <p style={{ color: 'red' }}>{customerError}</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>NAME</th>
                <th>PHONE</th>
                <th>EMAIL</th>
                <th>ADDRESS</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(customer => (
                <tr key={customer.id}>
                  <td>{customer.id}</td>
                  <td>{customer.name}</td>
                  <td>{customer.phone}</td>
                  <td>{customer.email || '-'}</td>
                  <td>{customer.address || '-'}</td>
                  <td>
                    <span className={`status ${customer.active ? 'delivered' : 'pending'}`}>
                      {customer.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: '8px' }}>
  <button
    type="button"
    className="view-btn"
    onClick={() => editCustomer(customer)}
  >
    Edit
  </button>

  <button
    type="button"
    className="view-btn"
    onClick={() => deleteCustomer(customer.id)}
  >
    Delete
  </button>
</td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr><td colSpan="7">No customers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  </div>
) : active === 'Subscriptions' ? (
  <div className="content">
    <section className="panel table-panel">
      <div className="panel-heading">
        <div>
          <h3>Subscription Management</h3>
          <p>Manage customer tiffin subscriptions</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="view-btn" onClick={loadSubscriptions}>
            Refresh
          </button>
          <button
            className="primary-btn"
            style={{ marginTop: 0 }}
            onClick={() => {
              setEditingSubscriptionId(null)
              setSubscriptionForm({
                customerId: '',
                planId: '',
                startDate: '',
                endDate: '',
                status: 'Active'
              })
              setShowSubscriptionForm(true)
            }}
          >
            + Add Subscription
          </button>
        </div>
      </div>

      {showSubscriptionForm && (
        <form className="customer-form" onSubmit={saveSubscription}>
          <h3>{editingSubscriptionId ? 'Edit Subscription' : 'Add New Subscription'}</h3>

          <select
            value={subscriptionForm.customerId}
            onChange={e => setSubscriptionForm({ ...subscriptionForm, customerId: e.target.value })}
            required
          >
            <option value="">Select Customer</option>
            {customers.map(customer => (
              <option key={customer.id} value={customer.id}>
                {customer.name} - {customer.phone}
              </option>
            ))}
          </select>

          <select
            value={subscriptionForm.planId}
            onChange={e => setSubscriptionForm({ ...subscriptionForm, planId: e.target.value })}
            required
          >
            <option value="">Select Tiffin Plan</option>
            {plans.map(plan => (
              <option key={plan.id} value={plan.id}>{plan.name}</option>
            ))}
          </select>

          <label>Start Date</label>
          <input
            type="date"
            value={subscriptionForm.startDate}
            onChange={e => setSubscriptionForm({ ...subscriptionForm, startDate: e.target.value })}
            required
          />

          <label>End Date</label>
          <input
            type="date"
            value={subscriptionForm.endDate}
            onChange={e => setSubscriptionForm({ ...subscriptionForm, endDate: e.target.value })}
            required
          />

          <select
            value={subscriptionForm.status}
            onChange={e => setSubscriptionForm({ ...subscriptionForm, status: e.target.value })}
          >
            <option value="Active">Active</option>
            <option value="Paused">Paused</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button className="primary-btn" type="submit" disabled={savingSubscription}>
            {savingSubscription ? 'Saving...' : 'Save Subscription'}
          </button>

          <button
            type="button"
            className="view-btn"
            onClick={() => {
              setShowSubscriptionForm(false)
              setEditingSubscriptionId(null)
            }}
          >
            Cancel
          </button>
        </form>
      )}

      {subscriptionError && <p style={{ color: 'red' }}>{subscriptionError}</p>}

      {loadingSubscriptions ? (
        <p>Loading subscriptions...</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>CUSTOMER ID</th>
                <th>PLAN ID</th>
                <th>START DATE</th>
                <th>END DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map(subscription => (
                <tr key={subscription.id}>
                  <td>{subscription.id}</td>
                  <td>{subscription.customerId}</td>
                  <td>{subscription.planId}</td>
                  <td>{subscription.startDate}</td>
                  <td>{subscription.endDate}</td>
                  <td>{subscription.status}</td>
                  <td>
                    <button className="view-btn" onClick={() => editSubscription(subscription)}>Edit</button>
                    <button className="view-btn" onClick={() => deleteSubscription(subscription.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {subscriptions.length === 0 && (
                <tr><td colSpan="7">No subscriptions found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  </div>
) : active === 'Payments' ? (
  <div className="content">
    <section className="panel table-panel">
      <div className="panel-heading">
        <div>
          <h3>Payments Management</h3>
          <p>Manage customer payments and transactions</p>
        </div>
	<button
  className="primary-btn"
  onClick={() => setShowPaymentForm(true)}
>
  + Add Payment
</button>
      </div>
	
	{showPaymentForm && (
  <form className="panel" onSubmit={savePayment}>
    <h3>Add Payment</h3>

    <label>Subscription ID</label>
    <input
      type="number"
      value={paymentForm.subscriptionId}
      onChange={(e) => setPaymentForm({
        ...paymentForm,
        subscriptionId: e.target.value
      })}
      required
    />

    <label>Amount</label>
    <input
      type="number"
      value={paymentForm.amount}
      onChange={(e) => setPaymentForm({
        ...paymentForm,
        amount: e.target.value
      })}
      required
    />

    <label>Payment Method</label>
    <select
      value={paymentForm.paymentMethod}
      onChange={(e) => setPaymentForm({
        ...paymentForm,
        paymentMethod: e.target.value
      })}
    >
      <option value="UPI">UPI</option>
      <option value="Cash">Cash</option>
      <option value="Card">Card</option>
      <option value="Bank Transfer">Bank Transfer</option>
    </select>

    <label>Status</label>
    <select
      value={paymentForm.status}
      onChange={(e) => setPaymentForm({
        ...paymentForm,
        status: e.target.value
      })}
    >
      <option value="Completed">Completed</option>
      <option value="Pending">Pending</option>
      <option value="Failed">Failed</option>
    </select>

    <button className="primary-btn" type="submit">
      Save Payment
    </button>

    <button
      type="button"
      className="view-btn"
      onClick={() => setShowPaymentForm(false)}
    >
      Cancel
    </button>
  </form>
)}	

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Subscription ID</th>
            <th>Amount</th>
            <th>Payment Method</th>
            <th>Status</th>
            <th>Payment Date</th>
	    <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {payments.map(payment => (
            <tr key={payment.id}>
              <td>{payment.id}</td>
              <td>{payment.subscriptionId}</td>
              <td>₹{payment.amount}</td>
              <td>{payment.paymentMethod}</td>
              <td>{payment.status}</td>
              <td>{payment.paymentDate?.split('T')[0]}</td>
<td>
  <button
    className="view-btn"
    onClick={() => editPayment(payment)}
  >
    Edit
  </button>
<button
  className="view-btn"
  onClick={() => deletePayment(payment.id)}
>
  Delete
</button>
</td>fv
            </tr>
          ))}

          {payments.length === 0 && (
            <tr>
              <td colSpan="7">No payments found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  </div>

) : active === 'Reports' ? (
  <div className="content">
    <section className="panel table-panel">
      <h3>Reports</h3>
      <p>Revenue, payment and subscription reports</p>
<div style={{ margin: '20px 0' }}>
  <label>Filter Reports by Date: </label>
  <input
    type="date"
    value={reportDate}
    onChange={(e) => setReportDate(e.target.value)}
  />
  <button
    onClick={() => setReportDate('')}
    style={{ marginLeft: '10px' }}
  >
    Clear Filter
  </button>
<button
  onClick={exportReports}
  style={{ marginLeft: '10px' }}
>
  Export to Excel
</button>
</div>

<div className="report-cards">
  <div className="report-card">
    <h4>Total Revenue</h4>
    <h2>₹{reportPayments.reduce(
      (total, p) =>
        p.status === 'Completed'
          ? total + Number(p.amount)
          : total,
      0
    )}</h2>
  </div>

  <div className="report-card">
    <h4>Total Payments</h4>
    <h2>{reportPayments.length}</h2>
  </div>

  <div className="report-card">
    <h4>Completed Payments</h4>
    <h2>{reportPayments.filter(p => p.status === 'Completed').length}</h2>
  </div>

  <div className="report-card">
    <h4>Active Subscriptions</h4>
    <h2>{subscriptions.filter(s => s.status === 'Active').length}</h2>
  </div>
</div>

<div style={{ marginTop: '20px' }}>
  <h3>Subscription Summary</h3>
  <div style={{ width: '100%', height: '300px', marginTop: '20px' }}>
  <ResponsiveContainer width="100%" height="100%">
    <PieChart>
      <Pie
        data={[
          { name: 'Active', value: subscriptions.filter(s => s.status === 'Active').length },
          { name: 'Paused', value: subscriptions.filter(s => s.status === 'Paused').length },
          { name: 'Expired', value: subscriptions.filter(s => s.status === 'Expired').length }
        ]}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="50%"
        outerRadius={100}
        label
      >
        <Cell fill="#16a34a" />
        <Cell fill="#f59e0b" />
        <Cell fill="#ef4444" />
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  </ResponsiveContainer>
</div>
  <p>Total Subscriptions: {subscriptions.length}</p>
  <p>Active: {subscriptions.filter(s => s.status === 'Active').length}</p>
  <p>Paused: {subscriptions.filter(s => s.status === 'Paused').length}</p>
  <p>Expired: {subscriptions.filter(s => s.status === 'Expired').length}</p>
</div>

<div style={{ marginTop: '25px', height: '300px' }}>
  <h3>Revenue Chart</h3>
  <ResponsiveContainer width="100%" height="100%">
    <LineChart
      data={payments
        .filter(p => p.status === 'Completed')
        .map(p => ({
          date: p.paymentDate?.split('T')[0],
          revenue: Number(p.amount)
        }))}
    >
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="date" />
      <YAxis />
      <Tooltip />
      <Line
        type="monotone"
        dataKey="revenue"
        stroke="#16a34a"
        strokeWidth={3}
      />
    </LineChart>
  </ResponsiveContainer>
</div>

<div style={{ marginTop: '20px' }}>
  <h3>Daily Revenue</h3>
  {payments
    .filter(p => p.status === 'Completed')
    .map(p => (
      <p key={p.id}>
        {p.paymentDate?.split('T')[0]} — ₹{p.amount}
      </p>
    ))}
</div>
    </section>
  </div>

) : active === 'Settings' ? (
  <div className="content">
    <section className="panel table-panel">
      <h3>Settings</h3>
      <p>Manage your Tomato Live application settings.</p>

      <div className="report-card">
        <h3>Admin Profile</h3>
        <p>Name: Admin User</p>
        <p>Role: Administrator</p>
      </div>

      <div className="report-card">
        <h3>Application Settings</h3>
        <p>Application Name: Tomato Live</p>
        <p>Currency: Indian Rupee (₹)</p>
        <p>Timezone: Asia/Kolkata</p>
      </div>

      <div className="report-card">
        <h3>System Information</h3>
        <p>Frontend: React + Vite</p>
        <p>Backend: Spring Boot</p>
        <p>Database: PostgreSQL</p>
      </div>
    </section>
  </div>

) : active === 'Kitchen' ? (  <div className="content">
    <section className="panel table-panel">
      <div className="panel-heading">
        <div>
          <h3>Kitchen Management</h3>
          <p>Manage daily meal preparation</p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="view-btn" onClick={loadKitchenTasks}>
            Refresh
          </button>

          <button
            className="primary-btn"
            style={{ marginTop: 0 }}
            onClick={() => {
              setEditingKitchenId(null)
              setKitchenForm({
                mealDate: '',
                mealType: 'Veg',
                quantity: '',
                status: 'Pending',
                notes: ''
              })
              setShowKitchenForm(true)
            }}
          >
            + Add Kitchen Task
          </button>
        </div>
      </div>

      {showKitchenForm && (
        <form className="customer-form" onSubmit={saveKitchenTask}>
          <h3>{editingKitchenId ? 'Edit Kitchen Task' : 'Add Kitchen Task'}</h3>

          <label>Meal Date</label>
          <input
            type="date"
            value={kitchenForm.mealDate}
            onChange={e => setKitchenForm({ ...kitchenForm, mealDate: e.target.value })}
            required
          />

          <label>Meal Type</label>
          <select
            value={kitchenForm.mealType}
            onChange={e => setKitchenForm({ ...kitchenForm, mealType: e.target.value })}
          >
            <option value="Veg">Veg</option>
            <option value="Non-Veg">Non-Veg</option>
          </select>

          <label>Quantity</label>
          <input
            type="number"
            min="1"
            value={kitchenForm.quantity}
            onChange={e => setKitchenForm({ ...kitchenForm, quantity: e.target.value })}
            required
          />

          <label>Status</label>
          <select
            value={kitchenForm.status}
            onChange={e => setKitchenForm({ ...kitchenForm, status: e.target.value })}
          >
            <option value="Pending">Pending</option>
            <option value="Preparing">Preparing</option>
            <option value="Ready">Ready</option>
          </select>

          <label>Notes</label>
          <input
            type="text"
            value={kitchenForm.notes}
            onChange={e => setKitchenForm({ ...kitchenForm, notes: e.target.value })}
          />

          <button className="primary-btn" type="submit" disabled={savingKitchen}>
            {savingKitchen ? 'Saving...' : 'Save Kitchen Task'}
          </button>

          <button
            type="button"
            className="view-btn"
            onClick={() => {
              setShowKitchenForm(false)
              setEditingKitchenId(null)
            }}
          >
            Cancel
          </button>
        </form>
      )}

      {kitchenError && <p style={{ color: 'red' }}>{kitchenError}</p>}

      {loadingKitchen ? (
        <p>Loading kitchen tasks...</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>MEAL DATE</th>
                <th>MEAL TYPE</th>
                <th>QUANTITY</th>
                <th>STATUS</th>
                <th>NOTES</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {kitchenTasks.map(task => (
                <tr key={task.id}>
                  <td>{task.id}</td>
                  <td>{task.mealDate}</td>
                  <td>{task.mealType}</td>
                  <td>{task.quantity}</td>
                  <td>{task.status}</td>
                  <td>{task.notes}</td>
                  <td>
                    <button className="view-btn" onClick={() => editKitchenTask(task)}>
                      Edit
                    </button>
                    <button className="view-btn" onClick={() => deleteKitchenTask(task.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {kitchenTasks.length === 0 && (
                <tr><td colSpan="7">No kitchen tasks found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  </div>
) : active === 'Deliveries' ? (
  <div className="content">
    <section className="panel placeholder">
      <div className="panel-header">
  <h2>Delivery Management</h2>

  <button
    className="primary-btn"
    onClick={() => {
      setEditingDeliveryId(null)
      setShowDeliveryForm(true)
    }}
  >
    + Add Delivery
  </button>
</div>

{deliveryError && <p className="error">{deliveryError}</p>}

{loadingDeliveries && <p>Loading deliveries...</p>}
<div className="table-container">
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Date</th>
        <th>Meal</th>
        <th>Quantity</th>
        <th>Delivery Person</th>
        <th>Address</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
    </thead>

    <tbody>
      {deliveries.map((delivery) => (
        <tr key={delivery.id}>
          <td>{delivery.id}</td>
          <td>{delivery.mealDate}</td>
          <td>{delivery.mealType}</td>
          <td>{delivery.quantity}</td>
          <td>{delivery.deliveryPerson}</td>
          <td>{delivery.deliveryAddress}</td>
          <td>{delivery.deliveryStatus}</td>
          <td>
            <button
              className="view-btn"
              onClick={() => editDelivery(delivery)}
            >
              Edit
            </button>

            <button
              className="view-btn"
              onClick={() => deleteDelivery(delivery.id)}
            >
              Delete
            </button>
          </td>
        </tr>
      ))}

      {deliveries.length === 0 && !loadingDeliveries && (
        <tr>
          <td colSpan="8">No deliveries found.</td>
        </tr>
      )}
    </tbody>
  </table>
</div>
{showDeliveryForm && (
  <form className="panel" onSubmit={saveDelivery}>
    <h3>{editingDeliveryId ? 'Edit Delivery' : 'Add Delivery'}</h3>

    <label>Meal Date</label>
    <input
      type="date"
      value={deliveryForm.mealDate}
      onChange={(e) => setDeliveryForm({...deliveryForm, mealDate: e.target.value})}
      required
    />

    <label>Meal Type</label>
    <select
      value={deliveryForm.mealType}
      onChange={(e) => setDeliveryForm({...deliveryForm, mealType: e.target.value})}
    >
      <option value="Veg">Veg</option>
      <option value="Non-Veg">Non-Veg</option>
    </select>

    <label>Quantity</label>
    <input
      type="number"
      value={deliveryForm.quantity}
      onChange={(e) => setDeliveryForm({...deliveryForm, quantity: e.target.value})}
      required
    />

    <label>Delivery Person</label>
    <input
      value={deliveryForm.deliveryPerson}
      onChange={(e) => setDeliveryForm({...deliveryForm, deliveryPerson: e.target.value})}
      required
    />

    <label>Delivery Address</label>
    <input
      value={deliveryForm.deliveryAddress}
      onChange={(e) => setDeliveryForm({...deliveryForm, deliveryAddress: e.target.value})}
      required
    />

    <label>Status</label>
    <select
      value={deliveryForm.deliveryStatus}
      onChange={(e) => setDeliveryForm({...deliveryForm, deliveryStatus: e.target.value})}
    >
      <option value="Assigned">Assigned</option>
      <option value="Out for Delivery">Out for Delivery</option>
      <option value="Delivered">Delivered</option>
    </select>

    <label>Notes</label>
    <textarea
      value={deliveryForm.notes}
      onChange={(e) => setDeliveryForm({...deliveryForm, notes: e.target.value})}
    />

    <button className="primary-btn" type="submit" disabled={savingDelivery}>
      {savingDelivery ? 'Saving...' : 'Save Delivery'}
    </button>

    <button type="button" className="view-btn" onClick={() => setShowDeliveryForm(false)}>
      Cancel
    </button>
  </form>
)}
    </section>
  </div>) : active === 'Live Tracking' ? (
  <div className="content">
    <section className="panel">
      <div className="panel-header">
        <h2>Live Rider Tracking</h2>
        <span>
          {trackingConnected ? '🟢 Connected' : '⚪ Not connected'}
        </span>
      </div>

      <p>Enter an order ID to monitor its delivery in real time.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setTrackingData(null)
          setTrackingError('')
          setActiveTrackingOrderId(trackingOrderId.trim())
        }}
      >
        <label>Order ID</label>
        <input
          type="text"
          value={trackingOrderId}
          onChange={(e) => setTrackingOrderId(e.target.value)}
          placeholder="Enter order UUID"
          required
        />

        <button className="primary-btn" type="submit">
          Track Order
        </button>
      </form>

      {trackingError && (
        <p className="error">{trackingError}</p>
      )}

      {trackingData && (
        <div className="panel">
          <h3>Order Information</h3>

          <p>
            <strong>Order Status:</strong>{' '}
            {trackingData.order?.status || 'Unknown'}
          </p>

          <p>
            <strong>Rider ID:</strong>{' '}
            {trackingData.order?.riderId || 'Not assigned'}
          </p>

          <p>
            <strong>Rider Status:</strong>{' '}
            {trackingData.riderOnline ? 'Online' : 'Offline'}
          </p>

          <h3>Rider Location</h3>

          {trackingData.riderLocation?.latitude != null &&
           trackingData.riderLocation?.longitude != null ? (
            <>
              <p>
                Latitude: {trackingData.riderLocation.latitude}
              </p>
              <p>
                Longitude: {trackingData.riderLocation.longitude}
              </p>

              <a
                href={`https://www.google.com/maps?q=${trackingData.riderLocation.latitude},${trackingData.riderLocation.longitude}`}
                target="_blank"
                rel="noreferrer"
              >
                Open Rider Location in Google Maps
              </a>
		
<div style={{
  marginTop: '20px',
  width: '100%',
  height: '400px',
  borderRadius: '12px',
  overflow: 'hidden'
}}>
  <MapContainer
    center={[
      trackingData.riderLocation.latitude,
      trackingData.riderLocation.longitude
    ]}
    zoom={15}
    scrollWheelZoom={true}
    style={{ height: '100%', width: '100%' }}
  >
    <TileLayer
      attribution='&copy; OpenStreetMap contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />

    <Marker
      position={[
        trackingData.riderLocation.latitude,
        trackingData.riderLocation.longitude
      ]}
    >
      <Popup>Rider's Current Location</Popup>
    </Marker>

    {trackingData.order?.deliveryLatitude != null &&
     trackingData.order?.deliveryLongitude != null && (
      <>
        <Marker
          position={[
            trackingData.order.deliveryLatitude,
            trackingData.order.deliveryLongitude
          ]}
        >
          <Popup>Customer Delivery Location</Popup>
        </Marker>

        <Polyline
          positions={[
            [
              trackingData.riderLocation.latitude,
              trackingData.riderLocation.longitude
            ],
            [
              trackingData.order.deliveryLatitude,
              trackingData.order.deliveryLongitude
            ]
          ]}
          pathOptions={{ color: 'blue', weight: 4 }}
        />
      </>
    )}
  </MapContainer>
</div>

            </>
          ) : (
            <p>Rider location is not available yet.</p>
          )}
        </div>
      )}
    </section>
  </div>
) : (
  <div className="content">
    <section className="panel placeholder">
      <div className="stat-icon"><Package size={28} /></div>
      <h2>{active}</h2>
      <p>This section is ready for implementation.</p>
      <button className="primary-btn" onClick={() => setActive('Dashboard')}>
        Back to Dashboard
      </button>
    </section>
  </div>
)}
      </main>
    </div>
  )
}

export default App