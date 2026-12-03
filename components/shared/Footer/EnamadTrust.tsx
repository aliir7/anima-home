import Image from "next/image";

export default function EnamadTrust() {
  return (
    <a
      href="https://trustseal.enamad.ir/?id=705208&Code=Au48Zd0frWjIn6HWtyCQQ6qcx0mhs9fj"
      target="_blank"
      rel="noopener"
      referrerPolicy="origin"
      aria-label="مشاهده اعتبار نماد اعتماد الکترونیکی آنیماهوم (در پنجره جدید)"
      className="inline-flex rounded-xl bg-white p-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hero-gold"
    >
      <Image
        src="https://trustseal.enamad.ir/logo.aspx?id=705208&Code=Au48Zd0frWjIn6HWtyCQQ6qcx0mhs9fj"
        alt="نماد اعتماد الکترونیکی"
        width={100}
        height={100}
        loading="lazy"
        referrerPolicy="origin"
        unoptimized
        className="size-20 object-contain"
      />
    </a>
  );
}
