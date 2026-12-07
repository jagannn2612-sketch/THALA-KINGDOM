import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Printer } from 'lucide-react'
import api from '../api/client'
import { formatINR } from '../utils/currency'

export default function InvoicePage() {
  const { id } = useParams()
  const [invoice, setInvoice] = useState(null)

  useEffect(() => {
    api.get(`/orders/${id}/invoice/`).then((res) => setInvoice(res.data))
  }, [id])

  if (!invoice) {
    return <div className="p-12 text-center text-zinc-400">Loading invoice...</div>
  }

  const { order } = invoice

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-4 flex justify-end print:hidden">
        <button
          onClick={() => window.print()}
          className="gpu-btn flex items-center gap-2 rounded-xl bg-gold-500 px-4 py-2 text-sm font-bold text-black"
        >
          <Printer className="h-4 w-4" /> Print / Save PDF
        </button>
      </div>

      <div className="rounded-2xl border border-zinc-700 bg-white p-8 text-black">
        <div className="flex items-start justify-between border-b border-zinc-200 pb-6">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-wider">{invoice.brand}</h1>
            <p className="text-xs text-zinc-600">GSTIN: {invoice.gstin}</p>
            <p className="text-xs text-zinc-600">Bengaluru, Karnataka, India</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase text-zinc-500">Tax Invoice</p>
            <p className="text-lg font-bold">{invoice.invoice_number}</p>
            <p className="text-xs text-zinc-600">Order: {order.order_number}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs font-bold uppercase text-zinc-500">Billed To</p>
            <p className="font-semibold">{order.shipping_name}</p>
            <p>{order.shipping_address}</p>
            <p>{order.shipping_city}, {order.shipping_state} - {order.shipping_pincode}</p>
            <p>{order.shipping_phone}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase text-zinc-500">Payment</p>
            <p>Method: {order.payment_method}</p>
            <p>Status: {order.payment_status}</p>
          </div>
        </div>

        <table className="mt-8 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-300 text-xs uppercase text-zinc-500">
              <th className="py-2">Item</th>
              <th className="py-2">Qty</th>
              <th className="py-2">Unit Price</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-zinc-100">
                <td className="py-3 font-medium">{item.product_name} ({item.size})</td>
                <td className="py-3">{item.quantity}</td>
                <td className="py-3">{formatINR(item.unit_price_inr)}</td>
                <td className="py-3 text-right">{formatINR(item.line_total_inr)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 ml-auto max-w-xs space-y-1.5 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(order.subtotal_inr)}</span></div>
          <div className="flex justify-between"><span>GST (18%)</span><span>{formatINR(order.gst_inr)}</span></div>
          <div className="flex justify-between"><span>Shipping</span><span>{formatINR(order.shipping_inr)}</span></div>
          <div className="flex justify-between border-t border-zinc-300 pt-2 text-base font-bold">
            <span>Grand Total</span><span>{formatINR(order.total_inr)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
