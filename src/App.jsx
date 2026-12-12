import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { categories, formatPrice, liquorGroups, menuItemsWithDrinks } from './data/menu'
import { beerPhoto, juicePhoto } from './data/drink-art'
import { createOrder, getOrders, subscribeToOrders, updateOrderStatus } from './lib/orders'
import { applyMenuOverrides, getMenuOverrides, saveMenuOverride, subscribeToMenuOverrides } from './lib/menu-admin'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import './App.css'

function getQrTable() {
  const params = new URLSearchParams(window.location.search)
  const raw = params.get('mesa') || params.get('table') || ''
  return /^\d{1,3}$/.test(raw) && Number(raw) > 0 ? String(Number(raw)) : ''
}

const appBase = import.meta.env.BASE_URL
const appHome = appBase
const kitchenPath = `${appBase}?admin=1`

const motionTime = { quick: 0.16, standard: 0.24 }
const motionSpring = { type: 'spring', damping: 30, stiffness: 260 }
const adminTodayKey = new Date().toLocaleDateString('en-CA')
const formatAdminPrice = (value) => {
  const digits = String(value ?? '').replace(/\D/g, '')
  return digits ? new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Number(digits)) : ''
}

function Icon({ name, size = 20 }) {
  const shared = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    bag: <><path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    minus: <path d="M5 12h14"/>,
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    flame: <><path d="M12 22c4.4 0 7-3.2 7-7.2 0-2.5-1.1-4.6-3.5-7.3-.2 2.1-1 3.4-2.1 4.1C13.3 7.5 11.4 4.6 8.4 2 9 6.6 5 9.4 5 14.8 5 18.9 7.7 22 12 22Z"/><path d="M12 22c-1.7 0-2.8-1.2-2.8-2.8 0-1.4.8-2.7 2.5-4.5 1.2 1.3 2.9 2.5 2.9 4.5 0 1.6-1.1 2.8-2.6 2.8Z"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/></>,
  }
  return <svg {...shared}>{paths[name]}</svg>
}

function Welcome({ table, onContinue }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    if (!name.trim()) return setError('Escribe tu nombre para continuar.')
    onContinue(name.trim())
  }
  return (
    <main className="welcome-screen">
      <div className="welcome-rail"><Brand /></div>
      <div className="welcome-grid">
        <section className="welcome-copy">
          <p className="welcome-overline"><span className="live-dot" /> El fuego ya está encendido</p>
          <h1><span>La mesa</span><span>está</span><em>servida.</em></h1>
          <p className="welcome-intro">Qué bueno tenerte aquí. Mira la carta con calma; nosotros ponemos el fuego.</p>
          <div className="welcome-note"><span className="note-rule"/>Parrilla, leña y tiempo.<br/>Así sabe mejor.</div>
        </section>
        <form className="welcome-form" onSubmit={submit}>
          <div className="form-head"><span>Antes de empezar</span><span className="form-step">MESA {table}</span></div>
          <label htmlFor="guest-name">¿Cómo te llamas?</label>
          <input autoComplete="given-name" id="guest-name" maxLength={48} onChange={(e) => { setName(e.target.value); setError('') }} placeholder="Tu nombre" value={name}/>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary welcome-submit" type="submit">Ver la carta <Icon name="arrow"/></button>
          <p className="privacy-note">Tu nombre nos ayuda a reconocer tu pedido.</p>
        </form>
      </div>
      <div className="welcome-bottom"><span>FOGÓN Y LEÑA</span><span>HECHO AL FUEGO · BOGOTÁ</span></div>
    </main>
  )
}

function QrHelp() {
  return <main className="qr-help"><Brand/><div className="qr-help-card"><span className="section-kicker">FOGÓN & LEÑA</span><h1>No encontramos<br/>tu mesa.</h1><p>Escanea el código QR que está en tu mesa para abrir la carta. Si necesitas ayuda, nuestro equipo está para atenderte.</p><a className="button button-primary" href={appHome}>Volver a intentar <Icon name="arrow"/></a></div></main>
}

