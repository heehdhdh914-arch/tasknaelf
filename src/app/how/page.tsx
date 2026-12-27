import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { HowItWorks } from '@/components/landing/how-it-works';

export const metadata = { title: 'كيف يعمل الحجز | ساحة' };

export default function HowPage() {
  return (
    <>
      <HowItWorks />
      <section className="booking-rules">
        <div>
          <h2>قبل ما تحجز</h2>
          <p>
            تقدر تحجز فترتين قادمتين كحد أقصى. للإلغاء، اضغط على حجزك قبل بداية الفترة بساعتين على
            الأقل.
          </p>
          <p>المواعيد من الواحدة ظهرًا إلى الثالثة فجر اليوم التالي بتوقيت إسطنبول.</p>
        </div>
        <Link className="hero-cta" href="/booking">
          اختر موعدك <ArrowLeft size={17} />
        </Link>
      </section>
    </>
  );
}
