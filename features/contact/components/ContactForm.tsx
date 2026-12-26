"use client";

import { useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icons";
import { sendMessage } from "../services/contact.service";

const FIELD =
  "w-full text-body text-foreground bg-background border border-border rounded-[10px] px-3.5 py-2.5 transition-[border-color,box-shadow] duration-200 focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary-soft";
const LABEL = "block text-sm font-medium mb-1.5";

type Status =
  { state: "idle" | "sending" | "sent" } | { state: "failed"; reason: string };

export function ContactForm({ apiUrl }: { apiUrl: string }) {
  const [status, setStatus] = useState<Status>({ state: "idle" });

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const read = (name: string) => String(fields.get(name) ?? "").trim();

    setStatus({ state: "sending" });
    try {
      await sendMessage(apiUrl, {
        name: read("name"),
        email: read("email"),
        subject: read("subject"),
        message: read("message"),
        website: read("website"),
      });
      setStatus({ state: "sent" });
    } catch (error) {
      /* fetch reports a lost connection as a TypeError nobody can act on. */
      const reason =
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : "Your message wasn't sent. Check your connection and try again.";
      setStatus({ state: "failed", reason });
    }
  }

  if (status.state === "sent") {
    return (
      <p
        role="status"
        className="relative z-1 max-w-120 mx-auto mt-7.5 mb-0 px-5 py-6 rounded-xl border border-primary-line bg-primary-soft font-medium"
      >
        Thanks, your message is in. I&apos;ll get back to you soon.
      </p>
    );
  }

  const isSending = status.state === "sending";

  return (
    <form
      onSubmit={submit}
      className="relative z-1 grid gap-4 sm:grid-cols-2 max-w-140 mx-auto mt-7.5 text-left"
    >
      <div>
        <label htmlFor="contact-name" className={LABEL}>
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          pattern=".*\S.*"
          maxLength={100}
          className={FIELD}
        />
      </div>
      <div>
        <label htmlFor="contact-email" className={LABEL}>
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className={FIELD}
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="contact-subject" className={LABEL}>
          Subject{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input
          id="contact-subject"
          name="subject"
          maxLength={200}
          className={FIELD}
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="contact-message" className={LABEL}>
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          maxLength={5000}
          className={`${FIELD} resize-y`}
        />
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Leave this empty</label>
        <input
          id="contact-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {status.state === "failed" && (
        <p
          role="alert"
          className="sm:col-span-2 m-0 text-sm text-[var(--destructive)]"
        >
          {status.reason}
        </p>
      )}

      <button
        type="submit"
        disabled={isSending}
        className="sm:col-span-2 justify-self-center inline-flex items-center gap-2 font-semibold text-body px-5 py-2.5 rounded-[10px] border-0 cursor-pointer bg-primary text-primary-foreground transition-[background-color,opacity] duration-200 ease-out hover:bg-primary-strong disabled:opacity-60 disabled:cursor-default [&_svg]:w-4 [&_svg]:h-4"
      >
        <Icon name="send" /> {isSending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
