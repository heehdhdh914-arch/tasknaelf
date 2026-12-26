import { BookingSection } from '@/components/booking/booking-section';
import { HeroSection } from '@/components/landing/hero-section';
import { HowItWorks } from '@/components/landing/how-it-works';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <BookingSection />
      <HowItWorks />
    </>
  );
}
