/**
 * Normalizes a phone number for wa.me links (Sri Lanka 07xxxxxxxx -> 947xxxxxxxx).
 */
export function normalizeWhatsAppNumber(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '94787657034';
  if (digits.startsWith('0') && digits.length === 10) {
    return `94${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Formats price with currency symbol, e.g. "$690" or "$1,250.50"
 */
export function formatPrice(amount, currencySymbol = '$') {
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${currencySymbol}0`;
  const formatted = Number.isInteger(num)
    ? num.toLocaleString('en-US')
    : num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${currencySymbol}${formatted}`;
}

/**
 * Builds a WhatsApp link with a pre-filled inquiry message for a specific product or general contact.
 */
export function buildWhatsAppUrl({
  whatsappNumber = '94787657034',
  brandName = 'SPARK AIR',
  currencySymbol = '$',
  product = null,
  customMessage = '',
}) {
  const phone = normalizeWhatsAppNumber(whatsappNumber);

  let text = customMessage;
  if (!text) {
    if (product) {
      const productUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/product/${product.slug || product._id}`
          : '';
      const priceStr = formatPrice(product.price, currencySymbol);
      text = [
        `Hello ${brandName}! I'm interested in ordering / getting more details about:`,
        ``,
        `Product: *${product.name}*`,
        `Price: *${priceStr}*`,
        product.category?.name ? `Category: ${product.category.name}` : null,
        productUrl ? `Link: ${productUrl}` : null,
        ``,
        `Please share availability and delivery details.`,
      ]
        .filter((line) => line !== null)
        .join('\n');
    } else {
      text = `Hello ${brandName}! I would like to inquire about your inflatable air tents and outdoor products.`;
    }
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/**
 * Builds a WhatsApp confirmation message for an order placed on the site.
 */
export function buildOrderWhatsAppUrl({
  whatsappNumber = '94787657034',
  brandName = 'SPARK AIR',
  currencySymbol = '$',
  order,
}) {
  const phone = normalizeWhatsAppNumber(whatsappNumber);
  const itemsText = (order?.items || [])
    .map(
      (i) =>
        `• ${i.name} x${i.quantity} (${formatPrice(i.price * i.quantity, currencySymbol)})`
    )
    .join('\n');

  const text = [
    `Hello ${brandName}! I just placed an order on your website:`,
    ``,
    `Order ID: *${order?.orderNumber}*`,
    `Name: ${order?.customer?.name}`,
    `Phone: ${order?.customer?.phone}`,
    `Total: *${formatPrice(order?.totalAmount, currencySymbol)}*`,
    `Payment: ${
      order?.paymentMethod === 'bank_transfer'
        ? 'Bank Transfer (Slip Uploaded)'
        : order?.paymentMethod === 'cod'
        ? 'Cash on Delivery'
        : 'Sending Slip on WhatsApp'
    }`,
    ``,
    itemsText,
    order?.paymentSlip?.url ? `\nPayment Slip: ${order.paymentSlip.url}` : null,
  ]
    .filter((l) => l !== null)
    .join('\n');

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
