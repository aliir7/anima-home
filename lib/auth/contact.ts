const phoneDomain = "@phone.anima-home.ir";

export function tempEmail(phone: string) {
  return phone + phoneDomain;
}

export function contactEmail(value?: string | null) {
  const email = value?.trim().toLowerCase();
  return email && !email.endsWith(phoneDomain) ? email : null;
}
