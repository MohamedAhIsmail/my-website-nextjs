export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** A hidden field only bots fill in. */
  website: string;
}

/**
 * Sends a message to the dashboard's inbox. It goes straight from the visitor's
 * browser, so the backend's limit on messages counts each visitor separately.
 */
export async function sendMessage(
  apiUrl: string,
  message: ContactMessage,
): Promise<void> {
  const response = await fetch(`${apiUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
  });
  if (response.status === 429) {
    throw new Error("You've sent a few messages already. Try again later.");
  }
  if (!response.ok) throw new Error("Your message wasn't sent. Try again.");
}
