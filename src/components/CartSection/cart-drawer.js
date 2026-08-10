
  const cloudinaryUrl = (url) => {
    if (!url || !/^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(url)) return url
    return url.replace('/image/upload/', '/image/upload/f_auto,q_auto/')
  }

  document.addEventListener('astro:page-load', () => {
    const generateId = () => {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
      return Date.now().toString(36) + Math.random().toString(36).substring(2, 10)
    }
    const idempotencyKey = () => {
      const stored = sessionStorage.getItem('order-idempotency-key')
      if (stored) return stored
      const key = generateId()
      sessionStorage.setItem('order-idempotency-key', key)
      return key
    }
    const clearIdempotencyKey = () => {
      sessionStorage.removeItem('order-idempotency-key')
    }

    const errorModal = document.getElementById('error-modal')
    const errorModalMessage = document.getElementById('error-modal-message')
    const errorModalOk = document.getElementById('error-modal-ok')

    const overlay = document.getElementById('cart-overlay')
    const drawer = document.getElementById('cart-drawer')
    const itemsContainer = document.getElementById('cart-items')
    const emptyState = document.getElementById('cart-empty')
    const totalEl = document.getElementById('cart-total')
    const confirmModal = document.getElementById('confirm-modal')
    const confirmCancel = document.getElementById('confirm-cancel')
    const confirmOk = document.getElementById('confirm-ok')
    const guestModal = document.getElementById('guest-modal')
    const guestPrompt = document.getElementById('guest-prompt')
    const guestLoginBtn = document.getElementById('guest-login-btn')
    const guestContinueBtn = document.getElementById('guest-continue-btn')
    const guestCloseBtn = document.getElementById('guest-close-btn')
    const guestForm = document.getElementById('guest-form')
    const guestName = document.getElementById('guest-name')
    const guestPhone = document.getElementById('guest-phone')
    const guestStreet = document.getElementById('guest-street')
    const guestExt = document.getElementById('guest-ext')
    const guestInt = document.getElementById('guest-int')
    const guestNeighborhood = document.getElementById('guest-neighborhood')
    const guestZip = document.getElementById('guest-zip')
    const guestConfirmBtn = document.getElementById('guest-confirm-btn')
    const guestSuccess = document.getElementById('guest-success')
    const guestWhatsappBtn = document.getElementById('guest-whatsapp-btn')
    const guestSuccessClose = document.getElementById('guest-success-close')
    const confirmOrderBtn = document.getElementById('confirm-order-btn')
    const addressModal = document.getElementById('address-modal')
    const addressList = document.getElementById('address-list')
    const addressLoading = document.getElementById('address-loading')
    const addressEmpty = document.getElementById('address-empty')
    const addressPickupBtn = document.getElementById('address-pickup-btn')
    const addressCloseBtn = document.getElementById('address-close-btn')

    const paymentModal = document.getElementById('payment-modal')
    const paymentCloseBtn = document.getElementById('payment-close-btn')
    const paymentContent = document.getElementById('payment-content')
    const paymentConfirmBtn = document.getElementById('payment-confirm-btn')
    const payEfectivo = document.getElementById('pay-efectivo')
    const payTransferencia = document.getElementById('pay-transferencia')
    const payTarjeta = document.getElementById('pay-tarjeta')
    const payEfectivoContent = document.getElementById('payment-efectivo-content')
    const payTransferenciaContent = document.getElementById('payment-transferencia-content')
    const payTarjetaContent = document.getElementById('payment-tarjeta-content')
    const payCashInput = document.getElementById('pay-cash-input')
    const payCambioDisplay = document.getElementById('pay-cambio-display')
    const payTotalDisplay = document.getElementById('pay-total-display')
    const payTransferTotal = document.getElementById('pay-transfer-total')
    const payClabe = document.getElementById('pay-clabe')
    const payBanco = document.getElementById('pay-banco')
    const payWhatsapp = document.getElementById('pay-whatsapp')
    const paySuccessModal = document.getElementById('pay-success-modal')
    const paySuccessIcon = document.getElementById('pay-success-icon')
    const paySuccessTitle = document.getElementById('pay-success-title')
    const paySuccessMsg = document.getElementById('pay-success-msg')
    const paySuccessBtn = document.getElementById('pay-success-btn')

    if (!overlay || !drawer) return

    let pendingRemoveIndex = null
    let pendingClientId = null
    let pendingPaymentOrder = null
    let pendingPaymentRedirect = null

    const updateBadges = (cart) => {
      const count = cart.reduce((sum, item) => sum + (item.quantity || 0), 0)
      document.querySelectorAll('.cart-count-badge').forEach(el => { el.textContent = count })
    }

    const getCart = () => {
      try { return JSON.parse(localStorage.getItem('las-delicias-cart') || '[]') } catch { return [] }
    }

    const saveCart = (cart) => {
      localStorage.setItem('las-delicias-cart', JSON.stringify(cart))
      updateBadges(cart)
      window.dispatchEvent(new CustomEvent('cart-updated', { detail: cart }))
    }

    const renderCart = () => {
      if (!itemsContainer || !emptyState || !totalEl) return

      itemsContainer.querySelectorAll('.cart-item').forEach(el => el.remove())

      const cart = getCart()

      if (cart.length === 0) {
        emptyState?.classList.remove('hidden')
        totalEl.textContent = '$0.00'
        return
      }

      emptyState?.classList.add('hidden')

      const fragment = document.createDocumentFragment()

      cart.forEach((item, index) => {
        const toppingNames = item.selectedToppings?.length
          ? item.selectedToppings.map(t => t.nombre).join(', ')
          : ''
        const toppingTotal = item.selectedToppings?.reduce((sum, t) => sum + (t.precioExtra || 0), 0) || 0
        const price = Number(item.price) || 0
        const unitPrice = (price + toppingTotal)
        const itemTotal = unitPrice * item.quantity

        const imgSrc = cloudinaryUrl(item.image || item.multimedia?.[0]?.url || '')

        const hasToppings = item.selectedToppings?.length > 0
        const toppingItems = hasToppings
          ? item.selectedToppings.map(t => `
            <div class="flex items-center justify-between py-1.5 px-1">
              <span class="text-xs font-semibold text-gray-600">${t.nombre}</span>
              <span class="text-xs font-black text-gray-500">+$${(t.precioExtra || 0).toFixed(2)}</span>
            </div>
          `).join('')
          : '<div class="text-xs text-gray-400 font-semibold text-center py-2">Sin extras</div>'

        const div = document.createElement('div')
        div.className = 'cart-item bg-gray-50 rounded-xl overflow-hidden'
        div.dataset.index = index
        div.innerHTML = `
          <div class="flex gap-3 p-3 cursor-pointer toggle-details">
            ${imgSrc ? `<img src="${imgSrc}" alt="${item.name}" class="w-20 h-20 object-cover rounded-lg flex-shrink-0" onerror="this.style.display='none'" />` : ''}
            <div class="flex-1 min-w-0 flex flex-col justify-center">
              <div class="flex items-center gap-1">
                <h3 class="font-black text-sm uppercase text-gray-800 truncate">${item.name}</h3>
                <svg class="chevron w-3.5 h-3.5 text-gray-400 flex-shrink-0 transition-transform duration-200" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5"/></svg>
              </div>
              <p class="text-[10px] text-gray-400 font-semibold mt-0.5 truncate">${toppingNames || 'Sin extras'}</p>
              <div class="flex items-center justify-between mt-2">
                <span class="text-brand-red font-black text-sm">$${itemTotal.toFixed(2)}</span>
                <div class="flex items-center gap-1.5">
                  <button class="qty-btn dec w-7 h-7 bg-gray-200 text-gray-600 rounded-full text-sm font-black cursor-pointer hover:bg-gray-300 transition-colors flex items-center justify-center leading-none">−</button>
                  <span class="text-sm font-black text-gray-800 w-5 text-center">${item.quantity}</span>
                  <button class="qty-btn inc w-7 h-7 bg-brand-red text-white rounded-full text-sm font-black cursor-pointer hover:bg-red-700 transition-colors flex items-center justify-center leading-none">+</button>
                </div>
              </div>
            </div>
          </div>
          <div class="details-content hidden border-t border-gray-200 mx-3">
            <div class="py-2 space-y-0.5">
              <div class="flex items-center justify-between py-1.5 px-1 border-b border-gray-100">
                <span class="text-xs font-semibold text-gray-700">Base</span>
                <span class="text-xs font-black text-gray-700">$${price.toFixed(2)}</span>
              </div>
              ${toppingItems}
              <div class="flex items-center justify-between py-1.5 px-1 border-t border-gray-100">
                <span class="text-xs font-bold text-gray-800">C/u</span>
                <span class="text-xs font-black text-brand-red">$${unitPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        `
        fragment.appendChild(div)
      })

      itemsContainer.prepend(fragment)

      const total = cart.reduce((sum, item) => {
        const toppingTotal = item.selectedToppings?.reduce((t, tp) => t + (tp.precioExtra || 0), 0) || 0
        return sum + ((Number(item.price) || 0) + toppingTotal) * item.quantity
      }, 0)
      totalEl.textContent = `$${total.toFixed(2)}`
    }

    const open = () => {
      renderCart()
      overlay.classList.remove('opacity-0', 'pointer-events-none')
      overlay.classList.add('opacity-100')
      drawer.classList.remove('translate-x-full')
      drawer.classList.add('translate-x-0')
      document.body.style.overflow = 'hidden'
    }

    const close = () => {
      overlay.classList.add('opacity-0', 'pointer-events-none')
      overlay.classList.remove('opacity-100')
      drawer.classList.add('translate-x-full')
      drawer.classList.remove('translate-x-0')
      document.body.style.overflow = ''
    }

    const showConfirmModal = (index) => {
      pendingRemoveIndex = index
      confirmModal.classList.remove('opacity-0', 'pointer-events-none')
      confirmModal.classList.add('opacity-100')
    }

    const hideConfirmModal = () => {
      pendingRemoveIndex = null
      confirmModal.classList.add('opacity-0', 'pointer-events-none')
      confirmModal.classList.remove('opacity-100')
    }

    const showErrorModal = (message) => {
      if (errorModalMessage) errorModalMessage.textContent = message
      errorModal.classList.remove('opacity-0', 'pointer-events-none')
      errorModal.classList.add('opacity-100')
    }

    const hideErrorModal = () => {
      errorModal.classList.add('opacity-0', 'pointer-events-none')
      errorModal.classList.remove('opacity-100')
    }

    const showGuestModal = () => {
      if (guestPrompt) guestPrompt.classList.remove('hidden')
      if (guestForm) guestForm.classList.add('hidden')
      if (guestSuccess) guestSuccess.classList.add('hidden')
      if (guestName) guestName.value = ''
      if (guestPhone) guestPhone.value = ''
      if (guestStreet) guestStreet.value = ''
      if (guestExt) guestExt.value = ''
      if (guestInt) guestInt.value = ''
      if (guestNeighborhood) guestNeighborhood.value = ''
      if (guestZip) guestZip.value = ''
      guestModal.classList.remove('opacity-0', 'pointer-events-none')
      guestModal.classList.add('opacity-100')
    }

    const hideGuestModal = () => {
      guestModal.classList.add('opacity-0', 'pointer-events-none')
      guestModal.classList.remove('opacity-100')
    }

    const handleGuestContinue = () => {
      if (guestPrompt) guestPrompt.classList.add('hidden')
      if (guestForm) guestForm.classList.remove('hidden')
    }

    const showAddressModal = async (clientId) => {
      pendingClientId = clientId
      addressList.innerHTML = ''
      addressLoading.classList.remove('hidden')
      addressEmpty.classList.add('hidden')
      addressModal.classList.remove('opacity-0', 'pointer-events-none')
      addressModal.classList.add('opacity-100')

      try {
        const res = await fetch(`/api/clients/${clientId}/address`, {
          credentials: "include",
        })
        const json = await res.json()
        addressLoading.classList.add('hidden')

        if (!json.success || !json.data || json.data.length === 0) {
          addressEmpty.classList.remove('hidden')
          return
        }

        json.data.forEach((addr) => {
          const card = document.createElement('button')
          card.className = 'w-full text-left p-4 rounded-xl border-2 border-gray-200 hover:border-brand-red hover:bg-red-50/30 transition-all cursor-pointer'
          const aliasHtml = addr.aliasDireccion ? `<p class="text-xs font-bold text-brand-red uppercase tracking-wider mb-1">${addr.aliasDireccion}</p>` : ''
          const interiorHtml = addr.numeroInterior ? ` Int. ${addr.numeroInterior}` : ''
          const refHtml = addr.referencias ? `<p class="text-[10px] text-gray-400 font-semibold mt-1">${addr.referencias}</p>` : ''
          card.innerHTML = `
            ${aliasHtml}
            <p class="text-sm font-bold text-gray-800">${addr.calle} #${addr.numeroExterior}${interiorHtml}</p>
            <p class="text-xs font-semibold text-gray-500">${addr.colonia}, CP ${addr.codigoPostal}</p>
            ${refHtml}
          `
          card.addEventListener('click', () => selectAddress(addr.idDireccion, clientId))
          addressList.appendChild(card)
        })
      } catch (err) {
        addressLoading.classList.add('hidden')
        addressEmpty.classList.remove('hidden')
        addressEmpty.innerHTML = '<p class="text-sm font-bold text-gray-400">Error al cargar direcciones</p><p class="text-xs text-gray-300 font-semibold mt-1">Intenta de nuevo</p>'
      }
    }

    const hideAddressModal = () => {
      addressModal.classList.add('opacity-0', 'pointer-events-none')
      addressModal.classList.remove('opacity-100')
    }

    const selectAddress = async (idDireccion, clientId) => {
      hideAddressModal()
      try {
        confirmOrderBtn.textContent = 'Procesando...'
        confirmOrderBtn.disabled = true
        const order = await createOrderForClient(clientId, { tipoEntrega: 'Domicilio', idDireccion })
        localStorage.removeItem('las-delicias-cart')
        clearIdempotencyKey()
        updateBadges([])
        window.dispatchEvent(new CustomEvent('cart-updated', { detail: [] }))
        confirmOrderBtn.textContent = 'Confirmar Orden'
        confirmOrderBtn.disabled = false
        if (order) {
          showPaymentModal(order, '/client?tab=pedidos')
          return
        }
        window.location.href = '/client?tab=pedidos'
      } catch (err) {
        console.error('Error al crear pedido:', err)
        showErrorModal(err.message)
        confirmOrderBtn.textContent = 'Confirmar Orden'
        confirmOrderBtn.disabled = false
      }
    }

    const createOrderForClient = async (clientId, opts = {}) => {
      const cart = getCart()
      if (cart.length === 0) return null

      const tipoEntrega = opts.tipoEntrega || 'Para Llevar'
      const idDireccion = opts.idDireccion || null

      let idPromocion = null
      const detalles = cart.flatMap(item => {
        if (item.isPromo) {
          idPromocion = Number(item.id)
          if (item.detalles && item.detalles.length > 0) {
            return item.detalles.map(d => ({
              idProducto: d.idProducto || null,
              idCombo: d.idCombo || null,
              cantidad: Number(d.cantidad) || 1,
              precioUnitario: Number(item.price) || 0,
              toppings: (d.toppings || []).map(t => ({
                idTopping: Number(t.idTopping),
                cantidad: 1,
                precioUnitario: Number(t.precioExtra) || 0,
              })),
            }))
          }
          return [{
            idProducto: null,
            idCombo: null,
            cantidad: Number(item.quantity) || 1,
            precioUnitario: Number(item.price) || 0,
            toppings: (item.selectedToppings || []).map(t => ({
              idTopping: Number(t.idTopping),
              cantidad: 1,
              precioUnitario: Number(t.precioExtra) || 0,
            })),
          }]
        }
        if (item.isCombo) {
          if (item.detalles && item.detalles.length > 0) {
            return item.detalles.map(d => ({
              idProducto: d.idProducto || null,
              idCombo: d.idCombo || null,
              cantidad: Number(d.cantidad) || 1,
              precioUnitario: Number(item.price) || 0,
              toppings: (d.toppings || []).map(t => ({
                idTopping: Number(t.idTopping),
                cantidad: 1,
                precioUnitario: Number(t.precioExtra) || 0,
              })),
            }))
          }
          return [{
            idProducto: null,
            idCombo: Number(item.id) || null,
            cantidad: Number(item.quantity) || 1,
            precioUnitario: Number(item.price) || 0,
            toppings: (item.selectedToppings || []).map(t => ({
              idTopping: Number(t.idTopping),
              cantidad: 1,
              precioUnitario: Number(t.precioExtra) || 0,
            })),
          }]
        }
        return [{
          idProducto: Number(item.id) || null,
          idCombo: null,
          cantidad: Number(item.quantity) || 1,
          precioUnitario: Number(item.price) || 0,
          toppings: (item.selectedToppings || []).map(t => ({
            idTopping: Number(t.idTopping),
            cantidad: 1,
            precioUnitario: Number(t.precioExtra) || 0,
          })),
        }]
      })

      const body: {
        idSucursal: number
        idCliente: number | null
        tipoEntrega: string
        numeroComensales: number
        detalles: typeof detalles
        idDireccion?: number | null
        idPromocion?: number | null
      } = {
        idSucursal: Number(localStorage.getItem("las-delicias-sucursal")) || 1,
        idCliente: clientId,
        tipoEntrega,
        numeroComensales: 1,
        detalles,
      }
      if (idDireccion) body.idDireccion = idDireccion
      if (idPromocion) body.idPromocion = idPromocion

      const res = await fetch('/api/orders', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey(),
        },
        body: JSON.stringify(body),
      })
      const text = await res.text()
      let result: Record<string, unknown>
      try { result = JSON.parse(text) } catch { result = { success: false, error: text } }
      if (!result.success) {
        console.error('API error:', res.status, result)
        throw new Error(friendlyError(result))
      }
      return result.data
    }

    const handleConfirmOrder = async () => {
      const cart = getCart()
      if (cart.length === 0) {
        showErrorModal('Agrega productos al carrito antes de confirmar.')
        return
      }

      try {
        const res = await fetch('/api/auth/session', { credentials: 'include' })
        const json = await res.json()
        if (json.success && json.data?.authenticated && json.data?.accountType === 'client') {
          showAddressModal(Number(json.data.id))
          return
        }
      } catch {}

      showGuestModal()
    }

    const handlePickup = async () => {
      hideAddressModal()
      if (!pendingClientId) return
      try {
        confirmOrderBtn.textContent = 'Procesando...'
        confirmOrderBtn.disabled = true
        const order = await createOrderForClient(pendingClientId, { tipoEntrega: 'Para Llevar' })
        localStorage.removeItem('las-delicias-cart')
        clearIdempotencyKey()
        updateBadges([])
        window.dispatchEvent(new CustomEvent('cart-updated', { detail: [] }))
        confirmOrderBtn.textContent = 'Confirmar Orden'
        confirmOrderBtn.disabled = false
        if (order) {
          showPaymentModal(order, '/client?tab=pedidos')
          return
        }
        window.location.href = '/client?tab=pedidos'
      } catch (err) {
        console.error('Error al crear pedido:', err)
        showErrorModal(err.message)
        confirmOrderBtn.textContent = 'Confirmar Orden'
        confirmOrderBtn.disabled = false
      }
    }

    const formatWhatsAppMessage = (order) => {
      const items = order.detalles.map(d => {
        const base = `▸ ${d.cantidad}x ${d.nombreProducto ?? d.nombreCombo} — $${parseFloat(d.subtotal).toFixed(2)}`
        const toppings = d.toppings.map(t =>
          `   └ ${t.nombreTopping} — $${parseFloat(t.subtotal).toFixed(2)}`
        ).join('\n')
        return toppings ? `${base}\n${toppings}` : base
      }).join('\n')

      const addressText = order.tipoEntrega === 'Domicilio' && order.direccionCalle
        ? `📍 Dirección: ${order.direccionCalle} #${order.direccionNumeroExterior}${order.direccionNumeroInterior ? ` Int. ${order.direccionNumeroInterior}` : ''}, ${order.direccionColonia}${order.direccionCodigoPostal ? `, CP ${order.direccionCodigoPostal}` : ''}\n`
        : ''

      const discountText = parseFloat(order.descuento) > 0
        ? `🏷️ Descuento: -$${parseFloat(order.descuento).toFixed(2)}\n`
        : ''

      const now = new Date()
      const fecha = now.toLocaleString('es-MX', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })

      return encodeURIComponent(
        `📋 *PEDIDO — LAS DELICIAS DE LA BIRRIA*\n\n` +
        `Pedido #${order.id}\n` +
        `Cliente: ${order.nombreCliente}\n` +
        `Teléfono: ${order.telefonoCliente || 'No proporcionado'}\n` +
        `🕐 ${fecha}\n` +
        `📍 ${order.tipoEntrega === 'Domicilio' ? 'A Domicilio 🏠' : 'Para Llevar 🥡'}\n\n` +
        addressText +
        `🛒 *Productos:*\n${items}\n\n` +
        `┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n` +
        `💰 SUBTOTAL: $${parseFloat(order.subtotal).toFixed(2)}\n` +
        discountText +
        `💵 TOTAL: $${parseFloat(order.total).toFixed(2)}\n` +
        `┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄\n\n` +
        `📞 Confirmar pedido`
      )
    }

    const normalizeCartItem = (item) => ({
      ...item,
      id: Number(item.id) || 0,
      price: Number(item.price) || 0,
      quantity: Number(item.quantity) || 1,
      selectedToppings: (item.selectedToppings || []).map(t => ({
        ...t,
        idTopping: Number(t.idTopping) || 0,
        precioExtra: Number(t.precioExtra) || 0,
      })),
      detalles: item.detalles?.map(d => ({
        ...d,
        toppings: (d.toppings || []).map(t => ({
          ...t,
          idTopping: Number(t.idTopping) || 0,
          precioExtra: Number(t.precioExtra) || 0,
        })),
      })),
    })

    const friendlyError = (apiResult) => {
      if (!apiResult.details || !Array.isArray(apiResult.details) || apiResult.details.length === 0) return apiResult.error || 'Error desconocido'

      const first = apiResult.details[0]
      const raw = first.path || []
      let field = raw
        .map(seg => (typeof seg === 'number' ? `Producto #${seg + 1}` : seg))
        .filter(seg => seg !== 'items')
        .join(' → ') || 'General'
      let msg = first.message || 'Error de validación'
      return msg
    }

    const handleGuestConfirm = async () => {
      const cart = getCart()
      if (cart.length === 0) return

      const name = guestName?.value?.trim() || ''
      const phone = guestPhone?.value?.trim() || ''
      const street = guestStreet?.value?.trim() || ''
      const ext = guestExt?.value?.trim() || ''
      const intValue = guestInt?.value?.trim() || ''
      const neighborhood = guestNeighborhood?.value?.trim() || ''
      const zip = guestZip?.value?.trim() || ''

      if (!name) {
        showErrorModal('El nombre es requerido')
        return
      }
      if (name.length < 3) {
        showErrorModal('El nombre debe tener al menos 3 caracteres')
        return
      }
      if (!phone) {
        showErrorModal('El teléfono es requerido')
        return
      }
      if (phone.length < 10) {
        showErrorModal('El teléfono debe tener al menos 10 dígitos')
        return
      }
      if (!street) {
        showErrorModal('La calle es requerida')
        return
      }
      if (!ext) {
        showErrorModal('El número exterior es requerido')
        return
      }
      if (!neighborhood) {
        showErrorModal('La colonia es requerida')
        return
      }

      try {
        guestConfirmBtn.textContent = 'Procesando...'
        guestConfirmBtn.disabled = true

        const guestBody = {
          items: cart.map(normalizeCartItem),
          tipoEntrega: 'Domicilio',
          nombre: name,
          telefono: phone,
          direccion: {
            calle: street,
            numeroExterior: ext,
            numeroInterior: intValue || undefined,
            colonia: neighborhood,
            codigoPostal: zip || undefined,
          },
        }

        const res = await fetch('/api/orders/guest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey() },
          body: JSON.stringify(guestBody),
        })
        const result = await res.json()
        if (!result.success) {
          throw new Error(friendlyError(result))
        }

        const { order } = result.data
        localStorage.removeItem('las-delicias-cart')
        clearIdempotencyKey()
        updateBadges([])
        window.dispatchEvent(new CustomEvent('cart-updated', { detail: [] }))

        showPaymentModal(order)
        guestConfirmBtn.textContent = 'Confirmar Pedido'
        guestConfirmBtn.disabled = false
      } catch (err) {
        console.error('Error al procesar pedido invitado:', err)
        showErrorModal(err.message)
        guestConfirmBtn.textContent = 'Confirmar Pedido'
        guestConfirmBtn.disabled = false
      }
    }

    let paymentInfoCache = null
    const getPaymentInfo = async () => {
      if (paymentInfoCache) return paymentInfoCache
      try {
        const res = await fetch('/api/payment/info')
        const json = await res.json()
        if (json.success) paymentInfoCache = json.data
        return paymentInfoCache
      } catch { return null }
    }

    const showPaymentModal = async (order, redirectUrl) => {
      pendingPaymentOrder = order
      pendingPaymentRedirect = redirectUrl || null

      const info = await getPaymentInfo()
      const total = parseFloat(order.total).toFixed(2)

      payTotalDisplay.textContent = `$${total}`
      payTransferTotal.textContent = `$${total}`
      if (payClabe) payClabe.textContent = info?.clabe || '---- ---- ---- ---- --'
      if (payBanco) payBanco.textContent = info?.banco || ''
      if (payWhatsapp) payWhatsapp.textContent = info?.whatsappPhone || ''
      const waPhone = info?.whatsappPhone || ''
      if (guestWhatsappBtn && pendingPaymentOrder) {
        const message = formatWhatsAppMessage(pendingPaymentOrder)
        guestWhatsappBtn.href = `https://wa.me/${waPhone}?text=${message}`
      }

      payEfectivo.classList.remove('border-brand-red', 'bg-red-50/30')
      payTransferencia.classList.remove('border-brand-red', 'bg-red-50/30')
      payTarjeta.classList.remove('border-brand-red', 'bg-red-50/30')
      payEfectivo.classList.add('border-gray-200')
      payTransferencia.classList.add('border-gray-200')
      payTarjeta.classList.add('border-gray-200')

      payEfectivoContent.classList.add('hidden')
      payTransferenciaContent.classList.add('hidden')
      payTarjetaContent.classList.add('hidden')
      paymentContent.classList.add('hidden')
      paySuccessModal.classList.add('opacity-0', 'pointer-events-none')
      paySuccessModal.classList.remove('opacity-100')
      paymentConfirmBtn.disabled = true
      paymentConfirmBtn.textContent = 'Selecciona un método'

      if (payCashInput) payCashInput.value = ''
      if (payCambioDisplay) payCambioDisplay.classList.add('hidden')

      guestModal.classList.remove('opacity-100')
      guestModal.classList.add('opacity-0', 'pointer-events-none')

      paymentModal.classList.remove('opacity-0', 'pointer-events-none')
      paymentModal.classList.add('opacity-100')
    }

    const hidePaymentModal = () => {
      pendingPaymentOrder = null
      pendingPaymentRedirect = null
      paymentContent.classList.remove('hidden')
      paymentConfirmBtn.classList.remove('hidden')
      paymentConfirmBtn.disabled = true
      paymentConfirmBtn.textContent = 'Selecciona un método'
      paymentModal.classList.add('opacity-0', 'pointer-events-none')
      paymentModal.classList.remove('opacity-100')
    }

    let selectedMetodo = null

    document.querySelectorAll('.pay-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        const metodo = btn.dataset.metodo
        selectedMetodo = metodo

        document.querySelectorAll('.pay-option').forEach((b) => {
          b.classList.remove('border-brand-red', 'bg-red-50/30')
          b.classList.add('border-gray-200')
        })
        btn.classList.remove('border-gray-200')
        btn.classList.add('border-brand-red', 'bg-red-50/30')

        payEfectivoContent.classList.add('hidden')
        payTransferenciaContent.classList.add('hidden')
        payTarjetaContent.classList.add('hidden')

        paymentContent.classList.remove('hidden')

        if (metodo === 'efectivo') {
          payEfectivoContent.classList.remove('hidden')
          paymentConfirmBtn.textContent = 'Confirmar pago en efectivo'
          paymentConfirmBtn.disabled = true
        } else if (metodo === 'transferencia') {
          payTransferenciaContent.classList.remove('hidden')
          paymentConfirmBtn.textContent = 'Ya transferí, confirmar'
          paymentConfirmBtn.disabled = false
        } else if (metodo === 'tarjeta') {
          payTarjetaContent.classList.remove('hidden')
          paymentConfirmBtn.textContent = 'Confirmar pago con tarjeta'
          paymentConfirmBtn.disabled = false
        }
      })
    })

    if (payCashInput) {
      payCashInput.addEventListener('input', () => {
        const total = parseFloat(pendingPaymentOrder?.total || 0)
        const pagaCon = parseFloat(payCashInput.value || '0')
        if (pagaCon >= total && pagaCon > 0) {
          const cambio = pagaCon - total
          payCambioDisplay.textContent = `Cambio sugerido: $${cambio.toFixed(2)}`
          payCambioDisplay.classList.remove('hidden')
          paymentConfirmBtn.disabled = false
        } else {
          payCambioDisplay.classList.add('hidden')
          paymentConfirmBtn.disabled = true
        }
      })
    }

    paymentConfirmBtn.addEventListener('click', async () => {
      if (!pendingPaymentOrder || !selectedMetodo) return

      let pagaCon = null
      if (selectedMetodo === 'efectivo') {
        const val = parseFloat(payCashInput?.value || '0')
        const total = parseFloat(pendingPaymentOrder.total)
        if (val < total || val <= 0) {
          showErrorModal('La cantidad debe ser mayor o igual al total')
          return
        }
        pagaCon = val
      }

      paymentConfirmBtn.textContent = 'Guardando...'
      paymentConfirmBtn.disabled = true

      try {
        const res = await fetch(`/api/orders/${pendingPaymentOrder.id}/payment`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ metodoPago: selectedMetodo, pagaCon }),
        })
        const json = await res.json()
        if (!json.success) {
          showErrorModal('Error al guardar método de pago')
          paymentConfirmBtn.textContent = 'Intentar de nuevo'
          paymentConfirmBtn.disabled = false
          return
        }

        hidePaymentModal()

        const icon = paySuccessIcon
        const title = paySuccessTitle
        const msg = paySuccessMsg

        if (selectedMetodo === 'efectivo') {
          icon.className = 'w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-5'
          icon.innerHTML = '<svg class="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>'
          title.textContent = 'Pago en efectivo'
          msg.textContent = 'Paga con el monto exacto al recibir tu pedido. El repartidor llevará cambio suficiente.'
        } else if (selectedMetodo === 'transferencia') {
          icon.className = 'w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-5'
          icon.innerHTML = '<svg class="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"/></svg>'
          title.textContent = 'Transferencia registrada'
          msg.textContent = 'Hemos registrado tu método de pago. Envía la captura de tu transferencia al WhatsApp indicado para confirmar tu pedido.'
        } else if (selectedMetodo === 'tarjeta') {
          icon.className = 'w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-5'
          icon.innerHTML = '<svg class="w-8 h-8 text-purple-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"/></svg>'
          title.textContent = 'Pago con tarjeta'
          msg.textContent = 'Asegúrate de tener fondos suficientes. El repartidor llevará terminal para que pagues al recibir tu pedido.'
        }

        paySuccessModal.classList.remove('opacity-0', 'pointer-events-none')
        paySuccessModal.classList.add('opacity-100')
      } catch (err) {
        console.error('Error al guardar pago:', err)
        showErrorModal('Error de conexión. Intenta de nuevo.')
        paymentConfirmBtn.textContent = 'Intentar de nuevo'
        paymentConfirmBtn.disabled = false
      }
    })

    paySuccessBtn.addEventListener('click', () => {
      paySuccessModal.classList.add('opacity-0', 'pointer-events-none')
      paySuccessModal.classList.remove('opacity-100')

      if (pendingPaymentRedirect) {
        window.location.href = pendingPaymentRedirect
      } else {
        guestModal.classList.remove('opacity-0', 'pointer-events-none')
        guestModal.classList.add('opacity-100')
        if (guestPrompt) guestPrompt.classList.add('hidden')
        if (guestForm) guestForm.classList.add('hidden')
        if (guestSuccess) guestSuccess.classList.remove('hidden')
      }
    })

    paymentCloseBtn?.addEventListener('click', hidePaymentModal)

    confirmCancel.addEventListener('click', hideConfirmModal)
    confirmOk.addEventListener('click', () => {
      if (pendingRemoveIndex === null) return
      const cart = getCart()
      if (pendingRemoveIndex >= 0 && pendingRemoveIndex < cart.length) {
        cart.splice(pendingRemoveIndex, 1)
        saveCart(cart)
      }
      hideConfirmModal()
    })

    confirmOrderBtn?.addEventListener('click', handleConfirmOrder)
    errorModalOk?.addEventListener('click', hideErrorModal)

    guestContinueBtn?.addEventListener('click', handleGuestContinue)
    guestConfirmBtn?.addEventListener('click', handleGuestConfirm)
    guestCloseBtn?.addEventListener('click', hideGuestModal)
    guestSuccessClose?.addEventListener('click', () => {
      hideGuestModal()
      close()
    })
    addressCloseBtn?.addEventListener('click', hideAddressModal)
    addressPickupBtn?.addEventListener('click', handlePickup)

    document.querySelectorAll('[data-cart-toggle]').forEach((el) => {
      el.addEventListener('click', open)
    })

    document.querySelectorAll('[data-cart-close], [data-cart-overlay]').forEach((el) => {
      el.addEventListener('click', close)
    })

    window.addEventListener('cart-open', open)
    window.addEventListener('cart-updated', () => renderCart())

    document.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('.toggle-details')
      if (toggleBtn && !e.target.closest('.qty-btn')) {
        const item = toggleBtn.closest('.cart-item')
        if (!item) return
        const content = item.querySelector('.details-content')
        const chevron = item.querySelector('.chevron')
        if (content) {
          content.classList.toggle('hidden')
          if (chevron) chevron.style.transform = content.classList.contains('hidden') ? '' : 'rotate(180deg)'
        }
        return
      }

      if (!e.target.closest('.qty-btn')) return
      const btn = e.target.closest('.qty-btn')
      const itemEl = btn.closest('.cart-item')
      if (!itemEl) return
      const index = parseInt(itemEl.dataset.index)

      const cart = getCart()

      if (btn.classList.contains('inc')) {
        cart[index].quantity++
        saveCart(cart)
      } else if (btn.classList.contains('dec')) {
        if (cart[index].quantity <= 1) {
          showConfirmModal(index)
        } else {
          cart[index].quantity--
          saveCart(cart)
        }
      }
    })
  })
