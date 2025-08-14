const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

/**
 * Expected body:
 * { items: [{ name, price, quantity }] }
 * price is in AUD (float). We convert to cents.
 */
exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const items = Array.isArray(body.items) ? body.items : [];

    if (!items.length) {
      return { statusCode: 400, body: "No items provided" };
    }

    const line_items = items.map((item) => ({
      price_data: {
        currency: "aud",
        product_data: {
          name: item.name,
          images: item.image ? [item.image] : [],
        },
        unit_amount: Math.round(Number(item.price) * 100),
      },
      quantity: Math.max(1, Number(item.quantity) || 1),
      adjustable_quantity: { enabled: true, minimum: 1, maximum: 99 },
    }));

    const siteUrl = process.env.SITE_URL || "http://localhost:5173";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items,
      allow_promotion_codes: true,
      billing_address_collection: "auto",
      shipping_address_collection: { allowed_countries: ["AU", "NZ", "US", "GB", "CA"] },
      success_url: `${siteUrl}/?success=true`,
      cancel_url: `${siteUrl}/?canceled=true`,
      metadata: { origin: "yeshis-fruit-craft" },
    });

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: session.id }),
    };
  } catch (err) {
    console.error("Stripe session error:", err);
    return {
      statusCode: 500,
      body: "Server error creating checkout session",
    };
  }
};
