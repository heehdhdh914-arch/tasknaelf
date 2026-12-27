import Link from 'next/link';
import { ArrowLeft, CalendarDays, Clock3, Timer } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="live-dot" /> حجز ملعب كرة القدم
        </div>
        <h1>
          جمّع فريقك.
          <br />
          <em>واحجز الملعب.</em>
        </h1>
        <p>شوف الأوقات المتاحة، اختَر موعدك وأكّد حجزك في لحظات.</p>
        <div className="hero-actions">
          <Link className="hero-cta" href="#booking">
            احجز فترتك الآن <ArrowLeft size={19} />
          </Link>
          <Link href="/how">كيف أحجز؟</Link>
        </div>
        <div className="hero-hours">
          <Clock3 size={16} /> يوميًا <bdi dir="ltr">13:00 – 03:00</bdi> بتوقيت إسطنبول
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <svg viewBox="0 0 440 300" className="field" fill="none">
          <g stroke="#efffdf" strokeWidth="2" opacity=".82">
            <path d="M18 18H422V282H18Z M220 18V282" />
            <circle cx="220" cy="150" r="39" />
            <circle cx="220" cy="150" r="2" fill="white" />
            {[0, 180].map((angle) => (
              <g key={angle} transform={`rotate(${angle} 220 150)`}>
                <path d="M18 70H87V230H18 M18 113H42V187H18 M87 121Q115 150 87 179 M18 30Q30 30 30 18 M18 270Q30 270 30 282" />
                <circle cx="64" cy="150" r="2" fill="white" />
              </g>
            ))}
          </g>
          <path
            d="M135 230Q197 253 266 164T379 139"
            stroke="#eeffa3"
            strokeWidth="3"
            strokeDasharray="7 7"
          />
          <path d="M361 136L383 144 378 121" stroke="#eeffa3" strokeWidth="4" />
          {[
            [128, 228],
            [162, 87],
            [283, 162],
            [108, 150],
            [247, 234],
            [326, 95],
            [317, 211],
          ].map(([x, y], i) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <circle cy="5" r="12" fill="#092519" opacity=".4" />
              <circle r="11" fill={i < 3 ? '#ddff82' : '#163e31'} stroke="#fff" strokeWidth="3" />
            </g>
          ))}
        </svg>
        <div className="field-tag">
          <Timer size={21} /> ٦٠ دقيقة لكل حجز
        </div>
        <div className="field-tag">
          <CalendarDays size={21} /> ١٤ فترة يوميًا
        </div>
      </div>
    </section>
  );
}
