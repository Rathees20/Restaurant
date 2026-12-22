import { publishUpdate } from './socket'

const API_BASE_URL = 'http://localhost:5000/api/v1'

async function request(path, { method = 'GET', body } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  
    try {
      const user = JSON.parse(localStorage.getItem('restaurant-user') || 'null')
      if (user?.token) headers.Authorization = `Bearer ${user.token}`
    } catch (error) {
      console.error('Could not read the staff session.', error)
    }
  

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    credentials: 'include',
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const text = await response.text()
  let result

  if (text) {
    try {
      result = JSON.parse(text)
    } catch {
      result = text
    }
  }

  if (!response.ok) {
    // if (response.status === 401 && result?.error?.code === 'INVALID_TOKEN') {
    //   localStorage.removeItem('restaurant-user')
    //   window.dispatchEvent(new Event('restaurant-session-expired'))
    // }

    const validationErrors = result?.errors
    const validationMessage = Array.isArray(validationErrors)
      ? validationErrors.map((error) => typeof error === 'string' ? error : error?.message).filter(Boolean).join('; ')
      : validationErrors && typeof validationErrors === 'object'
        ? Object.entries(validationErrors).map(([field, errors]) => {
          const messages = Array.isArray(errors) ? errors.join(', ') : errors
          return typeof messages === 'string' ? `${field}: ${messages}` : ''
        }).filter(Boolean).join('; ')
        : ''
    const message = typeof result === 'string'
      ? result
      : result?.message || result?.error?.message || result?.error || validationMessage || response.statusText
    const field = result?.field || result?.error?.field
    const isHtmlResponse = typeof result === 'string' && /<!doctype html|<html[\s>]/i.test(result)
    const readableMessage = isHtmlResponse
      ? response.status === 409
        ? 'This order’s current status does not allow that update. Refresh the kitchen board and try again.'
        : `The server returned an unexpected response (${response.status}).`
      : message || `Request failed with status ${response.status}.`
    throw new Error(`${readableMessage}${field ? ` (${field})` : ''}`)
  }

  return result && typeof result === 'object' && 'data' in result ? result.data : result
}

function publishList(type, data) {
  publishUpdate(type, data)
  return data
}

function normalizeMenuItem(item) {
  const category = item.category
  return {
    ...item,
    categoryId: item.categoryId ?? (typeof category === 'object' ? category?.id : undefined),
    category: typeof category === 'string' ? category : category?.name || '',
    image: item.image || item.imageUrl || item.imageURL || item.image_url || '',
    price: item.price ?? item.priceRate ?? item.price_rate ?? item.rate ?? item.unitPrice ?? item.unit_price,
  }
}

function normalizeOrder(order) {
  const tableNumber = Number(order.tableNumber ?? order.table_number)
  const items = order.items ?? order.orderItems ?? order.order_items
  if (!Array.isArray(items)) {
    throw new Error(`Order ${order.id ?? ''} did not include an items list.`)
  }
  return {
    ...order,
    tableNumber: Number.isFinite(tableNumber) ? tableNumber : order.tableNumber,
    items: items.map((item) => {
      const menuItem = item.menuItem ?? item.menu_item ?? {}
      const normalized = normalizeMenuItem({
        ...menuItem,
        ...item,
        price: item.price ?? item.priceRate ?? item.price_rate ?? item.rate ?? item.unitPrice ?? item.unit_price
          ?? menuItem.price ?? menuItem.priceRate ?? menuItem.price_rate ?? menuItem.rate ?? menuItem.unitPrice ?? menuItem.unit_price,
      })
      return {
        ...normalized,
        id: menuItem.id ?? item.menuItemId ?? item.menu_item_id ?? item.id,
        quantity: Number(item.quantity),
      }
    }),
  }
}

function menuItemPayload(item) {
  const payload = {
    categoryId: item.categoryId,
    name: item.name,
    price: item.price,
    isVeg: item.isVeg,
  }
  if (item.id !== undefined) payload.available = item.available
  if (item.description !== undefined) payload.description = item.description
  const imageUrl = item.imageUrl ?? item.image
  if (imageUrl?.trim()) payload.imageUrl = imageUrl
  return payload
}

export const api = {
  async createCategory(category) {
    return request('/categories', { method: 'POST', body: category })
  },
  async getMenu() {
    const menu = await request('/menu')
    return Array.isArray(menu)
      ? menu.flatMap((entry) => Array.isArray(entry.items)
        ? entry.items.map((item) => normalizeMenuItem({
          ...item,
          categoryId: item.categoryId ?? entry.id,
          category: item.category ?? entry.name,
        }))
        : [normalizeMenuItem(entry)])
      : menu
  },
  async saveMenuItem(item) {
    const path = item.id ? `/menu/${encodeURIComponent(item.id)}` : '/menu'
    await request(path, { method: item.id ? 'PUT' : 'POST', body: menuItemPayload(item) })
    return publishList('menu:updated', await this.getMenu())
  },
  async deleteMenuItem(id) {
    await request(`/menu/${encodeURIComponent(id)}`, { method: 'DELETE' })
    return publishList('menu:updated', await this.getMenu())
  },
  async getOrders(table) {
    const query = table ? `?tableNumber=${encodeURIComponent(Number(table))}` : ''
    const response = await request(`/orders${query}`)
    const orders = Array.isArray(response) ? response : response?.orders
    return Array.isArray(orders) ? orders.map(normalizeOrder) : orders
  },
  async placeOrder(order) {
    const body = {
      tableNumber: order.tableNumber,
      items: order.items.map((item) => ({
        menuItemId: item.id,
        quantity: item.quantity,
      })),
      note: order.note,
    }
    const created = await request('/orders', { method: 'POST', body })
    publishUpdate('order:new', created)
    return created
  },
  async updateOrder(id, changes) {
    await request(`/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes })
    const orders = await this.getOrders()
    publishUpdate('order:updated', orders.find((order) => order.id === id))
    return orders
  },
  async getTables() {
    return request('/tables')
  },
  async saveTables(tables) {
    await request('/tables', { method: 'PUT', body: tables })
    publishUpdate('tables:updated', tables)
  },
  async getBills() {
    return request('/bills')
  },
  async payBill(bill) {
    const paid = await request('/bills', { method: 'POST', body: bill })
    publishUpdate('bill:paid', paid)
    return paid
  },
  async login(email, password) {
    const result = await request('/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    const staff = result?.user || result?.staff || result
    const token = result?.accessToken || result?.token || staff?.token

    if (!staff?.role) {
      throw new Error('The login response did not include a staff role.')
    }

    return { ...staff, ...(token ? { token } : {}) }
  },
}
