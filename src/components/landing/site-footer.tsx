import { Footprints } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer id="footer">
      <a className="brand footer-brand" href="#top"><span className="brand-mark"><Footprints size={18} /></span><span>ساحة<span className="brand-dot">.</span></span></a>
      <span>وقت لعب أكثر، ترتيب أقل.</span><span>© {new Date().getFullYear()} ساحة</span>
    </footer>
  );
}
