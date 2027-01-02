import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import LoadingState from '../../components/feedback/LoadingState'
import PageIntro from '../../components/ui/PageIntro'
import SectionCard from '../../components/ui/SectionCard'
import StatusBadge from '../../components/ui/StatusBadge'
import {
  createRazorpayOrder,
  describeOrderError,
  placeOrder as placeOrderOnServer,
} from '../../api/orders'
import { useAppState } from '../../context/AppStateContext'
import { useAuth } from '../../context/AuthContext'
import { formatCurrency } from '../../utils/formatCurrency'
import styles from './CustomerPages.module.css'

type RazorpaySuccess = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

type RazorpayFailure = { error: { description: string } }

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined

const loadScript = (src: string) => {
  return new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { cartItems, isLoading, placeOrder, refreshCart, refreshProducts } = useAppState()
  const [shippingAddress, setShippingAddress] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isLoading && cartItems.length === 0) {
    return <LoadingState label="Loading your bag..." />
  }

  if (cartItems.length === 0) {
    return <Navigate replace to="/cart" />
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  )
  const shipping = subtotal >= 10000 ? 0 : 299
  const total = subtotal + shipping

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!shippingAddress.trim()) {
      setErrorMessage('Shipping address is required before placing the order.')
      return
    }

    if (!RAZORPAY_KEY_ID) {
      setErrorMessage('Online payment is not set up yet. Please try again later.')
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    const isScriptLoaded = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
    if (!isScriptLoaded) {
      setErrorMessage("Razorpay SDK failed to load. Please check your internet connection.");
      setIsSubmitting(false);
      return;
    }

    try {
      const orderResponse = await createRazorpayOrder(
        total,
        cartItems.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
          size: item.size,
        })),
      );
      if (!orderResponse.success) {
        setErrorMessage("Failed to secure checkout session. Please try again.");
        setIsSubmitting(false);
        return;
      }

      const { id: order_id, currency, amount } = orderResponse.data;

      const options = {
        key: RAZORPAY_KEY_ID,
        amount: amount.toString(),
        currency: currency,
        name: 'TechDrill2026',
        description: 'Complete your purchase',
        order_id: order_id,
        handler: async (response: RazorpaySuccess) => {
          const razorpayDetails = {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          }

          // Save the order on the server first so we only confirm what it accepted.
          try {
            const saved = await placeOrderOnServer({
              items: cartItems.map((item) => ({
                product_id: item.product.id,
                quantity: item.quantity,
                size: item.size,
                price: item.product.price,
              })),
              total_amount: total,
              payment_method: 'Razorpay',
              shipping_address: shippingAddress.trim(),
              ...razorpayDetails,
            })
            if (!saved.success) throw new Error(saved.message)
          } catch (error) {
            const { status, message } = describeOrderError(error)
            setIsSubmitting(false)
            refreshCart()
            refreshProducts()
            setErrorMessage(
              status === 409
                ? `${message} Your bag has been refreshed with the latest prices and stock. If you were charged, your payment reference is ${razorpayDetails.razorpay_payment_id}; please keep it for support.`
                : `We could not save your order (${message}). If you were charged, your payment reference is ${razorpayDetails.razorpay_payment_id}; please keep it for support.`,
            )
            return
          }

          const createdOrder = placeOrder(
            {
              paymentMethod: 'Razorpay',
              shippingAddress,
              savedOnServer: true,
              razorpayDetails,
            },
            {
              email: user?.email ?? 'customer@techdrill.dev',
              name: user?.name ?? 'TechDrill Customer',
            },
          )

          setIsSubmitting(false)

          if (!createdOrder) {
            setErrorMessage('Unable to place the order from the current cart state.')
            return
          }

          navigate('/orders', {
            replace: true,
            state: {
              placedOrderId: createdOrder.id,
            },
          })
        },
        prefill: {
          name: user?.name ?? '',
          email: user?.email ?? '',
        },
        theme: { color: '#3399cc' },
        modal: {
          ondismiss: function () {
            setIsSubmitting(false);
          }
        }
      };

      const Razorpay = (window as unknown as { Razorpay: new (o: unknown) => { on: (e: string, cb: (r: RazorpayFailure) => void) => void; open: () => void } }).Razorpay
      const rzp = new Razorpay(options)
      rzp.on('payment.failed', function (response) {
        setErrorMessage(response.error.description);
        setIsSubmitting(false);
      });
      rzp.open();

    } catch (error) {
      const { status, message } = describeOrderError(error)
      if (status === 409 || status === 400) {
        // Prices or stock changed: no payment window was opened, so just refresh.
        refreshCart()
        refreshProducts()
        setErrorMessage(`${message} Your bag has been refreshed, so please review it and try again.`)
      } else {
        setErrorMessage("Checkout service unavailable. Please contact support.");
      }
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <PageIntro
        actions={
          <>
            <Link className={styles.secondaryAction} to="/cart">
              Back to cart
            </Link>
            <Link className={styles.primaryAction} to="/orders">
              View my orders
            </Link>
          </>
        }
        description="Confirm your delivery details and pay to place the order."
        eyebrow="Checkout"
        title="Place the order."
      />

      <div className={styles.checkoutLayout}>
        <SectionCard
          description="Tell us where to deliver, then pay securely with Razorpay."
          title="Delivery and payment"
        >
          <form className={styles.checkoutForm} onSubmit={handleSubmit}>
            <label className={styles.checkoutField}>
              <span className={styles.checkoutLabel}>Shipping address</span>
              <textarea
                autoComplete="street-address"
                required
                className={styles.checkoutTextarea}
                onChange={(event) => setShippingAddress(event.target.value)}
                placeholder="House or flat number, street, city, state, postal code"
                rows={5}
                value={shippingAddress}
              />
            </label>

            <div className={styles.checkoutField}>
              <span className={styles.checkoutLabel}>Payment method: Razorpay</span>
            </div>

            <StatusBadge tone="success">
              Orders placed from checkout are marked paid through Razorpay.
            </StatusBadge>


            {errorMessage ? (
              <div className={styles.checkoutError} role="alert">{errorMessage}</div>
            ) : null}

            <button
              className={styles.checkoutButton}
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Processing payment...' : 'Pay with Razorpay'}
            </button>
          </form>
        </SectionCard>

        <div className={styles.stack}>
          <SectionCard
            description="Check your items before paying."
            title="Review"
          >
            <div className={styles.checkoutItems}>
              {cartItems.map((item) => (
                <article className={styles.checkoutItem} key={item.id}>
                  <img
                    alt={item.product.name}
                    className={styles.lineThumb}
                    src={item.product.image}
                  />
                  <div>
                    <p className={styles.lineTitle}>{item.product.name}</p>
                    <p className={styles.lineCopy}>
                      {item.product.category} · Qty {item.quantity} · Size {item.size}
                    </p>
                  </div>
                  <StatusBadge tone="dark">
                    {formatCurrency(item.product.price * item.quantity)}
                  </StatusBadge>
                </article>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            description="Shipping is free on orders above ₹10,000."
            title="Totals"
          >
            <div className={styles.summaryList}>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
              </div>
              <div className={`${styles.summaryRow} ${styles.summaryTotal}`.trim()}>
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