function DrinkPhotoDialog({ item, onClose }) {
  useEffect(() => {
    function onKeyDown(event) { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])
  return <div className="drink-photo-backdrop" onClick={onClose}>
    <section aria-label={`Foto de ${item.name}`} aria-modal="true" className="drink-photo-dialog" onClick={(event) => event.stopPropagation()} role="dialog">
      <button aria-label="Cerrar foto" className="drink-photo-close" onClick={onClose} type="button">×</button>
      <img src={item.photo.src} alt={`Fotografía de referencia para ${item.name}`} />
      <div className="drink-photo-caption"><h3>{item.name}</h3><p>{item.photo.note || 'Fotografía del producto; la presentación servida puede variar.'}</p><small>Foto: <a href={item.photo.page} rel="noreferrer" target="_blank">{item.photo.author}</a> · {item.photo.license} · <a href={item.photo.licenseUrl} rel="noreferrer" target="_blank">ver fuente/licencia</a></small></div>
    </section>
  </div>
}

function DishDetailDialog({ item, quantity, onChangeQty, onClose }) {
  useEffect(() => {
    function onKeyDown(event) { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])
  return <div className="drink-photo-backdrop" onClick={onClose}>
    <section aria-label={`Detalle de ${item.name}`} aria-modal="true" className="dish-detail-dialog" onClick={(event) => event.stopPropagation()} role="dialog">
      <button aria-label="Cerrar detalle" className="drink-photo-close" onClick={onClose} type="button">×</button>
      <img className="dish-detail-image" src={item.image} alt={`Imagen ilustrativa de ${item.name}`} />
      <div className="dish-detail-content"><span className="section-kicker">{item.tag}</span><div className="dish-detail-title"><h3>{item.name}</h3><strong>{item.pricePending ? 'Consultar precio' : formatPrice(item.price)}</strong></div><p>{item.description}</p><div className="dish-included"><strong>¿Qué trae?</strong><p>{item.included}</p><small>{item.detailNote}</small></div><p className="dish-photo-note">Imagen ilustrativa; la presentación puede variar.</p>
        {item.pricePending ? <p className="price-pending">Precio pendiente de confirmar con el restaurante.</p> : <div className="dish-detail-actions">{quantity ? <div className="qty-control" aria-label={`${quantity} unidades de ${item.name}`}><button aria-label="Quitar uno" onClick={() => onChangeQty(item.id, -1)} type="button"><Icon name="minus" size={17}/></button><span>{quantity}</span><button aria-label="Agregar uno" onClick={() => onChangeQty(item.id, 1)} type="button"><Icon name="plus" size={17}/></button></div> : <button className="button button-primary" onClick={() => onChangeQty(item.id, 1)} type="button">Agregar al pedido <Icon name="plus"/></button>}</div>}
      </div>
    </section>
  </div>
}

function Brand({ compact = false }) {
  return <a className={`brand${compact ? ' brand-compact' : ''}`} href="#inicio" aria-label="Fogón y Leña, inicio">
    <span className="brand-mark"><Icon name="flame" size={20}/></span>
    <span className="brand-type"><strong>FOGONES <i>&</i> LEÑA</strong><small>RESTAURANTE TRADICIONAL</small></span>
  </a>
}

function MenuPage({ guest, table, onReset }) {
  const reduceMotion = useReducedMotion()
  const drawerRef = useRef(null)
  const [activeCategory, setActiveCategory] = useState('entradas')
  const [cart, setCart] = useState({})
  const [cartOpen, setCartOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState('')
  const [orderComplete, setOrderComplete] = useState(false)
  const [selectedDrink, setSelectedDrink] = useState(null)
  const [selectedDish, setSelectedDish] = useState(null)
  const [menuOverrides, setMenuOverrides] = useState(getMenuOverrides)
  const closeDrinkPhoto = () => setSelectedDrink(null)

  const currentMenu = useMemo(() => applyMenuOverrides(menuItemsWithDrinks, menuOverrides), [menuOverrides])
  const visibleItems = useMemo(() => currentMenu.filter((item) => item.category === activeCategory && item.available), [activeCategory, currentMenu])

  const isDrinksCategory = activeCategory === 'jugos' || activeCategory === 'licores'
  const showJuices = activeCategory === 'jugos'
  const showLiquors = activeCategory === 'licores'

  const cartItems = currentMenu.filter((item) => cart[item.id])
  const itemCount = cartItems.reduce((sum, item) => sum + cart[item.id], 0)
  const total = cartItems.reduce((sum, item) => sum + (item.pricePending ? 0 : item.price * cart[item.id]), 0)

  useEffect(() => {
    return subscribeToMenuOverrides(setMenuOverrides)
  }, [])

  useEffect(() => {
    if (!cartOpen) return undefined
    const previousFocus = document.activeElement
    drawerRef.current?.focus()
    function onKeyDown(event) {
      if (event.key === 'Escape') setCartOpen(false)
      if (event.key !== 'Tab' || !drawerRef.current) return
      const nodes = drawerRef.current.querySelectorAll('button:not(:disabled), a[href], input, [tabindex="0"]')
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus?.()
    }
  }, [cartOpen])

  function changeQty(id, amount) {
    setCart((current) => {
      const nextQty = (current[id] || 0) + amount
      const next = { ...current }
      if (nextQty <= 0) delete next[id]
      else next[id] = nextQty
      return next
    })
  }

  async function sendOrder() {
    if (!itemCount) return
    setSending(true)
    setNotice('')
    try {
    if (cartItems.some((item) => item.pricePending)) {
      setNotice('Quita los productos sin precio confirmado antes de enviar el pedido.')
      setSending(false)
      return
    }
    const result = await createOrder({
        customer_name: guest,
        table_number: String(table),
        items: cartItems.map((item) => ({ id: item.id, name: item.name, quantity: cart[item.id], unit_price: item.price })),
        total,
      })
      setCart({})
      setCartOpen(false)
      setOrderComplete(true)
      setNotice(result.demo ? 'Pedido guardado en esta demo. Conecta Supabase para verlo en otros dispositivos.' : 'Tu pedido ya está en cocina.')
    } catch (error) {
      setNotice(error.message || 'No pudimos enviar el pedido. Intenta de nuevo.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="menu-app" id="inicio">
      <header className="site-header">
        <Brand compact/>
        <div className="header-right"><span className="guest-greeting">Hola, <strong>{guest}</strong></span><span className="table-chip">MESA {table || '—'}</span><a className="kitchen-link" href={kitchenPath}>Cocina <span className="staff-led"/></a></div>
      </header>

      <main>
        <section className="menu-section" id="carta" aria-label="Carta del restaurante">
          <div className="menu-toolbar">
            <div className="category-tabs" aria-label="Filtrar por categoría">
              {categories.map((category) => <button aria-pressed={activeCategory === category.id} className={`category-tab${activeCategory === category.id ? ' active' : ''}`} key={category.id} onClick={() => { setActiveCategory(category.id); window.setTimeout(() => document.getElementById(category.id === 'jugos' ? 'juice-title' : category.id === 'licores' ? 'liquor-title' : 'carta')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0) }} type="button">{category.label}</button>)}
            </div>
          </div>
          {!isDrinksCategory && <div className="menu-grid" aria-live="polite">
            {visibleItems.map((item, index) => <motion.article className="dish" key={item.id} initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionTime.standard, delay: reduceMotion ? 0 : index * motionTime.quick }}>
              <button className="dish-open" onClick={() => setSelectedDish(item)} type="button" aria-label={`Ver detalles de ${item.name}`}>
                <span className="dish-visual"><img src={item.image} alt="" loading="lazy" width="560" height="420"/></span>
                <span className="dish-info"><span className="dish-topline"><span className="dish-tag">{item.tag}</span><span className="dish-price">{item.pricePending ? 'Consultar' : formatPrice(item.price)}</span></span><span className="dish-name">{item.name}</span><span className="dish-description">{item.description}</span><span className="dish-more">Ver qué incluye <Icon name="arrow" size={15}/></span></span>
              </button>
              <div className="dish-actions">{item.pricePending ? <span className="price-pending">Precio por confirmar</span> : cart[item.id] ? <div className="qty-control" aria-label={`${cart[item.id]} unidades de ${item.name}`}><button aria-label="Quitar uno" onClick={() => changeQty(item.id, -1)} type="button"><Icon name="minus" size={16}/></button><span>{cart[item.id]}</span><button aria-label="Agregar uno" onClick={() => changeQty(item.id, 1)} type="button"><Icon name="plus" size={16}/></button></div> : <button className="add-dish" onClick={() => changeQty(item.id, 1)} type="button"><span>Agregar</span><Icon name="plus" size={17}/></button>}</div>
            </motion.article>)}
          </div>}
        </section>
        {showJuices && <section className={`juice-section${activeCategory === 'jugos' ? ' drinks-focused' : ''}`} aria-labelledby="juice-title">
          <div className="section-heading"><div><span className="section-kicker">BEBIDAS NATURALES</span><h2 id="juice-title">Jugos</h2></div><p>Pregunta por el sabor<br/>y tamaño disponibles.</p></div>
          <div className="juice-grid">{currentMenu.filter((item) => item.category === 'jugos' && item.available).map((item) => <button className="juice-card" key={item.id} onClick={() => setSelectedDrink({ name: item.name, photo: juicePhoto(item.name) })} type="button"><span className="drink-card-icon" aria-hidden="true">◉</span><span>{item.name}</span><small>{item.pricePending ? 'Ver foto · precio por confirmar' : `Ver foto · ${formatPrice(item.price)}`}</small></button>)}</div>
        </section>}
        {showLiquors && <section className={`liquor-section${activeCategory === 'licores' ? ' drinks-focused' : ''}`} aria-labelledby="liquor-title">
          <div className="section-heading"><div><span className="section-kicker">PARA ACOMPAÑAR</span><h2 id="liquor-title">Jugos y licores</h2></div><p>Pregunta por disponibilidad<br/>y precios al equipo.</p></div>
          <div className="liquor-grid">{liquorGroups.map((group) => <article className="liquor-group" key={group.title}><h3>{group.title}</h3>{group.title === 'Cervezas' ? <div className="beer-grid">{group.items.map((name) => { const photo = beerPhoto(name); return <button className="beer-card" key={name} onClick={() => setSelectedDrink({ name, photo })} type="button"><img src={photo.src} alt={`Foto de ${name}`} loading="lazy"/><strong>{name}</strong><small>{photo.note ? 'Foto referencial · ver detalle' : `${photo.author} · ${photo.license}`}</small></button> })}</div> : <ul>{group.items.map((name) => <li key={name}>{name} <small>· consultar</small></li>)}</ul>}</article>)}</div>
        </section>}
      </main>

      {notice && <div className="toast" role="status">{notice}<button aria-label="Cerrar" onClick={() => setNotice('')} type="button"><Icon name="close" size={16}/></button></div>}
      {itemCount > 0 && <button className="cart-fab" onClick={() => setCartOpen(true)} type="button"><span className="cart-count">{itemCount}</span><span>Ver pedido</span><strong>{formatPrice(total)}</strong><Icon name="bag" size={19}/></button>}
      <AnimatePresence>
        {cartOpen && <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCartOpen(false)}>
          <motion.section aria-label="Tu pedido" aria-modal="true" className="cart-drawer" initial={reduceMotion ? false : { y: '100%' }} animate={{ y: 0 }} exit={reduceMotion ? undefined : { y: '100%' }} transition={motionSpring} onClick={(e) => e.stopPropagation()} ref={drawerRef} role="dialog" tabIndex={-1}>
            <div className="drawer-head"><div><span className="section-kicker">MESA {table || '—'} · {guest.toUpperCase()}</span><h2>Tu pedido</h2></div><button aria-label="Cerrar pedido" className="close-button" onClick={() => setCartOpen(false)} type="button"><Icon name="close"/></button></div>
            <div className="cart-lines">{cartItems.map((item) => <div className="cart-line" key={item.id}><div><strong>{item.name}</strong><span>{item.pricePending ? 'Precio por confirmar' : `${formatPrice(item.price)} c/u`}</span></div><div className="qty-control"><button aria-label="Quitar uno" onClick={() => changeQty(item.id, -1)} type="button"><Icon name="minus" size={16}/></button><span>{cart[item.id]}</span><button aria-label="Agregar uno" onClick={() => changeQty(item.id, 1)} type="button"><Icon name="plus" size={16}/></button></div><b>{item.pricePending ? '—' : formatPrice(item.price * cart[item.id])}</b></div>)}</div>
            <div className="cart-total"><span>Total estimado</span><strong>{formatPrice(total)}</strong></div>
            <button className="button button-primary send-order" disabled={sending || !table} onClick={sendOrder} type="button">{sending ? 'Enviando…' : 'Enviar pedido a cocina'} <Icon name="arrow"/></button>
            {!table && <p className="form-error">Abre el menú desde el QR de una mesa para enviar el pedido.</p>}
            <p className="drawer-note">El equipo recibirá tu pedido con tu nombre y número de mesa.</p>
          </motion.section>
        </motion.div>}
      </AnimatePresence>
      <AnimatePresence>{orderComplete && <motion.div className="success-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.div className="success-card" initial={{ scale: .96, y: 12 }} animate={{ scale: 1, y: 0 }}><span className="success-icon"><Icon name="check" size={28}/></span><span className="section-kicker">MESA {table}</span><h2>Ya lo tenemos, {guest}.</h2><p>El equipo recibió tu pedido y lo está preparando al fuego.</p><button className="button button-primary" onClick={() => setOrderComplete(false)} type="button">Seguir mirando la carta</button></motion.div></motion.div>}</AnimatePresence>
      {selectedDrink && <DrinkPhotoDialog item={selectedDrink} onClose={closeDrinkPhoto}/>}
      {selectedDish && <DishDetailDialog item={selectedDish} quantity={cart[selectedDish.id] || 0} onChangeQty={changeQty} onClose={() => setSelectedDish(null)}/>}
    </div>
  )
}

function KitchenPage() {
  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [status, setStatus] = useState('Conectando…')
  const [activePanel, setActivePanel] = useState('pedidos')
  const [menuCategory, setMenuCategory] = useState('todas')
  const [menuSearch, setMenuSearch] = useState('')
  const [priceDrafts, setPriceDrafts] = useState({})
  const [menuOverrides, setMenuOverrides] = useState(getMenuOverrides)
  const [savedMessage, setSavedMessage] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setStatus('Acceso protegido · configuración pendiente')
      return undefined
    }
    let active = true
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) throw sessionError
      if (active) { setSession(data.session); setCheckingSession(false) }
    }).catch((sessionError) => { if (active) { setError(sessionError.message); setCheckingSession(false) } })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setCheckingSession(false)
    })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])

  useEffect(() => subscribeToMenuOverrides(setMenuOverrides), [])

  useEffect(() => {
    if (!isSupabaseConfigured || session?.user?.app_metadata?.role !== 'staff') return
    let active = true
    setStatus('Conectando en vivo…')
    getOrders().then((rows) => { if (active) { setOrders(rows); setStatus('Pedidos en vivo · conectado') } }).catch((e) => setError(e.message))
    const unsubscribe = subscribeToOrders(() => {
      getOrders().then((rows) => { if (active) setOrders(rows) }).catch((e) => setError(e.message))
    })
    return () => { active = false; unsubscribe() }
  }, [session])

  async function login(event) {
    event.preventDefault()
    setError('')
    setSigningIn(true)
    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({ email, password })
      if (loginError) throw loginError
      if (data.user?.app_metadata?.role !== 'staff') {
        await supabase.auth.signOut()
        setError('Esta cuenta no tiene permisos para entrar al panel.')
      }
    } catch (loginError) {
      setError(loginError.message || 'No pudimos iniciar sesión. Revisa tus datos e inténtalo de nuevo.')
    } finally { setSigningIn(false) }
  }

  async function changeStatus(order, nextStatus) {
    try { await updateOrderStatus(order.id, nextStatus); if (!isSupabaseConfigured) setOrders(await getOrders()) }
    catch (e) { setError(e.message) }
  }

  function toggleItem(item) {
    try {
      setMenuOverrides(saveMenuOverride(item.id, { available: item.available === false }))
      setSavedMessage(`${item.name}: ${item.available === false ? 'visible en la carta' : 'oculto de la carta'}.`)
      setError('')
    } catch { setError('No pudimos guardar el cambio en este navegador.') }
  }

  function savePrice(item) {
    const rawPrice = priceDrafts[item.id]
    const price = Number(rawPrice)
    if (!Number.isSafeInteger(price) || price <= 0) {
      setError('Escribe un precio entero mayor que cero.')
      setSavedMessage('')
      return
    }
    try {
      setMenuOverrides(saveMenuOverride(item.id, { price }))
      setPriceDrafts((current) => { const next = { ...current }; delete next[item.id]; return next })
      setSavedMessage(`Precio de ${item.name} actualizado a ${formatPrice(price)}.`)
      setError('')
    } catch { setError('No pudimos guardar el precio en este navegador.') }
  }

  const newOrders = orders.filter((order) => order.status === 'nuevo')
  const preparing = orders.filter((order) => order.status === 'en preparación')
  const ready = orders.filter((order) => order.status === 'listo')
  const todaysOrders = orders.filter((order) => new Date(order.created_at).toLocaleDateString('en-CA') === adminTodayKey)
  const todaysSales = todaysOrders.filter((order) => order.status !== 'nuevo').reduce((sum, order) => sum + Number(order.total || 0), 0)
  const managedMenu = applyMenuOverrides(menuItemsWithDrinks, menuOverrides)
  const isStaff = session?.user?.app_metadata?.role === 'staff'
  const visibleMenu = managedMenu.filter((item) => (menuCategory === 'todas' || item.category === menuCategory)
    && (!menuSearch.trim() || item.name.toLocaleLowerCase('es').includes(menuSearch.trim().toLocaleLowerCase('es'))))

  return <main className="kitchen-page">
    <header className="kitchen-header"><Brand compact/><a className="back-menu" href={appHome}>← Volver a la carta</a><div className="connection-status"><span className={isSupabaseConfigured ? 'live-dot' : 'demo-dot'}/>{status}</div>{isSupabaseConfigured && session && <button className="logout-button admin-logout" onClick={() => supabase.auth.signOut()} type="button"><Icon name="logout" size={16}/> Salir</button>}</header>
    {!isSupabaseConfigured ? <section className="admin-locked"><div className="setup-icon"><Icon name="flame" size={24}/></div><span className="section-kicker">ACCESO PROTEGIDO</span><h1>Activa el ingreso del equipo</h1><p>Para usar usuario y contraseña, conecta Supabase. El panel permanecerá cerrado hasta que la autenticación esté configurada.</p><ol><li>Crea un proyecto y ejecuta <code>supabase/schema.sql</code>.</li><li>Crea el usuario del equipo en Supabase Auth y asígnale <code>app_metadata.role = staff</code>.</li><li>En GitHub, agrega los secretos <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> en Settings → Secrets and variables → Actions.</li><li>Vuelve a ejecutar el despliegue de GitHub Pages.</li></ol><a className="button button-primary" href={appHome}>Volver a la carta <Icon name="arrow"/></a></section>
      : checkingSession ? <section aria-live="polite" className="admin-auth-loading">Verificando acceso del equipo…</section>
      : !isStaff ? <form className="staff-login" onSubmit={login}><span className="section-kicker">ACCESO DEL EQUIPO</span><h1>Administración</h1><p>Ingresa con el correo y la contraseña asignados al personal.</p><label htmlFor="staff-email">Usuario (correo del equipo)</label><input autoComplete="username" id="staff-email" onChange={(e) => setEmail(e.target.value)} required type="email" value={email}/><label htmlFor="staff-password">Contraseña</label><input autoComplete="current-password" id="staff-password" onChange={(e) => setPassword(e.target.value)} required type="password" value={password}/>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary" disabled={signingIn} type="submit">{signingIn ? 'Verificando…' : 'Entrar al panel'} <Icon name="arrow"/></button></form>
      : <section className="orders-board"><div className="board-title"><div><span className="section-kicker">FOGÓN & LEÑA · ADMINISTRACIÓN</span><h1>Panel del restaurante</h1><p>Pedidos, tiempos y carta en un solo lugar.</p></div></div>
        {error && <p className="form-error" role="alert">{error}</p>}{savedMessage && <p className="admin-saved" role="status">{savedMessage}</p>}
        <div className="admin-stats"><article><span>Pedidos nuevos</span><strong>{newOrders.length}</strong><small>Esperando al equipo</small></article><article><span>En preparación</span><strong>{preparing.length}</strong><small>En cocina ahora</small></article><article><span>Listos</span><strong>{ready.length}</strong><small>Por entregar</small></article><article><span>Ventas procesadas hoy</span><strong>{formatPrice(todaysSales)}</strong><small>{todaysOrders.length} pedidos recibidos</small></article></div>
        <nav className="admin-tabs" aria-label="Secciones administrativas"><button aria-pressed={activePanel === 'pedidos'} className={activePanel === 'pedidos' ? 'active' : ''} onClick={() => setActivePanel('pedidos')} type="button">Pedidos <span>{newOrders.length}</span></button><button aria-pressed={activePanel === 'menu'} className={activePanel === 'menu' ? 'active' : ''} onClick={() => setActivePanel('menu')} type="button">Administrar carta <span>{managedMenu.length}</span></button></nav>
        {activePanel === 'pedidos' ? <div className="order-columns"><OrderColumn title="Nuevos" orders={newOrders} action="Aceptar pedido" nextStatus="en preparación" onStatus={changeStatus}/><OrderColumn title="En preparación" orders={preparing} action="Marcar listo" nextStatus="listo" onStatus={changeStatus}/><OrderColumn title="Listos" orders={ready}/></div>
            : <section className="admin-menu"><div className="admin-menu-heading"><div><h2>Productos de la carta</h2><p>Actualiza precios en pesos colombianos y disponibilidad de platos y jugos.</p></div><label className="admin-menu-search"><span className="sr-only">Buscar producto</span><input onChange={(event) => setMenuSearch(event.target.value)} placeholder="Buscar producto" value={menuSearch}/></label></div><aside className="admin-menu-notice">Los cambios se guardan en este navegador y todavía no actualizan la carta en los códigos QR de otros teléfonos.</aside><div className="admin-category-tabs" aria-label="Filtrar productos por categoría"><button aria-pressed={menuCategory === 'todas'} className={menuCategory === 'todas' ? 'active' : ''} onClick={() => setMenuCategory('todas')} type="button">Todas</button>{categories.filter((category) => category.id !== 'licores').map((category) => <button aria-pressed={menuCategory === category.id} className={menuCategory === category.id ? 'active' : ''} key={category.id} onClick={() => setMenuCategory(category.id)} type="button">{category.label}</button>)}</div><div className="admin-menu-list">{visibleMenu.map((item) => <article className={`admin-menu-row${item.available === false ? ' unavailable' : ''}`} key={item.id}><div className="admin-product"><strong>{item.name}</strong><span>{categories.find((category) => category.id === item.category)?.label || 'Bebida'}</span></div><form className="admin-price-form" onSubmit={(event) => { event.preventDefault(); savePrice(item) }}><label className="sr-only" htmlFor={`price-${item.id}`}>Precio de {item.name} en pesos colombianos</label><span>$</span><input id={`price-${item.id}`} inputMode="numeric" min="1" onChange={(event) => setPriceDrafts((current) => ({ ...current, [item.id]: event.target.value.replace(/\D/g, '') }))} placeholder={item.pricePending ? 'Ej. 25.000' : formatAdminPrice(item.price)} type="text" value={formatAdminPrice(priceDrafts[item.id] ?? '')}/><button className="admin-save-price" type="submit">Guardar precio</button></form><label className="availability-toggle"><input checked={item.available !== false} onChange={() => toggleItem(item)} type="checkbox"/><span>{item.available === false ? 'Oculto' : 'Visible'}</span></label></article>)}{!visibleMenu.length && <p className="admin-menu-empty">No hay productos que coincidan con tu búsqueda.</p>}</div></section>}
      </section>}
  </main>
}

