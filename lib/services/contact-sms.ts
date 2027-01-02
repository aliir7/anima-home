import { sendFastSms } from "../sms";
import { NEXT_PUBLIC_OTP_TEMPLATE_ID } from "../constants";

export async function sendContactSms(phoneNumber: string, code: string) {
  const currentTime = new Date().toLocaleTimeString("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const result = await sendFastSms({
    mobile: phoneNumber,
    templateId: Number(NEXT_PUBLIC_OTP_TEMPLATE_ID),
    parameters: [
      { name: "VERIFICATIONCODE", value: code },
      { name: "TIME", value: currentTime },
    ],
  });

  if (!result) {
    throw new Error("Failed to send OTP SMS");
  }
}
