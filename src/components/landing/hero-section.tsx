import Link from 'next/link';
import { ArrowLeft, Check, ChevronLeft, Sparkles } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="live-dot" /> ملعبك، وقتك، لعبتك
        </div>
        <h1>
          اللعب أحلى
          <br />
          <em>لما تكون جاهز.</em>
        </h1>
        <p>احجز وقتك على الملعب بسهولة. اختر الفترة المناسبة، واجمع فريقك، وخلي الباقي علينا.</p>
        <Link className="hero-cta" href="/booking">
          احجز فترتك الآن <ArrowLeft size={17} />
        </Link>
        <div className="hero-proof">
          <div className="proof-avatars">
            <span>ع</span>
            <span>م</span>
            <span>س</span>
            <span>+</span>
          </div>
          <span>فريقك ينتظرك على الملعب</span>
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="pitch">
          <div className="pitch-lines">
            <div className="pitch-center">
              <div />
            </div>
            <span className="pitch-box box-top" />
            <span className="pitch-box box-bottom" />
            <span className="pitch-midline" />
          </div>
          <div className="pitch-badge">
            <span className="badge-icon">
              <Sparkles size={16} />
            </span>
            <div>
              <b>ابدأ يومك بنشاط</b>
              <small>الملعب جاهز لك</small>
            </div>
            <span className="badge-arrow">
              <ChevronLeft size={16} />
            </span>
          </div>
          <span className="ball">⚽</span>
        </div>
        <span className="art-spark spark-a">✳</span>
        <span className="art-spark spark-b">✦</span>
        <div className="art-note">
          <span className="note-check">
            <Check size={15} />
          </span>
          <span>
            أوقات مرنة
            <br />
            <b>كل يوم من ١٠ ص</b>
          </span>
        </div>
      </div>
      <div className="hero-bottom">
        <span>١٤ فترة يوميًا</span>
        <span className="hero-bottom-line" />
        <span>الملعب مفتوح كل يوم</span>
      </div>
    </section>
  );
}
