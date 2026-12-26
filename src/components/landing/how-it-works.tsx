import { CalendarDays, Footprints, UserRound } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: UserRound,
    title: 'سجّل دخولك',
    description: 'دقيقة واحدة وتقدر تشوف كل الأوقات المتاحة.',
  },
  {
    number: '02',
    icon: CalendarDays,
    title: 'اختار اليوم والوقت',
    description: 'اختار الفترة المناسبة لفريقك من الجدول اليومي.',
  },
  {
    number: '03',
    icon: Footprints,
    title: 'اجمع فريقك والعب',
    description: 'حجزك صار مؤكد. جهّز حذاءك وخلي المتعة علينا.',
  },
];

export function HowItWorks() {
  return (
    <section className="how-section" id="how">
      <div className="how-top">
        <div>
          <div className="eyebrow muted">
            <span className="heading-line" /> بسيطة وسريعة
          </div>
          <h2>
            ثلاث خطوات،
            <br />
            <span>وبتكونوا بالملعب.</span>
          </h2>
        </div>
        <p>ما في تعقيد ولا انتظار. احجز وقتك، أرسل الموعد لفريقك، واستمتع باللعب.</p>
      </div>
      <div className="steps">
        {steps.map(({ number, icon: Icon, title, description }) => (
          <article key={number}>
            <span className="step-no">{number}</span>
            <span className="step-icon">
              <Icon size={19} />
            </span>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
