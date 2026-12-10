import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const enquirySchema = z.object({
  name: z.string().min(2, "Please enter your full name.").max(120),
  phone: z
    .string()
    .min(7, "Please enter a valid phone number.")
    .max(25),
  email: z.string().email("Please enter a valid email address.").max(150),
  course: z.string().max(120).optional().default(""),
  message: z
    .string()
    .min(5, "Please enter your enquiry message.")
    .max(2000),
  website: z.string().optional().default(""), // Honeypot field
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`enquiry:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many enquiry submissions. Please try again in ${Math.ceil(
            rate.retryAfterSeconds / 60
          )} minute(s).`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please check your enquiry details.",
        },
        { status: 400 }
      );
    }

    // Honeypot triggered — pretend success to bots
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const { name, phone, email, course, message } = parsed.data;

    await db.insert(enquiries).values({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      course: course.trim(),
      message: message.trim(),
      status: "new",
    });

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL;
    const fromEmail =
      process.env.CONTACT_FROM_EMAIL ||
      "Brilliant Institute of Professional Studies <noreply@brilliantinstitute.space>";

    if (resendKey && toEmail) {
      try {
        const resend = new Resend(resendKey);
        await resend.emails.send({
          from: fromEmail,
          to: [toEmail],
          replyTo: email.trim(),
          subject: `New Admission Enquiry from ${name.trim()}`,
          text: [
            "New Admission Enquiry — Brilliant Institute of Professional Studies",
            "---------------------------------------------",
            `Name: ${name.trim()}`,
            `Phone: ${phone.trim()}`,
            `Email: ${email.trim()}`,
            `Course of Interest: ${course.trim() || "Not specified"}`,
            "",
            "Message:",
            message.trim(),
          ].join("\n"),
        });
      } catch (emailErr) {
        console.error("Resend email delivery failed:", emailErr);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Enquiry submission error:", error);
    return NextResponse.json(
      { error: "Unable to submit your enquiry right now. Please try again." },
      { status: 500 }
    );
  }
}
