import Link from 'next/link';
import { Footprints } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer id="footer">
      <Link href="/" className="brand footer-brand">
        <span className="brand-mark">
          <Footprints size={18} />
        </span>
        <span>
          ساحة<span className="brand-dot">.</span>
        </span>
      </Link>
      <span>وقت لعب أكثر، ترتيب أقل.</span>
      <span>© {new Date().getFullYear()} ساحة</span>
    </footer>
  );
}
