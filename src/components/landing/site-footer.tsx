import { Footprints } from 'lucide-react';
import { ScrollLink } from '@/components/scroll-link';

export function SiteFooter() {
  return (
    <footer id="footer">
      <ScrollLink targetId="top" className="brand footer-brand"><span className="brand-mark"><Footprints size={18} /></span><span>ساحة<span className="brand-dot">.</span></span></ScrollLink>
      <span>وقت لعب أكثر، ترتيب أقل.</span><span>© {new Date().getFullYear()} ساحة</span>
    </footer>
  );
}
