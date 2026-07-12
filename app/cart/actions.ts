"use server"

import { revalidatePath } from "next/cache"
import {
  addToCart,
  removeCartItem,
  updateCartItemQuantity,
} from "@/lib/cart"

// Server actions must not throw: in production Next.js masks thrown errors
// before they reach the client, so callers would only see a generic digest.
// Return a result object instead and let the UI show `error`.
export interface CartActionResult {
  ok: boolean
  error?: string
}

export async function addToCartAction(
  productId: string,
  quantity: number,
  fieldValues: Record<string, string>
): Promise<CartActionResult> {
  try {
    await addToCart(productId, quantity, fieldValues)
  } catch (err) {
    console.warn("[cart] add failed", err)
    // lib/cart throws plain Errors with user-facing messages for validation
    // problems; Prisma/database errors carry a clientVersion and should not
    // leak their internals to the customer.
    const isUserFacing =
      err instanceof Error && !("clientVersion" in err)
    return {
      ok: false,
      error: isUserFacing ? err.message : "Could not add to cart. Please try again.",
    }
  }
  revalidatePath("/cart")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function updateQuantityAction(
  itemId: string,
  quantity: number
): Promise<CartActionResult> {
  try {
    await updateCartItemQuantity(itemId, quantity)
  } catch (err) {
    console.warn("[cart] quantity update failed", err)
    return { ok: false, error: "Could not update the quantity. Please try again." }
  }
  revalidatePath("/cart")
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function removeItemAction(itemId: string): Promise<CartActionResult> {
  try {
    await removeCartItem(itemId)
  } catch (err) {
    console.warn("[cart] remove failed", err)
    return { ok: false, error: "Could not remove the item. Please try again." }
  }
  revalidatePath("/cart")
  revalidatePath("/", "layout")
  return { ok: true }
}
