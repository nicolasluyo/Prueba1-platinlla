const INSTAGRAM_API_URL = "https://graph.instagram.com/v21.0";

export async function sendInstagramMessage(recipientId: string, message: string): Promise<boolean> {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!accessToken || accessToken === "your-instagram-access-token-here") {
    console.log("[DEMO MODE] Would send to", recipientId, ":", message);
    return true;
  }

  const pageId = process.env.INSTAGRAM_PAGE_ID;
  const url = `${INSTAGRAM_API_URL}/${pageId}/messages`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      recipient: { id: recipientId },
      message: { text: message },
      access_token: accessToken,
    }),
  });

  if (!res.ok) {
    console.error("Instagram API error:", await res.text());
    return false;
  }
  return true;
}

export function verifyWebhookSignature(body: string, signature: string, secret: string): boolean {
  const crypto = require("crypto");
  const expected = `sha256=${crypto.createHmac("sha256", secret).update(body).digest("hex")}`;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