function OrderColumn({ title, orders, action, nextStatus, onStatus }) {
  return <section className="order-column"><header><h2>{title}</h2><span>{orders.length}</span></header>{orders.length ? orders.map((order) => <article className="order-ticket" key={order.id}><div className="ticket-top"><strong>Mesa {order.table_number}</strong><span><Icon name="clock" size={14}/>{new Date(order.created_at).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</span></div><p className="ticket-guest">{order.customer_name}</p><ul>{(order.items || []).map((item, index) => <li key={`${item.id || item.name}-${index}`}><b>{item.quantity}×</b> {item.name}</li>)}</ul><div className="ticket-bottom"><strong>{formatPrice(order.total)}</strong>{action && <button onClick={() => onStatus(order, nextStatus)} type="button">{action} <Icon name="arrow" size={15}/></button>}</div></article>) : <p className="column-empty">Los pedidos aparecerán aquí.</p>}</section>
}

export default function App() {
  const table = getQrTable()
  const [guest, setGuest] = useState('')
  const isKitchen = window.location.pathname.replace(/\/$/, '') === `${appBase.replace(/\/$/, '')}/cocina`
    || new URLSearchParams(window.location.search).get('admin') === '1'
  function continueToMenu(name) { setGuest(name) }
  function resetGuest() {
    setGuest('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return <MotionConfig reducedMotion="user">{isKitchen ? <KitchenPage/> : !table ? <QrHelp/> : guest ? <MenuPage guest={guest} table={table} onReset={resetGuest}/> : <Welcome table={table} onContinue={continueToMenu}/>}</MotionConfig>
}
