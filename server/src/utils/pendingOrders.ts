import { Order } from "../models/Order.js";
import { failOnlineOrder } from "./paymentService.js";

const UNPAID_LIMIT_MINUTES = 15;
const CHECK_EVERY_MINUTES = 5;

/** Cancels online orders that were never paid and gives their stock back. */
export async function cancelUnpaidOnlineOrders(): Promise<void> {
    const cutoff = new Date(Date.now() - UNPAID_LIMIT_MINUTES * 60 * 1000);
    const stale = await Order.find({
        paymentMethod: "ONLINE",
        paymentStatus: "PENDING",
        status: { $ne: "CANCELLED" },
        createdAt: { $lt: cutoff },
    })
        .select("_id")
        .limit(100);

    for (const order of stale) {
        try {
            await failOnlineOrder(order._id.toString(), "Payment was not completed in time");
        } catch (error) {
            console.error("[Cleanup] Could not cancel unpaid order", order._id.toString(), error);
        }
    }
    if (stale.length > 0) console.log(`[Cleanup] Cancelled ${stale.length} unpaid online order(s)`);
}

export function startUnpaidOrderCleanup(): void {
    const run = () => cancelUnpaidOnlineOrders().catch((error) => console.error("[Cleanup] failed", error));
    setInterval(run, CHECK_EVERY_MINUTES * 60 * 1000).unref();
    run();
}