import { CalendarDays, MapPin, Package, ReceiptText } from "lucide-react";
import {
  capitalize,
  formatDate,
  formatKg,
  formatTaka,
  orderStatusClass,
  paymentStatusClass,
} from "@/lib/format";
import type { Order } from "@/lib/types";

// পেমেন্ট সফল/ব্যর্থ পেজে অর্ডারের সংক্ষিপ্ত বিবরণ
export function OrderSummaryCard({ order }: { order: Order }) {
  return (
    <div className="rounded-2xl border bg-card p-5 text-left shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <ReceiptText className="size-4 text-primary" /> Order Summary
        </h2>
        <div className="flex flex-wrap gap-1.5">
          <span
            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${orderStatusClass(order.status)}`}
          >
            {capitalize(order.status)}
          </span>
          <span
            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${paymentStatusClass(order.paymentStatus)}`}
          >
            Payment: {order.paymentStatus.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-2.5 text-sm">
        <p className="font-semibold">{order.batchTitle}</p>
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="size-4 shrink-0 text-primary" />
          {order.farmName || order.operatorEmail} • Delivering to {order.deliveryDistrict}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <Package className="size-4 shrink-0 text-primary" />
            Quantity: <span className="font-medium text-foreground">{formatKg(order.quantityKg)}</span>
          </p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <CalendarDays className="size-4 shrink-0 text-primary" />
            Harvest: <span className="font-medium text-foreground">{formatDate(order.harvestDate)}</span>
          </p>
        </div>

        <div className="mt-3 space-y-1 rounded-xl bg-muted/60 p-3">
          <div className="flex justify-between text-muted-foreground">
            <span>
              {order.quantityKg} kg × {formatTaka(order.pricePerKg)}
            </span>
            <span>{formatTaka(order.quantityKg * order.pricePerKg)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Delivery charge</span>
            <span>{formatTaka(order.deliveryCharge)}</span>
          </div>
          <div className="flex justify-between border-t pt-1.5 text-base font-bold text-primary">
            <span>Total</span>
            <span>{formatTaka(order.totalAmount)}</span>
          </div>
        </div>

        <div className="space-y-1 border-t pt-3 text-xs text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">Transaction ID:</span>{" "}
            <span className="break-all">{order.tranId}</span>
          </p>
          <p>
            <span className="font-medium text-foreground">Order ID:</span> {order._id}
          </p>
          <p>
            <span className="font-medium text-foreground">Delivery:</span>{" "}
            {order.deliveryAddress}, {order.deliveryDistrict}
          </p>
        </div>
      </div>
    </div>
  );
}
