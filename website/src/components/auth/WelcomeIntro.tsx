import { BrandMark } from "@/components/brand/StronexLogo";

interface WelcomeIntroProps {
  variant: "pos" | "platform" | "register";
}

const KATA = "STRONEX".split("");

/**
 * Intro sambutan singkat saat halaman auth dibuka.
 * POS: tirai lime organik yang naik. Platform: panel teknis terbelah.
 * Register: lingkaran ink dengan cincin lime, lalu memudar membesar.
 * Murni CSS agar tetap berjalan tanpa hidrasi; disembunyikan saat reduced motion.
 */
export default function WelcomeIntro({ variant }: WelcomeIntroProps) {
  if (variant === "register") {
    return (
      <div aria-hidden="true" className="intro-welcome intro-welcome-register">
        <span className="intro-register-ring intro-register-ring-a" />
        <span className="intro-register-ring intro-register-ring-b" />
        <span className="intro-register-orb" />
        <span className="intro-register-dot intro-register-dot-a" />
        <span className="intro-register-dot intro-register-dot-b" />
        <div className="intro-register-content">
          <BrandMark size={54} className="intro-register-logo" />
          <p className="intro-register-eyebrow">Akun baru</p>
          <p className="intro-register-welcome">Welcome to</p>
          <p className="intro-register-word">
            {KATA.map((huruf, i) => (
              <span key={`${huruf}-${i}`} className="intro-register-letter">
                <span style={{ animationDelay: `${0.28 + i * 0.055}s` }}>{huruf}</span>
              </span>
            ))}
          </p>
          <span className="intro-register-rule" />
          <p className="intro-register-sub">Trial 14 hari</p>
        </div>
      </div>
    );
  }

  if (variant === "platform") {
    return (
      <div aria-hidden="true" className="intro-welcome intro-welcome-platform">
        <span className="intro-platform-panel intro-platform-panel-left" />
        <span className="intro-platform-panel intro-platform-panel-right" />
        <span className="intro-platform-seam" />
        <span className="intro-platform-scan" />
        <div className="intro-platform-content">
          <span className="intro-platform-ring" />
          <p className="intro-platform-eyebrow">
            <span className="intro-platform-ping" />
            Panel Pengelola
          </p>
          <p className="intro-platform-welcome">Welcome to</p>
          <p className="intro-platform-word">
            {KATA.map((huruf, i) => (
              <span key={`${huruf}-${i}`} className="intro-platform-letter">
                <span style={{ animationDelay: `${0.3 + i * 0.05}s` }}>{huruf}</span>
              </span>
            ))}
          </p>
          <span className="intro-platform-rule" />
          <p className="intro-platform-sub">Menyiapkan sesi aman</p>
        </div>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="intro-welcome intro-welcome-pos">
      <span className="intro-pos-orb intro-pos-orb-a" />
      <span className="intro-pos-orb intro-pos-orb-b" />
      <span className="intro-pos-dot intro-pos-dot-a" />
      <span className="intro-pos-dot intro-pos-dot-b" />
      <div className="intro-pos-content">
        <BrandMark size={58} className="intro-pos-logo" />
        <p className="intro-pos-eyebrow">Welcome to</p>
        <p className="intro-pos-word">
          {KATA.map((huruf, i) => (
            <span
              key={`${huruf}-${i}`}
              className="intro-pos-letter"
              style={{ animationDelay: `${0.22 + i * 0.05}s` }}
            >
              {huruf}
            </span>
          ))}
        </p>
        <span className="intro-pos-rule" />
        <p className="intro-pos-sub">Portal Toko</p>
      </div>
    </div>
  );
}
